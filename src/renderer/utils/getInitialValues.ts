import type { AnyFormNode, FormSchema, FormValues, JsonObject } from "../../types";
import { evaluateCalculations } from "../../core/calculations";
import type { CalculationFunctionRegistry } from "../../core/calculations";

export const getInitialValues = (
  schema: FormSchema,
  defaultValues: FormValues = {},
  functions?: CalculationFunctionRegistry,
): FormValues => {
  const result: FormValues = Object.create(null);
  const recordDefaults = (nodes: AnyFormNode[]): JsonObject => {
    const record: JsonObject = Object.create(null);
    const walk = (items: AnyFormNode[]) => items.forEach((node) => {
      if (node.category === "field") record[node.fieldName] = structuredClone(node.defaultValue ?? null);
      if (node.children) walk(node.children);
    });
    walk(nodes);
    return record;
  };
  const walk = (nodes: AnyFormNode[]) => nodes.forEach((node) => {
    if (node.type === "repeater" && node.category === "layout") {
      const name = String(node.props.fieldName ?? "items");
      const initial = Math.max(0, Math.min(100, Number(node.props.initialItems ?? node.props.minItems ?? 0)));
      result[name] = Object.prototype.hasOwnProperty.call(defaultValues, name)
        ? structuredClone(defaultValues[name])
        : Array.from({ length: initial }, () => recordDefaults(node.children));
      return;
    }
    if (node.category === "field") result[node.fieldName] = Object.prototype.hasOwnProperty.call(defaultValues, node.fieldName)
      ? structuredClone(defaultValues[node.fieldName]) : structuredClone(node.defaultValue ?? null);
    if (node.children) walk(node.children);
  });
  walk(schema.nodes);
  return evaluateCalculations(schema, result, functions).values;
};
