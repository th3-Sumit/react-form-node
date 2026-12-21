import type { ActionValidationScope, FormSchema, JsonObject, JsonValue, NodeAction } from "../../types";
import { flattenNodes } from "../engine";
import { readFieldOptions, optionKey, type FieldOption } from "../../components/shared/fieldOptions";

export const fieldInSchema = (schema: FormSchema, name: string) => flattenNodes(schema).some(({ node }) =>
  node.category === "field" && node.fieldName === name);
export const isJsonValue = (value: unknown, depth = 0): value is JsonValue => {
  if (depth > 20) return false;
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every((item) => isJsonValue(item, depth + 1));
  if (typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return (proto === Object.prototype || proto === null) && Object.values(value).every((item) => isJsonValue(item, depth + 1));
};
export const isJsonObject = (value: unknown): value is JsonObject =>
  value !== null && typeof value === "object" && !Array.isArray(value) && isJsonValue(value);
export const readTargetName = (action: NodeAction, schema: FormSchema): string | undefined => {
  const name = action.payload?.fieldName;
  if (typeof name !== "string" || !name.trim()) return "Target field name is required.";
  if (!fieldInSchema(schema, name)) return `Field "${name}" was not found.`;
};
export const validateScope = (scope: ActionValidationScope | undefined, schema: FormSchema): string | undefined => {
  if (!scope || scope.type === "form") return;
  if (scope.type === "currentStep") return schema.settings.mode === "multiStep" ? undefined : "Current-step validation requires a multi-step form.";
  if (scope.type !== "fields" || !Array.isArray(scope.fields) || !scope.fields.length ||
    scope.fields.some((field) => typeof field !== "string" || !fieldInSchema(schema, field)))
    return "Validation scope contains an unknown field.";
};
export const validateOptions = (options: unknown): options is FieldOption[] => {
  if (!Array.isArray(options)) return false;
  const normalized = readFieldOptions(options as JsonValue);
  return normalized.length === options.length && new Set(normalized.map((item) => item.id)).size === normalized.length &&
    new Set(normalized.map((item) => optionKey(item.value))).size === normalized.length;
};
