import type { FieldName, JsonValue } from "./common.types";

export type ConditionOperator =
  | (string & {})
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
  | "isNotEmpty"
  | "startsWith"
  | "endsWith"
  | "containsAny"
  | "containsAll";

export interface Condition {
  id?: string;
  field: FieldName;

  operator: ConditionOperator;

  value?: JsonValue;
}

export interface ConditionGroup {
  id?: string;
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

  enabled?: boolean;

  when: ConditionGroup;

  effect: ConditionEffect;
}
