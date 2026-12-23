import type { ConditionOperator } from "../../types";
import type { ConditionOperatorDefinition } from "./condition.types";
import type { ConditionOperatorRegistry } from "./conditionRegistry";

const labels: Record<ConditionOperator, string> = {
  equals: "Equals", notEquals: "Does not equal", greaterThan: "Greater than",
  greaterThanOrEqual: "At least", lessThan: "Less than", lessThanOrEqual: "At most",
  contains: "Contains", notContains: "Does not contain", in: "In list", notIn: "Not in list",
  isEmpty: "Is empty", isNotEmpty: "Is not empty", startsWith: "Starts with", endsWith: "Ends with",
  containsAny: "Contains any", containsAll: "Contains all",
};
export const conditionOperators: ConditionOperatorDefinition[] = Object.entries(labels).map(([type, label]) => ({
  type: type as ConditionOperator, label, requiresValue: type !== "isEmpty" && type !== "isNotEmpty",
}));

export const getConditionOperatorsForType = (type: string, registry?: ConditionOperatorRegistry): ConditionOperatorDefinition[] => {
  const numeric = ["number", "range", "rating"].includes(type);
  const temporal = ["date", "time", "datetime"].includes(type);
  const multi = ["multiSelect", "checkboxGroup", "tags"].includes(type);
  const boolean = ["checkbox", "switch"].includes(type);
  return (registry?.getAll() ?? conditionOperators).filter((operator) => {
    if (operator.supportedFieldTypes) return operator.supportedFieldTypes.includes(type);
    if (operator.evaluate) return true;
    if (boolean) return ["equals", "notEquals"].includes(operator.type);
    if (multi) return ["contains", "notContains", "containsAny", "containsAll", "isEmpty", "isNotEmpty"].includes(operator.type);
    if (numeric || temporal) return ["equals", "notEquals", "greaterThan", "greaterThanOrEqual", "lessThan", "lessThanOrEqual", "isEmpty", "isNotEmpty"].includes(operator.type);
    return !["containsAny", "containsAll"].includes(operator.type);
  });
};
