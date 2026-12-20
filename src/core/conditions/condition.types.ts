import type { ConditionOperator } from "../../types";

export interface ConditionDiagnostic { path: string; message: string; }
export interface ConditionEvaluation { matches: boolean; diagnostics: ConditionDiagnostic[]; }
export interface ConditionOperatorDefinition {
  type: ConditionOperator;
  label: string;
  requiresValue: boolean;
}
export interface ConditionalState {
  visible: boolean;
  enabled: boolean;
  required?: boolean;
  matchedRuleIds: string[];
  diagnostics: ConditionDiagnostic[];
}
