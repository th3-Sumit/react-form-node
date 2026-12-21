import type { AnyFormNode, DeviceType, FormSchema, FormValues, JsonObject } from "../../types";
import type { ComponentRegistry } from "../registry";
import type { ResolvedFormState } from "../runtime";
import { flattenNodes } from "../engine";
import { createFieldLookup, resolveConditionalState } from "../conditions";
import type { ConditionOperatorRegistry } from "../conditions";
import { resolveResponsiveVisibility } from "../responsive";
import { validateField } from "./validateField";
import type { CustomValidatorMap, FormValidationResult, ValidationRegistry } from "./validation.types";

export const validateRepeaters = (schema: FormSchema, values: Readonly<FormValues>, registry: ValidationRegistry,
  options: { runtime: ResolvedFormState; device: DeviceType; components: ComponentRegistry;
    validators?: CustomValidatorMap; conditionOperators?: ConditionOperatorRegistry }): FormValidationResult => {
  const issues: FormValidationResult["issues"] = [];
  const lookup = createFieldLookup(schema);
  for (const { node } of flattenNodes(schema)) {
    if (node.type !== "repeater" || node.category !== "layout") continue;
    const repeaterState = options.runtime.nodes.get(node.id);
    if (repeaterState?.hidden || repeaterState?.disabled) continue;
    const scopedFields = new Map(lookup);
    const collectFields = (items: AnyFormNode[]) => items.forEach((child) => {
      if (child.category === "field") scopedFields.set(child.fieldName, child);
      if (child.children) collectFields(child.children);
    });
    collectFields(node.children);
    const collection = String(node.props.fieldName ?? "items");
    const raw = values[collection];
    const records = Array.isArray(raw) ? raw : [];
    const min = Number(node.props.minItems ?? 0);
    const max = Number(node.props.maxItems ?? 100);
    if (records.length < min || records.length > max) issues.push({ nodeId: node.id, fieldName: collection,
      ruleId: "repeater-limit", ruleType: "itemCount", kind: "value",
      message: `Enter between ${min} and ${max} records.` });
    records.forEach((record, index) => {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        issues.push({ nodeId: node.id, fieldName: `${collection}[${index}]`, ruleId: "repeater-record",
          ruleType: "record", kind: "value", message: "Record must be an object." });
        return;
      }
      const local = record as JsonObject;
      const merged = { ...values, ...local };
      const walk = (items: AnyFormNode[], parentHidden: boolean, parentDisabled: boolean) => {
        for (const child of items) {
          const condition = resolveConditionalState(child, merged, scopedFields, options.conditionOperators);
          const hidden = parentHidden || resolveResponsiveVisibility(child.hidden, child.responsive, options.device) || !condition.visible;
          const disabled = parentDisabled || Boolean(child.disabled) || !condition.enabled;
          if (child.category === "field" && !disabled && (!hidden || schema.settings.validateHiddenFields)) {
            const required = condition.required ?? child.validation?.some((rule) => rule.type === "required" && rule.enabled !== false) ?? false;
            const result = validateField(child, local[child.fieldName], merged, schema, registry,
              { validators: options.validators, components: options.components, required });
            issues.push(...result.issues.map((issue) => ({ ...issue,
              fieldName: `${collection}[${index}].${child.fieldName}` })));
          }
          if (child.children) walk(child.children, hidden, disabled);
        }
      };
      walk(node.children, false, false);
    });
  }
  const errors: Record<string, string> = Object.create(null);
  for (const issue of issues) if (issue.fieldName && !errors[issue.fieldName]) errors[issue.fieldName] = issue.message;
  return { valid: issues.length === 0, issues, errors };
};
