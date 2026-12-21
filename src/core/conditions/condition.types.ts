import type { ConditionOperator, JsonValue } from "../../types";

export interface ConditionDiagnostic { path: string; message: string; }
export interface ConditionEvaluation { matches: boolean; diagnostics: ConditionDiagnostic[]; }
export interface ConditionOperatorDefinition {
  type: ConditionOperator;
  label: string;
  requiresValue: boolean;
  supportedFieldTypes?: string[];
  evaluate?: (actual: JsonValue | undefined, expected: JsonValue | undefined) => boolean;
}
export interface ConditionalState {
  visible: boolean;
  enabled: boolean;
  required?: boolean;
  matchedRuleIds: string[];
  diagnostics: ConditionDiagnostic[];
}
