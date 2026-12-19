import type { FieldName, JsonValue } from "./common.types";

export type ConditionOperator =
  | "equals"
  | "notEquals"
  | "greaterThan"
  | "greaterThanOrEqual"
  | "lessThan"
  | "lessThanOrEqual"
  | "contains"
  | "notContains"
  | "in"
  | "notIn"
  | "isEmpty"
  | "isNotEmpty";

export interface Condition {
  field: FieldName;

  operator: ConditionOperator;

  value?: JsonValue;
}

export interface ConditionGroup {
  logic: "and" | "or";

  conditions: Array<Condition | ConditionGroup>;
}

export type ConditionEffect =
  | "show"
  | "hide"
  | "enable"
  | "disable"
  | "require"
  | "optional";

export interface ConditionalRule {
  id: string;

  when: ConditionGroup;

  effect: ConditionEffect;
}
