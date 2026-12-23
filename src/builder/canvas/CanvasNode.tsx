"use client";

import {
  EyeOff,
  GripVertical,
} from "lucide-react";

import type { AnyFormNode } from "../../types";
import { resolveResponsiveNode, resolveResponsiveFormSettings } from "../../core/responsive";

import {
  useDraggable,
} from "../../adapters/drag-drop";

import {
  findNodeLocation,
  findNode,
} from "../../core/engine";

import { useBuilder } from "../hooks/useBuilder";
import { displayNodeLabel } from "../utils/displayNodeLabel";

import {
  SelectionOverlay,
} from "./SelectionOverlay";

import {
  CanvasChildren,
} from "./CanvasChildren";

interface CanvasNodeProps {
  node: AnyFormNode;
}

export const CanvasNode = ({
  node,
}: CanvasNodeProps) => {
  const {
    state,
    registry,
    selectNode,
    config,
  } = useBuilder();

  const definition = registry.get(node.type);
  const effectiveSettings = resolveResponsiveFormSettings(state.schema.settings, state.device);
  const effective = resolveResponsiveNode(node, state.device, definition, effectiveSettings.theme);

  const isSelected =
    state.selectedNodeId === node.id;

  const location = findNodeLocation(
    state.schema,
    node.id
  );

  const isLocked = Boolean(
    location?.path.some(
      (id) => findNode(state.schema, id)?.locked
    )
  );

  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    isDragging,
  } = useDraggable({
    id: `node:${node.id}`,

    item: {
      kind: "node",
      nodeId: node.id,
    },

    disabled: isLocked || config?.readOnly,
  });

  if (
    !definition ||
    definition.category !== node.category
  ) {
    return (
      <div
        data-node-id={node.id}
        onClick={(event) => {
          event.stopPropagation();
          selectNode(node.id);
        }}
        className="
          rfn:p-3
          rfn:border
          rfn:border-dashed
          rfn:border-editor-danger
          rfn:text-editor-danger
          rfn:rounded-editor
        "
      >
        Unknown component: {node.type}
      </div>
    );
  }

  const Component = definition.builderComponent ?? definition.component;

  const styles = effective.styles;

  const resolvedNode: AnyFormNode = {
    ...effective.node,

    props: {
      ...definition.defaultProps,
      ...effective.node.props,
    },
  };

  const isRequired =
    node.category === "field" &&
    Boolean(
      node.validation?.some(
        (rule) =>
          rule.type === "required" &&
          rule.enabled !== false
      )
    );

  return (
    <div
      ref={setNodeRef}
      data-node-id={node.id}
      onClick={(event) => {
        event.stopPropagation();
        selectNode(node.id);
      }}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (
            event.key === "Enter" ||
            event.key === " "
          )
        ) {
          event.preventDefault();
          event.stopPropagation();
          selectNode(node.id);
        }
      }}
      tabIndex={0}
      aria-label={`Select ${displayNodeLabel(node)}`}
      className={[
        "rfn:relative",
        "rfn:min-w-0",
        "rfn:border",
        "rfn:border-solid",
        "rfn:rounded-editor",
        "rfn:cursor-pointer",

        isSelected
          ? "rfn:border-editor-primary"
          : "rfn:border-transparent rfn:hover:border-editor-border",

        isDragging
          ? "rfn:opacity-30"
          : "rfn:opacity-100",
      ].join(" ")}
    >
      {isSelected && (
        <SelectionOverlay node={node} />
      )}

      {!isLocked && (
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          title="Drag component"
          aria-label={`Drag ${displayNodeLabel(node)}`}
          onClick={(event) => {
            event.stopPropagation();
            selectNode(node.id);
          }}
          className="
            rfn:absolute
            rfn:right-2
            rfn:top-9
            rfn:z-10
            rfn:flex
            rfn:items-center
            rfn:justify-center
            rfn:size-6
            rfn:p-0
            rfn:border
            rfn:border-solid
            rfn:border-editor-border
            rfn:rounded-editor
            rfn:bg-editor-surface
            rfn:text-editor-muted
            rfn:cursor-grab
            rfn:touch-none
            rfn:active:cursor-grabbing
          "
        >
          <GripVertical size={15} />
        </button>
      )}

      {effective.hidden && (
        <div
          className="
            rfn:flex
            rfn:items-center
            rfn:gap-1
            rfn:p-1
            rfn:text-xs
            rfn:text-editor-muted
          "
        >
          <EyeOff size={13} />

          Hidden in rendered form
        </div>
      )}

      <div
        className="rfn:p-1"
        style={{
          opacity: effective.hidden ? 0.5 : 1,
        }}
      >
        <Component
          node={resolvedNode}
          mode="builder"
          styles={styles}
          value={
            node.category === "field"
              ? node.defaultValue ??
                definition.defaultValue
              : undefined
          }
          required={isRequired}
          disabled={node.disabled}
        >
          {node.category === "layout" && (
            <CanvasChildren
              nodes={node.children}
              parentId={node.id}
              grid={node.type === "grid" || node.type === "address"}
            />
          )}
        </Component>
      </div>
    </div>
  );
};
