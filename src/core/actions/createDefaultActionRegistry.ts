import type { JsonObject, JsonValue, NodeAction } from "../../types";
import type { FieldOption } from "../../components/shared/fieldOptions";
import { createActionRegistry } from "./createActionRegistry";
import type { ActionDefinition, ActionResult } from "./action.types";
import { isJsonObject, readTargetName, validateOptions, validateScope } from "./actionUtils";

const result = (actionId: string, status: ActionResult["status"], message?: string): ActionResult =>
  ({ actionId, status, message });
const target = (type: string, label: string, execute: ActionDefinition["execute"], extra: Partial<ActionDefinition> = {}): ActionDefinition => ({
  type, label, category: "field", validatePayload: (action, schema) => readTargetName(action, schema), execute, ...extra,
});
const payload = (action: NodeAction): JsonObject => action.payload ?? {};

const definitions: ActionDefinition[] = [
  { type: "submit", label: "Submit form", category: "form", execute: async (runtime) => {
    const status = await runtime.submit();
    return status === "success" ? undefined : result(runtime.action.id, status);
  } },
  { type: "reset", label: "Reset form", category: "form", execute: (runtime) => runtime.reset() },
  { type: "validate", label: "Validate", category: "form", validatePayload: (action, schema) => validateScope(action.validationScope, schema),
    execute: async (runtime) => { const checked = await runtime.validate(runtime.action.validationScope);
      return checked.valid ? undefined : result(runtime.action.id, "validation_failed", checked.issues[0]?.message ?? "Validation failed."); } },
  target("setValue", "Set field value", (runtime) => runtime.setValue(String(runtime.payload.fieldName), runtime.payload.value as JsonValue),
    { validatePayload: (action, schema) => readTargetName(action, schema) ??
      (!("value" in payload(action)) || !isJsonObject({ value: payload(action).value }) ? "A JSON-compatible value is required." : undefined) }),
  { type: "setValues", label: "Set multiple values", category: "field", validatePayload: (action, schema) => {
    const values = action.payload?.values;
    if (!isJsonObject(values)) return "A values object is required.";
    for (const name of Object.keys(values)) {
      const error = readTargetName({ ...action, payload: { fieldName: name } }, schema);
      if (error) return error;
    }
  }, execute: (runtime) => runtime.patchValues(runtime.payload.values as JsonObject) },
  target("clearValue", "Clear field value", (runtime) => runtime.clearValue(String(runtime.payload.fieldName))),
  target("setError", "Set field error", (runtime) => runtime.setError(String(runtime.payload.fieldName), String(runtime.payload.message)),
    { validatePayload: (action, schema) => readTargetName(action, schema) ??
      (typeof action.payload?.message !== "string" ? "Error message is required." : undefined) }),
  target("clearError", "Clear field error", (runtime) => runtime.clearError(String(runtime.payload.fieldName))),
  target("focusField", "Focus field", (runtime) => runtime.focusField(String(runtime.payload.fieldName))),
  target("setFieldOptions", "Set field options", (runtime) => runtime.setFieldOptions(String(runtime.payload.fieldName), runtime.payload.options as unknown as FieldOption[]),
    { validatePayload: (action, schema) => {
      const error = readTargetName(action, schema);
      if (error) return error;
      if (!validateOptions(action.payload?.options)) return "Options must have unique IDs and typed values.";
    } }),
  target("reloadDataSource", "Reload data source", (runtime) => runtime.reloadDataSource
    ? runtime.reloadDataSource(String(runtime.payload.fieldName)) : result(runtime.action.id, "unsupported")),
  target("clearDataSourceOptions", "Clear data source options", (runtime) => runtime.clearDataSourceOptions
    ? runtime.clearDataSourceOptions(String(runtime.payload.fieldName)) : result(runtime.action.id, "unsupported")),
  { type: "custom", label: "Custom handler", category: "custom", validatePayload: (action) =>
    typeof action.handler === "string" && action.handler.trim() ? undefined : "Custom handler name is required.",
    execute: async (runtime) => runtime.runCustom(String(runtime.action.handler), runtime) },
  { type: "nextStep", label: "Next step", category: "navigation", execute: async (runtime) => {
    const navigation = await runtime.nextStep?.();
    return result(runtime.action.id, !navigation ? "unsupported" : navigation.status === "success" ? "success" : navigation.status === "validation_failed" ? "validation_failed" : "failed", navigation?.message);
  } },
  { type: "previousStep", label: "Previous step", category: "navigation", execute: async (runtime) => {
    const navigation = await runtime.previousStep?.();
    return result(runtime.action.id, !navigation ? "unsupported" : navigation.status === "success" ? "success" : "failed", navigation?.message);
  } },
  { type: "goToStep", label: "Go to step", category: "navigation",
    validatePayload: (action, schema) => typeof action.payload?.stepId === "string" &&
      schema.nodes.some((node) => node.type === "step" && node.id === action.payload?.stepId) ? undefined : "Choose an existing step ID.",
    execute: async (runtime) => {
      const navigation = await runtime.goToStep?.(String(runtime.payload.stepId));
      return result(runtime.action.id, !navigation ? "unsupported" : navigation.status === "success" ? "success" : navigation.status === "validation_failed" ? "validation_failed" : "failed", navigation?.message);
    } },
];

export const createDefaultActionRegistry = () => createActionRegistry(definitions);
