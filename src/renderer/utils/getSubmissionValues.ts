import type { DeviceType, FormSchema, FormValues } from "../../types";
import type { ResolvedFormState } from "../../core/runtime";
import { resolveFormState } from "../../core/runtime";

export const getSubmissionValues = (
  schema: FormSchema,
  values: FormValues,
  runtimeOrDevice: ResolvedFormState | DeviceType = "mobile",
): FormValues => {
  const runtime = typeof runtimeOrDevice === "string"
    ? resolveFormState(schema, values, { device: runtimeOrDevice }) : runtimeOrDevice;
  const entries = runtime.fields.filter((state) => state.shouldSubmit && state.node.category === "field")
    .map((state) => {
      const node = state.node;
      if (node.category !== "field") return null;
      const value = Object.prototype.hasOwnProperty.call(values, node.fieldName)
        ? values[node.fieldName] : node.defaultValue ?? null;
      return [node.fieldName, structuredClone(value)] as const;
    }).filter((entry): entry is readonly [string, FormValues[string]] => entry !== null);
  return Object.fromEntries(entries);
};
