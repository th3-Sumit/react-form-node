"use client";

import type {
  AnyFormNode,
  NodeEvent,
} from "../types";
import { UnknownComponent } from "./Components/UnknownComponent";

import {
  useFormContext,
} from "./hooks/useFormContext";

interface RenderNodeProps {
  node: AnyFormNode;

  inheritedDisabled?: boolean;
}

export const RenderNode = ({
  node,
  inheritedDisabled = false,
}: RenderNodeProps) => {
  const form = useFormContext();

  if (node.hidden) {
    return null;
  }

  const definition = form.registry.get(
    node.type
  );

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

  const disabled =
    form.disabled ||
    inheritedDisabled ||
    Boolean(node.disabled) ||
    form.isSubmitting;

  const readOnly =
    form.readOnly ||
    node.props.readOnly === true;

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

  const required = isField
    ? Boolean(
        node.validation?.some(
          (rule) => rule.type === "required"
        )
      )
    : false;

  const styles = {
    root: {
      ...definition.defaultStyles?.root,
      ...node.styles?.root,
    },

    slots: Object.fromEntries(
      Array.from(
        new Set([
          ...Object.keys(
            definition.defaultStyles?.slots ?? {}
          ),
          ...Object.keys(
            node.styles?.slots ?? {}
          ),
        ])
      ).map((slot) => [
        slot,
        {
          ...definition.defaultStyles?.slots?.[slot],
          ...node.styles?.slots?.[slot],
        },
      ])
    ),
  };

  const resolvedNode: AnyFormNode = {
    ...node,

    props: {
      ...definition.defaultProps,
      ...node.props,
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

    if (fieldName && event === "blur") {
      form.setTouched(fieldName);
    }

    if (
      readOnly &&
      (event === "change" || event === "click")
    ) {
      return;
    }

    form.emitEvent(node, event);

    // Temporary submit/reset handling.
    // The complete Action Engine comes later.

    if (
      node.type === "button" &&
      event === "click"
    ) {
      if (node.props.buttonType === "submit") {
        void form.submit().catch(() => {
          // Already reported through onSubmitError.
        });
      }

      if (node.props.buttonType === "reset") {
        form.reset();
      }
    }
  };

  return (
    <Component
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
    >
      {node.children?.map((child) => (
        <RenderNode
          key={child.id}
          node={child}
          inheritedDisabled={disabled}
        />
      ))}
    </Component>
  );
};