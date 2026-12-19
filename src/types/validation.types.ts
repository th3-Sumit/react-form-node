import type { JsonValue } from "./common.types";

export type BuiltInValidationType =
  | "required"
  | "minLength"
  | "maxLength"
  | "min"
  | "max"
  | "email"
  | "url"
  | "pattern"
  | "custom";

export interface ValidationRule {
  id: string;

  type: BuiltInValidationType | (string & {});

  value?: JsonValue;

  message?: string;

  enabled?: boolean;
}

export type ValidationMode = "onSubmit" | "onBlur" | "onChange";
