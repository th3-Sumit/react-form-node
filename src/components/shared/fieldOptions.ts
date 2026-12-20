import type { JsonValue } from "../../types";

export type OptionValue = string | number | boolean;
export interface FieldOption {
  id: string;
  label: string;
  value: OptionValue;
  disabled?: boolean;
}

export const isOptionValue = (value: JsonValue): value is OptionValue =>
  typeof value === "string" || typeof value === "number" && Number.isFinite(value) || typeof value === "boolean";

export const readFieldOptions = (value: JsonValue | undefined): FieldOption[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (item === null || typeof item !== "object" || Array.isArray(item)) return [];
    if (typeof item.id !== "string" || typeof item.label !== "string" || !isOptionValue(item.value)) return [];
    return [{ id: item.id, label: item.label, value: item.value, disabled: item.disabled === true }];
  });
};

export const optionKey = (value: OptionValue): string => `${typeof value}:${String(value)}`;
