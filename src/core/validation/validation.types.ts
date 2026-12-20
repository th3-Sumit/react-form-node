import type { FieldNode, FormSchema, FormValues, JsonValue, ValidationRule } from "../../types";

export interface ValidationContext {
  node: FieldNode;
  value: JsonValue | undefined;
  values: Readonly<FormValues>;
  schema: FormSchema;
  rule: ValidationRule;
}

export type ValidatorFunction = (context: ValidationContext) => string | undefined;

export interface ValidationRuleDefinition {
  type: string;
  label: string;
  valueType?: "none" | "number" | "text" | "date" | "time" | "dateTime" | "field" | "fileTypes" | "pattern" | "custom";
  defaultValue?: JsonValue;
  defaultMessage?: string;
  validateEmpty?: boolean;
  validateConfig?: (rule: ValidationRule) => void;
  validate: ValidatorFunction;
}

export interface ValidationRegistry {
  register: (definition: ValidationRuleDefinition) => void;
  get: (type: string) => ValidationRuleDefinition | undefined;
  getAll: () => ValidationRuleDefinition[];
  clone: () => ValidationRegistry;
}

export interface ValidationIssue {
  nodeId: string;
  fieldName: string;
  ruleId: string;
  ruleType: string;
  message: string;
  kind: "value" | "configuration";
}

export interface FieldValidationResult {
  valid: boolean;
  fieldName: string;
  issues: ValidationIssue[];
}

export interface FormValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  issues: ValidationIssue[];
}

export type CustomValidatorMap = Record<string, ValidatorFunction>;

export class ValidationConfigurationError extends Error {
  constructor(message: string) { super(message); this.name = "ValidationConfigurationError"; }
}
