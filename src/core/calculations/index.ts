import type { CalculationExpression, FieldNode, FormSchema, FormValues, JsonValue } from "../../types";
import { flattenNodes } from "../engine";
import type { CalculationFunctionRegistry } from "./functions";
export { createCalculationFunctionRegistry } from "./functions";
export type { CalculationFunctionDefinition, CalculationFunctionRegistry } from "./functions";

export interface CalculationResult { values: FormValues; errors: Record<string, string> }

export const getCalculationDependencies = (expression: CalculationExpression): string[] => {
  const found = new Set<string>();
  const walk = (item: CalculationExpression, depth: number) => {
    if (depth > 16) throw new Error("Calculation is too deeply nested.");
    if (item.type === "field") found.add(item.field.fieldName);
    else if (item.type === "aggregate") found.add(item.collection);
    else if (item.type === "operation") item.operands.forEach((child) => walk(child, depth + 1));
    else if (item.type === "function") item.args.forEach((child) => walk(child, depth + 1));
  };
  walk(expression, 0);
  return [...found];
};

const numeric = (value: JsonValue | undefined): number => {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Calculation requires a finite number.");
  return value;
};

export const evaluateExpression = (expression: CalculationExpression, values: FormValues, depth = 0,
  budget: { count: number } = { count: 0 }, record?: FormValues,
  functions?: CalculationFunctionRegistry): number => {
  if (++budget.count > 100 || depth > 16) throw new Error("Calculation exceeds complexity limits.");
  if (expression.type === "literal") return numeric(expression.value);
  if (expression.type === "field") return numeric((expression.field.scope === "record" ? record : values)?.[expression.field.fieldName]);
  if (expression.type === "aggregate") {
    const records = values[expression.collection];
    if (!Array.isArray(records)) throw new Error(`Collection "${expression.collection}" is missing.`);
    if (expression.name === "count") return records.length;
    if (!expression.fieldName) throw new Error("Aggregate field name is required.");
    const items = records.map((record) => {
      if (!record || typeof record !== "object" || Array.isArray(record)) throw new Error("Collection contains an invalid record.");
      return numeric(record[expression.fieldName!]);
    });
    if (expression.name === "sum") return items.reduce((sum, item) => sum + item, 0);
    if (!items.length) return 0;
    if (expression.name === "average") return items.reduce((sum, item) => sum + item, 0) / items.length;
    return expression.name === "min" ? Math.min(...items) : Math.max(...items);
  }
  const items = (expression.type === "operation" ? expression.operands : expression.args)
    .map((item) => evaluateExpression(item, values, depth + 1, budget, record, functions));
  let result: number;
  if (expression.type === "operation") {
    if (items.length < 2 || items.length > 20) throw new Error("Operation needs two to twenty operands.");
    switch (expression.operator) {
      case "add": result = items.reduce((a, b) => a + b, 0); break;
      case "subtract": result = items.slice(1).reduce((a, b) => a - b, items[0]); break;
      case "multiply": result = items.reduce((a, b) => a * b, 1); break;
      case "divide": result = items.slice(1).reduce((a, b) => { if (b === 0) throw new Error("Division by zero."); return a / b; }, items[0]); break;
      case "modulo": if (items.length !== 2 || items[1] === 0) throw new Error("Invalid modulo operation."); result = items[0] % items[1]; break;
      default: throw new Error("Unknown operator.");
    }
  } else {
    const custom = functions?.get(expression.name);
    if (custom) {
      if (items.length < custom.minArgs || items.length > custom.maxArgs)
        throw new Error(`Function "${expression.name}" requires ${custom.minArgs} to ${custom.maxArgs} arguments.`);
      const output = custom.evaluate(Object.freeze([...items]));
      if (!Number.isFinite(output)) throw new Error(`Function "${expression.name}" returned a non-finite number.`);
      return output;
    }
    switch (expression.name) {
      case "sum": result = items.reduce((a, b) => a + b, 0); break;
      case "average": if (!items.length) throw new Error("Average needs an argument."); result = items.reduce((a, b) => a + b, 0) / items.length; break;
      case "min": if (!items.length) throw new Error("Minimum needs an argument."); result = Math.min(...items); break;
      case "max": if (!items.length) throw new Error("Maximum needs an argument."); result = Math.max(...items); break;
      case "round": if (items.length !== 1) throw new Error("Round needs one argument."); result = Math.round(items[0]); break;
      case "floor": if (items.length !== 1) throw new Error("Floor needs one argument."); result = Math.floor(items[0]); break;
      case "ceil": if (items.length !== 1) throw new Error("Ceil needs one argument."); result = Math.ceil(items[0]); break;
      case "abs": if (items.length !== 1) throw new Error("Absolute needs one argument."); result = Math.abs(items[0]); break;
      case "clamp": if (items.length !== 3 || items[1] > items[2]) throw new Error("Clamp needs a value, minimum and maximum.");
        result = Math.min(items[2], Math.max(items[1], items[0])); break;
      default: throw new Error("Unknown function.");
    }
  }
  if (!Number.isFinite(result)) throw new Error("Calculation did not produce a finite number.");
  return result;
};

