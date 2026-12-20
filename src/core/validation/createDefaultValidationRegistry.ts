import type { JsonValue, ValidationRule } from "../../types";
import { flattenNodes } from "../engine";
import { createValidationRegistry } from "./createValidationRegistry";
import type { ValidationContext, ValidationRuleDefinition } from "./validation.types";
import { ValidationConfigurationError } from "./validation.types";
import { deepEqualJson, isEmptyValue } from "./valueUtils";
import { numericParameter, stringParameter, strictDate, strictTime, strictDateTime, fileReferences, optionValues } from "./validationUtils";

const rule = (type: string, label: string, validate: ValidationRuleDefinition["validate"],
  options: Partial<Omit<ValidationRuleDefinition, "type" | "label" | "validate">> = {}): ValidationRuleDefinition =>
  ({ type, label, validate, ...options });
const numberConfig = (integer = false) => (item: ValidationRule) => { numericParameter(item, integer); };
const textConfig = (item: ValidationRule) => { stringParameter(item); };
const numericValue = ({ value }: ValidationContext) => typeof value === "number" && Number.isFinite(value) ? value : null;
const textValue = ({ value }: ValidationContext) => typeof value === "string" ? value : null;
const typedOptionAllowed = (value: JsonValue | undefined, allowed: JsonValue[]) =>
  allowed.some((item) => deepEqualJson(value, item));
const boundedDate = (kind: "date" | "time" | "dateTime", direction: "min" | "max") => (context: ValidationContext) => {
  const expected = stringParameter(context.rule);
  const valid = kind === "date" ? strictDate : kind === "time" ? strictTime : strictDateTime;
  if (!valid(expected)) throw new ValidationConfigurationError(`Rule "${context.rule.type}" has an invalid boundary.`);
  const actual = textValue(context);
  if (actual === null || !valid(actual)) return `Enter a valid ${kind}.`;
  return direction === "min" ? actual < expected ? `Enter a ${kind} on or after ${expected}.` : undefined :
    actual > expected ? `Enter a ${kind} on or before ${expected}.` : undefined;
};

const safePattern = (item: ValidationRule): RegExp => {
  const config = typeof item.value === "string" ? { pattern: item.value, flags: "" } : item.value;
  if (!config || typeof config !== "object" || Array.isArray(config) ||
    typeof config.pattern !== "string" || config.pattern.length > 120 ||
    config.flags !== undefined && (typeof config.flags !== "string" || !/^[i]*$/.test(config.flags)))
    throw new ValidationConfigurationError("Pattern configuration is invalid.");
  // A deliberately small, linear-time subset: one literal, class, or shorthand atom with an optional quantifier.
  if (!/^\^?(?:\[[^\]\r\n]{1,80}\]|\\[dws]|[A-Za-z0-9 _@.-])(?:[+*?]|\{[0-9]{1,3}(?:,[0-9]{1,3})?\})?\$?$/.test(config.pattern))
    throw new ValidationConfigurationError("Pattern uses an unsupported expression. Use one character class or literal atom.");
  try { return new RegExp(config.pattern, config.flags); }
  catch { throw new ValidationConfigurationError("Pattern configuration is invalid."); }
};

