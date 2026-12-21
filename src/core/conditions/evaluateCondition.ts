import type { Condition, ConditionGroup, FieldNode, FormSchema, FormValues } from "../../types";
import { flattenNodes } from "../engine";
import { deepEqualJson, isEmptyValue } from "../validation/valueUtils";
import { strictDate, strictDateTime, strictTime } from "../validation/validationUtils";
import { conditionOperators } from "./operators";
import type { ConditionEvaluation } from "./condition.types";
import type { ConditionOperatorRegistry } from "./conditionRegistry";

const invalid = (path: string, message: string): ConditionEvaluation => ({ matches: false, diagnostics: [{ path, message }] });
const valid = (matches: boolean): ConditionEvaluation => ({ matches, diagnostics: [] });

export const evaluateCondition = (condition: Condition, values: Readonly<FormValues>, fields: ReadonlyMap<string, FieldNode>,
  path = "condition", operators?: ConditionOperatorRegistry): ConditionEvaluation => {
  if (!condition || typeof condition.field !== "string" || !fields.has(condition.field))
    return invalid(path, "Referenced field is missing.");
  const field = fields.get(condition.field)!;
  const meta = operators?.get(condition.operator) ?? conditionOperators.find((item) => item.type === condition.operator);
  if (!meta) return invalid(path, "Condition operator is invalid.");
  if (meta.requiresValue && !Object.prototype.hasOwnProperty.call(condition, "value"))
    return invalid(path, "Comparison value is missing.");
  const actual = Object.prototype.hasOwnProperty.call(values, condition.field) ? values[condition.field] : undefined;
  const expected = condition.value;
  if (meta.evaluate) {
    try { return valid(meta.evaluate(actual, expected)); }
    catch { return invalid(path, `Condition operator "${condition.operator}" failed.`); }
  }
  if (condition.operator === "isEmpty") return valid(isEmptyValue(actual, field));
  if (condition.operator === "isNotEmpty") return valid(!isEmptyValue(actual, field));
  if (condition.operator === "equals") return valid(deepEqualJson(actual, expected));
  if (condition.operator === "notEquals") return valid(!deepEqualJson(actual, expected));
  if (isEmptyValue(actual, field)) return valid(false);
  if (["greaterThan", "greaterThanOrEqual", "lessThan", "lessThanOrEqual"].includes(condition.operator)) {
    const check = field.type === "date" ? strictDate : field.type === "time" ? strictTime : field.type === "datetime" ? strictDateTime : null;
    if (check ? typeof actual !== "string" || typeof expected !== "string" || !check(actual) || !check(expected) :
      typeof actual !== "number" || !Number.isFinite(actual) || typeof expected !== "number" || !Number.isFinite(expected))
      return invalid(path, "Comparison values must match the source field type.");
    const left = actual as string | number, right = expected as string | number;
    return valid(condition.operator === "greaterThan" ? left > right : condition.operator === "greaterThanOrEqual" ? left >= right :
      condition.operator === "lessThan" ? left < right : left <= right);
  }
  if (condition.operator === "startsWith" || condition.operator === "endsWith") {
    if (typeof actual !== "string" || typeof expected !== "string") return invalid(path, "Text values are required.");
    return valid(condition.operator === "startsWith" ? actual.startsWith(expected) : actual.endsWith(expected));
  }
  if (condition.operator === "contains" || condition.operator === "notContains") {
    let result: boolean;
    if (typeof actual === "string" && typeof expected === "string") result = actual.includes(expected);
    else if (Array.isArray(actual)) result = actual.some((item) => deepEqualJson(item, expected));
    else return invalid(path, "Contains requires text or an array source.");
    return valid(condition.operator === "contains" ? result : !result);
  }
  if (condition.operator === "containsAny" || condition.operator === "containsAll") {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return invalid(path, "Array values are required.");
    return valid(condition.operator === "containsAny" ? expected.some((item) => actual.some((value) => deepEqualJson(value, item))) :
      expected.every((item) => actual.some((value) => deepEqualJson(value, item))));
  }
  if (condition.operator === "in" || condition.operator === "notIn") {
    if (!Array.isArray(expected)) return invalid(path, "Comparison list is required.");
    const included = expected.some((item) => deepEqualJson(actual, item));
    return valid(condition.operator === "in" ? included : !included);
  }
  return invalid(path, "Condition operator is invalid.");
};

export const evaluateConditionGroup = (group: ConditionGroup, values: Readonly<FormValues>, fields: ReadonlyMap<string, FieldNode>,
  path = "group", depth = 0, budget = { count: 0 }, seen = new WeakSet<object>(),
  operators?: ConditionOperatorRegistry): ConditionEvaluation => {
  if (!group || typeof group !== "object" || seen.has(group) || depth > 8 || budget.count++ > 100 ||
    (group.logic !== "and" && group.logic !== "or") || !Array.isArray(group.conditions) || !group.conditions.length)
    return invalid(path, "Condition group is incomplete or exceeds its limits.");
  seen.add(group);
  const results = group.conditions.map((item, index) => item && typeof item === "object" && "logic" in item
    ? evaluateConditionGroup(item as ConditionGroup, values, fields, `${path}.conditions[${index}]`, depth + 1, budget, seen, operators)
    : evaluateCondition(item as Condition, values, fields, `${path}.conditions[${index}]`, operators));
  const diagnostics = results.flatMap((item) => item.diagnostics);
  if (diagnostics.length) return { matches: false, diagnostics };
  return valid(group.logic === "and" ? results.every((item) => item.matches) : results.some((item) => item.matches));
};

export const createFieldLookup = (schema: FormSchema): Map<string, FieldNode> => new Map(
  flattenNodes(schema).flatMap(({ node }) => node.category === "field" ? [[node.fieldName, node] as const] : []));

export const getConditionDependencies = (group: ConditionGroup): string[] => {
  const names = new Set<string>();
  const walk = (item: Condition | ConditionGroup, depth: number) => {
    if (depth > 8) return;
    if ("logic" in item) item.conditions.forEach((child) => walk(child, depth + 1));
    else names.add(item.field);
  };
  walk(group, 0);
  return [...names];
};

export const evaluateConditionForSchema = (condition: Condition, schema: FormSchema, values: Readonly<FormValues>) =>
  evaluateCondition(condition, values, createFieldLookup(schema));
