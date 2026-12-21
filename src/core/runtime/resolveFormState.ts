import type { AnyFormNode, DeviceType, FormSchema, FormValues } from "../../types";
import type { ComponentRegistry } from "../registry";
import { resolveResponsiveProps, resolveResponsiveVisibility } from "../responsive";
import { createFieldLookup, resolveConditionalState } from "../conditions";
import type { ConditionOperatorRegistry } from "../conditions";
import type { ResolvedFormState, ResolvedNodeState } from "./runtime.types";

export interface ResolveFormStateOptions {
  device?: DeviceType;
  disabled?: boolean;
  readOnly?: boolean;
  components?: ComponentRegistry;
  conditionOperators?: ConditionOperatorRegistry;
}

export const resolveFormState = (schema: FormSchema, values: Readonly<FormValues>,
  options: ResolveFormStateOptions = {}): ResolvedFormState => {
  const device = options.device ?? "mobile";
  const fields = createFieldLookup(schema);
  const nodes = new Map<string, ResolvedNodeState>();
  const fieldStates: ResolvedNodeState[] = [];
  const diagnostics: ResolvedNodeState["diagnostics"] = [];
  const walk = (items: AnyFormNode[], inheritedHidden: boolean, inheritedDisabled: boolean, inRepeater = false) => {
    for (const node of items) {
      const definition = options.components?.get(node.type);
      const props = resolveResponsiveProps(definition?.defaultProps, node.props, node.responsive, device);
      const conditional = resolveConditionalState(node, values, fields, options.conditionOperators);
      const hidden = inheritedHidden || resolveResponsiveVisibility(node.hidden, node.responsive, device) || !conditional.visible;
      const disabled = inheritedDisabled || Boolean(options.disabled) || Boolean(node.disabled) || !conditional.enabled;
      const readOnly = Boolean(options.readOnly) || props.readOnly === true;
      const configuredRequired = node.category === "field" && Boolean(node.validation?.some((rule) => rule.type === "required" && rule.enabled !== false));
      const required = node.category === "field" && (conditional.required ?? configuredRequired);
      const state: ResolvedNodeState = { node, nodeId: node.id, hidden, disabled, readOnly, required,
        shouldValidate: node.category === "field" && !inRepeater && !disabled && (!hidden || schema.settings.validateHiddenFields === true),
        shouldSubmit: node.category === "field" && !inRepeater && !disabled && (!hidden || schema.settings.includeHiddenFields === true),
        diagnostics: conditional.diagnostics };
      nodes.set(node.id, state);
      if (node.category === "field") fieldStates.push(state);
      diagnostics.push(...conditional.diagnostics);
      if (node.children?.length) walk(node.children, hidden, disabled, inRepeater || node.type === "repeater");
    }
  };
  walk(schema.nodes, false, false);
  return { nodes, fields: fieldStates, diagnostics };
};

export const getEligibleFields = (state: ResolvedFormState, purpose: "validate" | "submit") =>
  state.fields.filter((item) => purpose === "validate" ? item.shouldValidate : item.shouldSubmit);
