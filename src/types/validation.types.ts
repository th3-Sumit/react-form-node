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
  | "length"
  | "integer"
  | "checked"
  | "allowedOption"
  | "minSelections"
  | "maxSelections"
  | "date"
  | "minDate"
  | "maxDate"
  | "time"
  | "minTime"
  | "maxTime"
  | "dateTime"
  | "minDateTime"
  | "maxDateTime"
  | "dateRange"
  | "minFiles"
  | "maxFiles"
  | "maxFileSize"
  | "fileTypes"
  | "color"
  | "signature"
  | "matchesField"
  | "custom";

export interface ValidationRule {
  id: string;

  type: BuiltInValidationType | (string & {});

  value?: JsonValue;

  message?: string;

  enabled?: boolean;
}

export type ValidationMode = "onSubmit" | "onBlur" | "onChange";
