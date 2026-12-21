"use client";

import type { FieldNode, JsonValue } from "../types";
import { useFormContext } from "./hooks/useFormContext";
import { flattenNodes } from "../core/engine";
import { createFieldLookup, resolveConditionalState } from "../core/conditions";

export const useFormRuntime = () => {
  const form = useFormContext();
  return { submit: form.submit, reset: form.reset, validate: form.validate, isSubmitting: form.isSubmitting,
    getValues: form.getValues, getValue: form.getValue, setValue: form.setValue, setValues: form.setValues,
    getErrors: form.getErrors, setError: form.setError, clearErrors: form.clearErrors };
};

export const useFormValues = () => useFormContext().values;
export const useFormErrors = () => useFormContext().errors;
export const useFormNavigation = () => {
  const form = useFormContext();
  return { steps: form.getSteps(), state: form.getStepState(), nextStep: form.nextStep,
    previousStep: form.previousStep, goToStep: form.goToStep };
};
export const useNodeState = (nodeId: string) => {
  const form = useFormContext();
  const state = form.runtime.nodes.get(nodeId);
  if (!state) throw new Error(`Form node "${nodeId}" was not found.`);
  return state;
};

export const useField = (address: string) => {
  const form = useFormContext();
  const match = /^([^.[\]]+)\[(\d+)\]\.([^.[\]]+)$/.exec(address);
  const baseName = match ? match[3] : address;
  const flattened = flattenNodes(form.schema);
  const repeater = match ? flattened.find(({ node }) => node.type === "repeater" &&
    node.category === "layout" && node.props.fieldName === match[1])?.node : undefined;
  const recordIndex = match ? Number(match[2]) : -1;
  const records = match ? form.values[match[1]] : undefined;
  if (match && (!repeater || !Array.isArray(records) || recordIndex >= records.length))
    throw new Error(`Form record "${address}" was not found.`);
  const field = flattened.find(({ node, path }) => node.category === "field" && node.fieldName === baseName &&
    (repeater ? path.includes(repeater.id) : !path.some((id) => flattened.some(({ node: parent }) =>
      parent.id === id && parent.type === "repeater"))))?.node;
  if (!field || field.category !== "field") throw new Error(`Form field "${address}" was not found.`);
  const state = form.runtime.nodes.get(field.id);
  const record = Array.isArray(records) ? records[recordIndex] : undefined;
  const local = record && typeof record === "object" && !Array.isArray(record) ? record : undefined;
  const scopedFields = createFieldLookup(form.schema);
  if (repeater) flattened.filter(({ path }) => path.includes(repeater.id)).forEach(({ node }) => {
    if (node.category === "field") scopedFields.set(node.fieldName, node as FieldNode);
  });
  const condition = local ? resolveConditionalState(field, { ...form.values, ...local }, scopedFields,
    form.conditionOperators) : undefined;
  const value = form.getValue(address);
  const setValue = (next: JsonValue) => {
    form.setValue(address, next);
    void form.dispatchNodeEvent(field, "change", match ? {
      collectionName: match[1], recordIndex: Number(match[2]),
    } : undefined);
  };
  const onBlur = () => {
    form.handleFieldBlur(address);
    void form.dispatchNodeEvent(field, "blur", match ? {
      collectionName: match[1], recordIndex: Number(match[2]),
    } : undefined);
  };
  return { node: field, value, error: form.errors[address], touched: Boolean(form.touched[address]),
    required: Boolean(condition?.required ?? state?.required),
    disabled: Boolean(local ? field.disabled || condition?.enabled === false || form.disabled : state?.disabled || form.disabled),
    readOnly: Boolean(state?.readOnly || form.readOnly),
    visible: local ? !field.hidden && condition?.visible !== false : !state?.hidden,
    options: form.fieldOptions[address] ?? form.fieldOptions[baseName], setValue, onBlur };
};
