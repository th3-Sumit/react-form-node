import type { DeviceType, FormSchema, FormValues } from "../../types";
import type { ComponentRegistry } from "../registry";
import { resolveFormState } from "../runtime";
import type { ResolvedFormState } from "../runtime";
import type { CustomValidatorMap, FormValidationResult, ValidationRegistry } from "./validation.types";
import { validateField } from "./validateField";
import type { FieldOption } from "../../components/shared/fieldOptions";

export interface ValidateFormOptions {
  device?: DeviceType;
  components?: ComponentRegistry;
  validators?: CustomValidatorMap;
  runtime?: ResolvedFormState;
  disabled?: boolean;
  readOnly?: boolean;
  fieldOptions?: Record<string, FieldOption[]>;
}

export const validateForm = (schema: FormSchema, values: Readonly<FormValues>, registry: ValidationRegistry,
  options: ValidateFormOptions = {}): FormValidationResult => {
  const runtime = options.runtime ?? resolveFormState(schema, values, options);
  const issues = runtime.fields.flatMap((state) => {
    if (!state.shouldValidate || state.node.category !== "field") return [];
    const overridden = options.fieldOptions?.[state.node.fieldName];
    const node = overridden ? { ...state.node, props: { ...state.node.props, options: overridden.map((option) => ({
      id: option.id, label: option.label, value: option.value, ...(option.disabled === undefined ? {} : { disabled: option.disabled }),
    })) } } : state.node;
    return validateField(node, values[state.node.fieldName], values, schema, registry,
      { validators: options.validators, components: options.components, required: state.required }).issues;
  });
  for (const diagnostic of runtime.diagnostics) {
    issues.push({ nodeId: "", fieldName: "", ruleId: "", ruleType: "condition", message: diagnostic.message,
      kind: "configuration" });
  }
  const errors: Record<string, string> = Object.create(null);
  for (const issue of issues) if (issue.fieldName && !Object.prototype.hasOwnProperty.call(errors, issue.fieldName))
    errors[issue.fieldName] = issue.message;
  return { valid: issues.length === 0, errors, issues };
};