export const evaluateCalculations = (schema: FormSchema, input: FormValues,
  functions?: CalculationFunctionRegistry): CalculationResult => {
  const values = { ...input };
  const errors: Record<string, string> = Object.create(null);
  const calculated = new Map<string, FieldNode>();
  const available = new Set<string>();
  const flattened = flattenNodes(schema);
  const repeaterIds = new Set(flattened.filter(({ node }) => node.type === "repeater").map(({ node }) => node.id));
  for (const { node, path } of flattened) {
    if (node.category === "field") {
      available.add(node.fieldName);
      if (node.calculation && !path.slice(0, -1).some((id) => repeaterIds.has(id))) calculated.set(node.fieldName, node);
    }
    if (node.type === "repeater" && node.category === "layout") available.add(String(node.props.fieldName));
  }
  for (const { node } of flattened) {
    if (node.type !== "repeater" || node.category !== "layout") continue;
    const collection = String(node.props.fieldName);
    const raw = values[collection];
    if (!Array.isArray(raw)) continue;
    const localCalculated = new Map<string, FieldNode>();
    const collect = (items: typeof node.children) => items?.forEach((child) => {
      if (child.category === "field" && child.calculation) localCalculated.set(child.fieldName, child);
      if (child.children) collect(child.children);
    });
    collect(node.children);
    values[collection] = raw.map((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return item;
      const record = { ...item };
      const pending = new Set(localCalculated.keys());
      const visiting = new Set<string>();
      const localDependencies = (expression: CalculationExpression): string[] => {
        if (expression.type === "field") return expression.field.scope === "record" ? [expression.field.fieldName] : [];
        if (expression.type === "operation") return expression.operands.flatMap(localDependencies);
        if (expression.type === "function") return expression.args.flatMap(localDependencies);
        return [];
      };
      const visitRecord = (name: string): void => {
        if (!pending.has(name)) return;
        if (visiting.has(name)) throw new Error(`Circular calculation involving "${name}".`);
        visiting.add(name);
        const field = localCalculated.get(name)!;
        try {
          const dependencies = localDependencies(field.calculation!.expression);
          for (const dependency of dependencies) {
            if (localCalculated.has(dependency)) visitRecord(dependency);
            if (errors[`${collection}[${index}].${dependency}`]) throw new Error(`Dependency "${dependency}" failed.`);
          }
          record[name] = evaluateExpression(field.calculation!.expression, values, 0, { count: 0 }, record, functions);
        } catch (error) {
          record[name] = null;
          errors[`${collection}[${index}].${name}`] = error instanceof Error ? error.message : "Calculation failed.";
        } finally { visiting.delete(name); pending.delete(name); }
      };
      for (const name of localCalculated.keys()) visitRecord(name);
      return record;
    });
  }
  const pending = new Set(calculated.keys());
  const visiting = new Set<string>();
  const visit = (name: string): void => {
    if (!pending.has(name)) return;
    if (visiting.has(name)) throw new Error(`Circular calculation involving "${name}".`);
    visiting.add(name);
    const node = calculated.get(name)!;
    try {
      const dependencies = getCalculationDependencies(node.calculation!.expression);
      for (const dependency of dependencies) {
        if (!available.has(dependency)) throw new Error(`Unknown field "${dependency}".`);
        if (calculated.has(dependency)) visit(dependency);
        if (errors[dependency]) throw new Error(`Dependency "${dependency}" failed.`);
      }
      values[name] = evaluateExpression(node.calculation!.expression, values, 0, { count: 0 }, undefined, functions);
    } catch (error) {
      values[name] = null;
      errors[name] = error instanceof Error ? error.message : "Calculation failed.";
    } finally {
      visiting.delete(name);
      pending.delete(name);
    }
  };
  for (const name of calculated.keys()) visit(name);
  return { values, errors };
};