const definitions: ValidationRuleDefinition[] = [
  rule("required", "Required", ({ node, value }) => {
    if (node.type === "checkbox" || node.type === "switch") return value === true ? undefined : "This field must be checked.";
    if (node.type === "file" || node.type === "imageUpload") return fileReferences(value).length ? undefined : "Upload a file.";
    if (node.type === "dateRange") return value && typeof value === "object" && !Array.isArray(value) &&
      typeof value.start === "string" && value.start && typeof value.end === "string" && value.end ? undefined : "Complete both dates.";
    return isEmptyValue(value, node) ? "This field is required." : undefined;
  }, { valueType: "none", validateEmpty: true }),
  rule("custom", "Custom", () => undefined, { valueType: "custom" }),
  rule("matchesField", "Matches field", ({ rule: item, value, values, schema }) => {
    const name = stringParameter(item);
    const field = flattenNodes(schema).some(({ node }) => node.category === "field" && node.fieldName === name);
    if (!field) throw new ValidationConfigurationError(`Referenced field "${name}" was not found.`);
    return deepEqualJson(value, Object.prototype.hasOwnProperty.call(values, name) ? values[name] : undefined) ? undefined : "Values do not match.";
  }, { valueType: "field", validateConfig: textConfig }),
  ...(["minLength", "maxLength", "length"] as const).map((type) => rule(type,
    type === "minLength" ? "Minimum length" : type === "maxLength" ? "Maximum length" : "Exact length",
    ({ rule: item, value }) => {
      const size = numericParameter(item, true);
      if (typeof value !== "string") return "Enter text.";
      const valid = type === "minLength" ? value.length >= size : type === "maxLength" ? value.length <= size : value.length === size;
      return valid ? undefined : `${type === "minLength" ? "Enter at least" : type === "maxLength" ? "Enter at most" : "Enter exactly"} ${size} characters.`;
    }, { valueType: "number", defaultValue: 1, validateConfig: numberConfig(true) })),
  ...(["min", "max"] as const).map((type) => rule(type, type === "min" ? "Minimum" : "Maximum",
    (context) => { const bound = numericParameter(context.rule); const actual = numericValue(context);
      if (actual === null) return "Enter a valid number.";
      return type === "min" ? actual < bound ? `Enter a number at least ${bound}.` : undefined :
        actual > bound ? `Enter a number at most ${bound}.` : undefined;
    }, { valueType: "number", defaultValue: 0, validateConfig: numberConfig() })),
  rule("integer", "Integer", (context) => {
    const value = numericValue(context);
    return value !== null && Number.isInteger(value) ? undefined : "Enter a whole number.";
  }, { valueType: "none" }),
  rule("email", "Email", (context) => {
    const value = textValue(context);
    return value !== null && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254 ? undefined : "Enter a valid email address.";
  }, { valueType: "none" }),
  rule("url", "URL", (context) => { const value = textValue(context);
    if (value === null) return "Enter a valid URL.";
    try { const url = new URL(value); return url.protocol === "http:" || url.protocol === "https:" ? undefined : "Use an HTTP or HTTPS URL."; }
    catch { return "Enter a valid URL."; }
  }, { valueType: "none" }),
  rule("pattern", "Pattern", (context) => {
    const regex = safePattern(context.rule);
    const value = textValue(context);
    return value !== null && value.length <= 1024 && regex.test(value) ? undefined : "Value does not match the required pattern.";
  }, { valueType: "pattern", validateConfig: (item) => { safePattern(item); } }),
  rule("checked", "Checked", ({ value }) => value === true ? undefined : "This field must be checked.", { valueType: "none", validateEmpty: true }),
  rule("allowedOption", "Allowed option", ({ node, value }) => {
    const allowed = optionValues(node.props.options);
    if (!allowed.length) throw new ValidationConfigurationError("The field has no valid options.");
    const selected = Array.isArray(value) ? value : [value];
    return selected.every((item) => typedOptionAllowed(item, allowed)) &&
      new Set(selected.map((item) => `${typeof item}:${JSON.stringify(item)}`)).size === selected.length
      ? undefined : "Choose a configured option.";
  }, { valueType: "none" }),
  ...(["minSelections", "maxSelections"] as const).map((type) => rule(type,
    type === "minSelections" ? "Minimum selections" : "Maximum selections",
    ({ rule: item, value }) => { const bound = numericParameter(item, true);
      if (!Array.isArray(value)) return "Choose valid options.";
      return type === "minSelections" ? value.length < bound ? `Choose at least ${bound} options.` : undefined :
        value.length > bound ? `Choose at most ${bound} options.` : undefined;
    }, { valueType: "number", defaultValue: 1, validateConfig: numberConfig(true) })),
  rule("date", "Date", (context) => { const value = textValue(context); return value !== null && strictDate(value) ? undefined : "Enter a valid date."; }, { valueType: "none" }),
  rule("time", "Time", (context) => { const value = textValue(context); return value !== null && strictTime(value) ? undefined : "Enter a valid time."; }, { valueType: "none" }),
  rule("dateTime", "Date and time", (context) => { const value = textValue(context); return value !== null && strictDateTime(value) ? undefined : "Enter a valid date and time."; }, { valueType: "none" }),
  ...(["minDate", "maxDate", "minTime", "maxTime", "minDateTime", "maxDateTime"] as const).map((type) => {
    const kind = type.endsWith("DateTime") ? "dateTime" : type.endsWith("Time") ? "time" : "date";
    return rule(type, type, boundedDate(kind, type.startsWith("min") ? "min" : "max"),
      { valueType: kind, validateConfig: textConfig });
  }),
  rule("dateRange", "Date range", ({ value, node }) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return "Enter a valid date range.";
    const start = value.start, end = value.end;
    if (start === "" && end === "") return undefined;
    if (typeof start !== "string" || typeof end !== "string" || !strictDate(start) || !strictDate(end)) return "Complete both valid dates.";
    if (start > end) return "Start date must not be after end date.";
    const min = node.props.minDate, max = node.props.maxDate;
    if (typeof min === "string" && strictDate(min) && start < min || typeof max === "string" && strictDate(max) && end > max)
      return "Date range is outside the configured limits.";
    return undefined;
  }, { valueType: "none" }),
  ...(["minFiles", "maxFiles"] as const).map((type) => rule(type,
    type === "minFiles" ? "Minimum files" : "Maximum files", ({ rule: item, value }) => {
      const bound = numericParameter(item, true), count = fileReferences(value).length;
      return type === "minFiles" ? count < bound ? `Upload at least ${bound} files.` : undefined :
        count > bound ? `Upload at most ${bound} files.` : undefined;
    }, { valueType: "number", defaultValue: 1, validateConfig: numberConfig(true) })),
  rule("maxFileSize", "Maximum file size", ({ rule: item, value }) => {
    const bound = numericParameter(item, true);
    return fileReferences(value).some((file) => file.size > bound) ? `Files must be at most ${bound} bytes.` : undefined;
  }, { valueType: "number", defaultValue: 10485760, validateConfig: numberConfig(true) }),
  rule("fileTypes", "File types", ({ rule: item, value }) => {
    const accept = stringParameter(item);
    const rules = accept.split(",").map((part) => part.trim().toLowerCase()).filter(Boolean);
    return fileReferences(value).every((file) => rules.some((part) => part === "*/*" || part.startsWith(".") && file.name.toLowerCase().endsWith(part) ||
      part.endsWith("/*") && file.type.toLowerCase().startsWith(part.slice(0, -1)) || file.type.toLowerCase() === part))
      ? undefined : "File type is not accepted.";
  }, { valueType: "fileTypes", validateConfig: textConfig }),
  rule("color", "Color", (context) => { const value = textValue(context); return value !== null && /^#[0-9a-fA-F]{6}$/.test(value) ? undefined : "Enter a six-digit hex color."; }, { valueType: "none" }),
  rule("signature", "Signature", ({ value }) => {
    if (!value || typeof value !== "object" || Array.isArray(value) || value.version !== 1 || !Array.isArray(value.strokes)) return "Enter a valid signature.";
    if (typeof value.typedName === "string" && value.typedName.trim()) return undefined;
    if (value.strokes.length > 100) return "Signature contains too many strokes.";
    return value.strokes.length > 0 && value.strokes.every((stroke) => stroke && typeof stroke === "object" && !Array.isArray(stroke) &&
      Array.isArray(stroke.points) && stroke.points.length > 0 && stroke.points.length <= 1000 && stroke.points.every((point) =>
        point && typeof point === "object" && !Array.isArray(point) && typeof point.x === "number" && typeof point.y === "number" &&
        Number.isFinite(point.x) && Number.isFinite(point.y) && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1))
      ? undefined : "Enter a valid signature.";
  }, { valueType: "none" }),
];

export const createDefaultValidationRegistry = () => createValidationRegistry(definitions);
