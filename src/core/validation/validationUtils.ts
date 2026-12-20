import type { JsonValue, ValidationRule } from "../../types";
import { ValidationConfigurationError } from "./validation.types";

export const numericParameter = (rule: ValidationRule, integer = false): number => {
  const value = rule.value;
  if (typeof value !== "number" || !Number.isFinite(value) || integer && (!Number.isInteger(value) || value < 0))
    throw new ValidationConfigurationError(`Rule "${rule.type}" needs a ${integer ? "non-negative integer" : "finite number"} parameter.`);
  return value;
};

export const stringParameter = (rule: ValidationRule): string => {
  if (typeof rule.value !== "string" || !rule.value.trim())
    throw new ValidationConfigurationError(`Rule "${rule.type}" needs a text parameter.`);
  return rule.value;
};

export const strictDate = (value: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() + 1 === month && date.getUTCDate() === day;
};

export const strictTime = (value: string): boolean => {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  return Boolean(match && Number(match[1]) < 24 && Number(match[2]) < 60 && (match[3] === undefined || Number(match[3]) < 60));
};

export const strictDateTime = (value: string): boolean => {
  const parts = value.split("T");
  return parts.length === 2 && strictDate(parts[0]) && strictTime(parts[1]);
};

export const fileReferences = (value: JsonValue | undefined): { name: string; size: number; type: string }[] => {
  const items = Array.isArray(value) ? value : value ? [value] : [];
  return items.flatMap((item) => item && typeof item === "object" && !Array.isArray(item) &&
    typeof item.name === "string" && typeof item.size === "number" && Number.isFinite(item.size) &&
    typeof item.type === "string" ? [{ name: item.name, size: item.size, type: item.type }] : []);
};

export const optionValues = (value: JsonValue | undefined): JsonValue[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => item && typeof item === "object" && !Array.isArray(item) &&
    (typeof item.value === "string" || typeof item.value === "boolean" || typeof item.value === "number" && Number.isFinite(item.value))
    ? [item.value] : []);
};
