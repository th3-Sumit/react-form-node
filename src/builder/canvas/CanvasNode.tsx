"use client";

import { Plus, EyeOff } from "lucide-react";

import type {
  AnyFormNode,
  NodeStyles,
} from "../../types";

import { useBuilder } from "../hooks/useBuilder";

import { SelectionOverlay } from "./SelectionOverlay";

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
  } = useBuilder();

  const definition = registry.get(node.type);

  const isSelected =
    state.selectedNodeId === node.id;

  if (!definition || definition.category !== node.category) {
    return (
      <div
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

  const Component = definition.component;

  const defaultStyles =
    definition.defaultStyles ?? {};

  const customStyles =
    node.styles ?? {};

  const slotKeys = new Set([
    ...Object.keys(defaultStyles.slots ?? {}),
    ...Object.keys(customStyles.slots ?? {}),
  ]);

  const styles: NodeStyles = {
    root: {
      ...defaultStyles.root,
      ...customStyles.root,
    },

    slots: Object.fromEntries(
      Array.from(slotKeys).map((key) => [
        key,
        {
          ...defaultStyles.slots?.[key],
          ...customStyles.slots?.[key],
        },
      ])
    ),

    states: {
      ...defaultStyles.states,
      ...customStyles.states,
    },
  };

  const resolvedNode: AnyFormNode = {
    ...node,

    props: {
      ...definition.defaultProps,
      ...node.props,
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

  const isEmptyLayout =
    node.category === "layout" &&
    node.children.length === 0;

  return (
    <div
      data-node-id={node.id}
      onClick={(event) => {
        event.stopPropagation();
        selectNode(node.id);
      }}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (event.key === "Enter" ||
            event.key === " ")
        ) {
          event.preventDefault();
          event.stopPropagation();
          selectNode(node.id);
        }
      }}
      tabIndex={0}
      aria-label={`Select ${node.name ?? node.type}`}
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
      ].join(" ")}
    >
      {isSelected && (
        <SelectionOverlay node={node} />
      )}

      {node.hidden && (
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
          opacity: node.hidden ? 0.5 : 1,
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
          {node.children?.map((child) => (
            <CanvasNode
              key={child.id}
              node={child}
            />
          ))}

          {isEmptyLayout && (
            <div
              className="
                rfn:flex
                rfn:flex-col
                rfn:items-center
                rfn:justify-center
                rfn:gap-2
                rfn:min-h-20
                rfn:p-4
                rfn:border
                rfn:border-dashed
                rfn:border-editor-border
                rfn:rounded-editor
                rfn:text-editor-muted
                rfn:text-xs
              "
            >
              <Plus size={18} />

              Select this layout and add components.
            </div>
          )}
        </Component>
      </div>
    </div>
  );
};