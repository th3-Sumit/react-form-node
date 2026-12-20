import type { FieldNode, FormSchema, FormValues, JsonValue, ValidationRule } from "../../types";
import type { ComponentRegistry } from "../registry";
import type { CustomValidatorMap, FieldValidationResult, ValidationIssue, ValidationRegistry } from "./validation.types";
import { ValidationConfigurationError } from "./validation.types";
import { isEmptyValue } from "./valueUtils";
import { flattenNodes } from "../engine";

export interface ValidateFieldOptions {
  validators?: CustomValidatorMap;
  components?: ComponentRegistry;
  required?: boolean;
}

const interpolate = (message: string, node: FieldNode, rule: ValidationRule) =>
  message.replace(/\{(label|minLength|maxLength|length|min|max)\}/g, (_, key: string) =>
    key === "label" ? String(node.props.label ?? node.name ?? node.fieldName) : String(rule.value ?? ""));

export const validateField = (
  node: FieldNode, value: JsonValue | undefined, values: Readonly<FormValues>, schema: FormSchema,
  registry: ValidationRegistry, options: ValidateFieldOptions = {},
): FieldValidationResult => {
  const issues: ValidationIssue[] = [];
  const configured = node.validation ?? [];
  const enabled = configured.filter((rule) => rule.enabled !== false);
  const hasRequired = enabled.some((rule) => rule.type === "required");
  const rules = options.required === true && !hasRequired
    ? [{ id: `${node.id}:conditional-required`, type: "required" }, ...enabled] : enabled;
  const definition = options.components?.get(node.type);

  for (const rule of rules) {
    if (rule.type === "required" && options.required === false) continue;
    const entry = registry.get(rule.type);
    const issue = (message: string, kind: ValidationIssue["kind"]) => issues.push({
      nodeId: node.id, fieldName: node.fieldName, ruleId: rule.id, ruleType: rule.type, message, kind,
    });
    if (!entry) { issue(`Validation rule "${rule.type}" is not registered.`, "configuration"); continue; }
    if (definition?.supportedValidation && !definition.supportedValidation.includes(rule.type)) {
      issue(`Rule "${rule.type}" is not supported by ${definition.label}.`, "configuration"); continue;
    }
    try {
      entry.validateConfig?.(rule);
      if (rule.type === "matchesField" && !flattenNodes(schema).some(({ node: candidate }) =>
        candidate.category === "field" && candidate.fieldName === rule.value))
        throw new ValidationConfigurationError(`Referenced field "${String(rule.value)}" was not found.`);
      if (rule.type === "custom") {
        const name = typeof rule.value === "string" ? rule.value :
          rule.value && typeof rule.value === "object" && !Array.isArray(rule.value) && typeof rule.value.name === "string" ? rule.value.name : "";
        if (!name) throw new ValidationConfigurationError("Custom validator name is missing.");
        const custom = Object.prototype.hasOwnProperty.call(options.validators ?? {}, name) ? options.validators?.[name] : undefined;
        if (!custom) throw new ValidationConfigurationError(`Custom validator "${name}" is not available.`);
        if (isEmptyValue(value, node)) continue;
        let result: string | undefined;
        try { result = custom({ node: structuredClone(node), value: structuredClone(value), values: structuredClone(values),
          schema: structuredClone(schema), rule: structuredClone(rule) }); }
        catch { throw new ValidationConfigurationError(`Custom validator "${name}" failed.`); }
        if (result !== undefined && typeof result !== "string") throw new ValidationConfigurationError("Custom validator returned an invalid result.");
        if (result) issue(interpolate(rule.message || result, node, rule), "value");
        continue;
      }
      if (!entry.validateEmpty && isEmptyValue(value, node)) continue;
      const generated = entry.validate({ node, value, values, schema, rule });
      if (generated) issue(interpolate(rule.message || generated || entry.defaultMessage || "Invalid value.", node, rule), "value");
    } catch (caught) {
      issue(caught instanceof ValidationConfigurationError ? caught.message : "Validation configuration failed.", "configuration");
    }
  }
  return { valid: issues.length === 0, fieldName: node.fieldName, issues };
};
