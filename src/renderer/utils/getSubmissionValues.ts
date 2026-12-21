import type { AnyFormNode, DeviceType, FormSchema, FormValues, JsonObject } from "../../types";
import type { ResolvedFormState } from "../../core/runtime";
import { resolveFormState } from "../../core/runtime";
import { flattenNodes } from "../../core/engine";
import { createFieldLookup, resolveConditionalState } from "../../core/conditions";
import type { ConditionOperatorRegistry } from "../../core/conditions";
import { resolveResponsiveVisibility } from "../../core/responsive";

export const getSubmissionValues = (
  schema: FormSchema,
  values: FormValues,
  runtimeOrDevice: ResolvedFormState | DeviceType = "mobile",
  device: DeviceType = typeof runtimeOrDevice === "string" ? runtimeOrDevice : "mobile",
  operators?: ConditionOperatorRegistry,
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
  const output: FormValues = Object.fromEntries(entries);
  const lookup = createFieldLookup(schema);
  for (const { node } of flattenNodes(schema)) {
    if (node.type !== "repeater" || node.category !== "layout" || runtime.nodes.get(node.id)?.hidden ||
      runtime.nodes.get(node.id)?.disabled) continue;
    const name = String(node.props.fieldName ?? "items");
    const records = values[name];
    if (!Array.isArray(records)) continue;
    output[name] = records.map((raw) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      const record = raw as JsonObject;
      const scoped = new Map(lookup);
      const collect = (items: AnyFormNode[]) => items.forEach((child) => {
        if (child.category === "field") scoped.set(child.fieldName, child);
        if (child.children) collect(child.children);
      });
      collect(node.children ?? []);
      const merged = { ...values, ...record };
      const result: JsonObject = {};
      const visit = (items: AnyFormNode[], parentHidden: boolean, parentDisabled: boolean) => {
        for (const child of items) {
          const condition = resolveConditionalState(child, merged, scoped, operators);
          const hidden = parentHidden || resolveResponsiveVisibility(child.hidden, child.responsive, device) || !condition.visible;
          const disabled = parentDisabled || Boolean(child.disabled) || !condition.enabled;
          if (child.category === "field" && !disabled && (!hidden || schema.settings.includeHiddenFields === true)) {
            result[child.fieldName] = structuredClone(record[child.fieldName] ?? child.defaultValue ?? null);
          }
          if (child.children) visit(child.children, hidden, disabled);
        }
      };
      visit(node.children ?? [], false, false);
      return result;
    });
  }
  return output;
};
