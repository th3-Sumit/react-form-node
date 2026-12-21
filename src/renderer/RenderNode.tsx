"use client";

import { useCallback, useContext } from "react";
import { RepeaterRecordContext } from "./context/RepeaterRecordContext";
import { useRecordDataSource } from "./hooks/useRecordDataSource";
import { isSafeJsonValue } from "../core/schema/isSafeJsonValue";

import type {
  AnyFormNode,
  NodeEvent,
} from "../types";
import { UnknownComponent } from "./Components/UnknownComponent";
import { resolveResponsiveNode } from "../core/responsive";
import { resolveConditionalState } from "../core/conditions";

import {
  useFormContext,
} from "./hooks/useFormContext";

interface RenderNodeProps { node: AnyFormNode; }

export const RenderNode = ({
  node,
}: RenderNodeProps) => {
  const form = useFormContext();
  const record = useContext(RepeaterRecordContext);
  const recordSource = useRecordDataSource(node, record, form.values, form.schema.id, form.dataSources);
  const uploadKey = record ? `${node.id}:${record.itemId}` : node.id;
  const setUploadStatus = form.setUploadStatus;
  const onUploadStatus = useCallback((_: string, status: "idle" | "pending" | "error") =>
    setUploadStatus(uploadKey, status), [setUploadStatus, uploadKey]);

  const definition = form.registry.get(
    node.type
  );

  const effective = resolveResponsiveNode(node, form.device, definition, form.effectiveSettings.theme);
  const state = form.runtime.nodes.get(node.id);
  const localCondition = record ? resolveConditionalState(node,
    { ...form.values, ...record.values }, record.fields, form.conditionOperators) : null;
  if (record ? effective.hidden || localCondition?.visible === false : state?.hidden) return null;

  if (
    !definition ||
    definition.category !== node.category
  ) {
    return (
      <>
        {form.renderUnknownComponent
          ? form.renderUnknownComponent(node)
          : <UnknownComponent node={node} />}
      </>
    );
  }

  const Component = definition.component;

  const isField =
    node.category === "field";

  const fieldName = isField
    ? node.fieldName
    : undefined;
  const addressedName = fieldName && record ? `${record.collectionName}[${record.index}].${fieldName}` : fieldName;

  const disabled = (record ? Boolean(node.disabled) || localCondition?.enabled === false || form.disabled
    : Boolean(state?.disabled)) || form.isSubmitting;

  const readOnly = Boolean(state?.readOnly);

  const value = fieldName !== undefined
    ? record ? record.values[fieldName] : form.values[fieldName]
    : undefined;

  const error = addressedName !== undefined &&
    Object.prototype.hasOwnProperty.call(
      form.errors,
      addressedName
    )
    ? form.errors[addressedName]
    : undefined;

  const required = record ? localCondition?.required ?? Boolean(node.category === "field" &&
    node.validation?.some((rule) => rule.type === "required" && rule.enabled !== false)) : Boolean(state?.required);
  const dataStatus = record && node.category === "field" && node.dataSource ? recordSource.status
    : fieldName ? form.dataSourceStatuses[fieldName] : undefined;

  const styles = effective.styles;
  const resolvedOptions = fieldName ? record && node.category === "field" && node.dataSource
    ? form.manualFieldOptions[addressedName ?? fieldName] ?? recordSource.options
    : form.fieldOptions[addressedName ?? fieldName] : undefined;

  const resolvedNode: AnyFormNode = {
    ...effective.node,
    ...(isField && addressedName ? { fieldName: addressedName } : {}),

    props: {
      ...definition.defaultProps,
      ...effective.node.props,
      ...(fieldName && resolvedOptions ? { options: resolvedOptions.map((option) => ({
        id: option.id, label: option.label, value: option.value, ...(option.disabled === undefined ? {} : { disabled: option.disabled }),
      })) } : {}),
      ...(readOnly
        ? { readOnly: true }
        : {}),
    },
  };

  const handleEvent = (
    event: NodeEvent
  ) => {
    if (disabled) {
      return;
    }
    if ((event === "focus" || event === "blur") && form.isActionFocus()) return;

    if (addressedName && event === "blur") {
      form.handleFieldBlur(addressedName);
    }

    if (
      readOnly &&
      (event === "change" || event === "click")
    ) {
      return;
    }

    form.emitEvent(node, event);

    void form.dispatchNodeEvent(resolvedNode, event, record ? {
      collectionName: record.collectionName, recordIndex: record.index, itemId: record.itemId,
    } : undefined);
  };

  return (
    <>
    <Component
      key={node.type === "file" || node.type === "imageUpload" || node.type === "repeater" ? form.resetVersion : undefined}
      node={resolvedNode}
      mode="renderer"
      styles={styles}
      value={value}
      fieldAddress={addressedName}
      recordIndex={record?.index}
      recordId={record?.itemId}
      error={error}
      required={required}
      readOnly={readOnly}
      disabled={
        disabled ||
        dataStatus === "loading" ||
        (readOnly && node.category === "action")
      }
      onChange={(nextValue) => {
          if (
          fieldName &&
          !disabled &&
          !readOnly
        ) {
          try {
            const normalized = definition.normalizeValue?.(nextValue, { node, fieldAddress: addressedName ?? fieldName,
              recordIndex: record?.index }) ?? nextValue;
            if (!isSafeJsonValue(normalized)) throw new Error("Component returned a value that is not JSON compatible.");
            if (record) record.setField(fieldName, normalized);
            else form.setValue(fieldName, normalized);
          } catch (cause) {
            form.setError(addressedName ?? fieldName, cause instanceof Error ? cause.message : "Invalid field value.");
          }
        }
      }}
      onEvent={handleEvent}
      onUpload={form.onUpload}
      onUploadStatus={onUploadStatus}
      actionPending={form.actionState.active.some((item) => item.nodeId === node.id)}
    >
      {node.children?.map((child) => (
        <RenderNode
          key={child.id}
          node={child}
        />
      ))}
    </Component>
    {node.category === "field" && node.dataSource && dataStatus === "loading" && <small role="status">Loading options…</small>}
    {node.category === "field" && node.dataSource && dataStatus === "empty" && <small role="status">No options available.</small>}
    {node.category === "field" && node.dataSource && dataStatus === "error" && <div role="alert">
      Could not load options. <button type="button" onClick={() => record ? recordSource.reload() : form.reloadDataSource(node.fieldName)}>Retry</button>
    </div>}
    </>
  );
};
