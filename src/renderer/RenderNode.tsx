"use client";

import type {
  AnyFormNode,
  NodeEvent,
} from "../types";
import { UnknownComponent } from "./Components/UnknownComponent";
import { resolveResponsiveNode } from "../core/responsive";

import {
  useFormContext,
} from "./hooks/useFormContext";

interface RenderNodeProps { node: AnyFormNode; }

export const RenderNode = ({
  node,
}: RenderNodeProps) => {
  const form = useFormContext();

  const definition = form.registry.get(
    node.type
  );

  const effective = resolveResponsiveNode(node, form.device, definition, form.effectiveSettings.theme);
  const state = form.runtime.nodes.get(node.id);
  if (state?.hidden) return null;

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

  const disabled = Boolean(state?.disabled) || form.isSubmitting;

  const readOnly = Boolean(state?.readOnly);

  const value = fieldName !== undefined
    ? form.values[fieldName]
    : undefined;

  const error = fieldName !== undefined &&
    Object.prototype.hasOwnProperty.call(
      form.errors,
      fieldName
    )
    ? form.errors[fieldName]
    : undefined;

  const required = Boolean(state?.required);

  const styles = effective.styles;

  const resolvedNode: AnyFormNode = {
    ...effective.node,

    props: {
      ...definition.defaultProps,
      ...effective.node.props,
      ...(fieldName && form.fieldOptions[fieldName] ? { options: form.fieldOptions[fieldName].map((option) => ({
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

    if (fieldName && event === "blur") {
      form.handleFieldBlur(fieldName);
    }

    if (
      readOnly &&
      (event === "change" || event === "click")
    ) {
      return;
    }

    form.emitEvent(node, event);

    void form.dispatchNodeEvent(resolvedNode, event);
  };

  return (
    <Component
      key={node.type === "file" || node.type === "imageUpload" ? form.resetVersion : undefined}
      node={resolvedNode}
      mode="renderer"
      styles={styles}
      value={value}
      error={error}
      required={required}
      disabled={
        disabled ||
        (readOnly && node.category === "action")
      }
      onChange={(nextValue) => {
        if (
          fieldName &&
          !disabled &&
          !readOnly
        ) {
          form.setValue(
            fieldName,
            nextValue
          );
        }
      }}
      onEvent={handleEvent}
      onUpload={form.onUpload}
      onUploadStatus={form.setUploadStatus}
      actionPending={form.actionState.active.some((item) => item.nodeId === node.id)}
    >
      {node.children?.map((child) => (
        <RenderNode
          key={child.id}
          node={child}
        />
      ))}
    </Component>
  );
};
