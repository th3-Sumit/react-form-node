"use client";

import { GripVertical } from "lucide-react";

import type {
  DragItem,
} from "../../adapters/drag-drop";

import { findNode } from "../../core/engine";

import { useBuilder } from "../hooks/useBuilder";

import {
  renderComponentIcon,
} from "../utils/componentIcons";

interface BuilderDragOverlayProps {
  item: DragItem;
}

export const BuilderDragOverlay = ({
  item,
}: BuilderDragOverlayProps) => {
  const { state, registry } = useBuilder();

  const node =
    item.kind === "node"
      ? findNode(state.schema, item.nodeId)
      : null;

  const type =
    item.kind === "palette"
      ? item.componentType
      : node?.type;

  if (!type) {
    return null;
  }

  const definition = registry.get(type);

  return (
    <div
      className="
        rfn:flex
        rfn:items-center
        rfn:gap-3
        rfn:min-w-40
        rfn:px-4
        rfn:py-3
        rfn:border
        rfn:border-solid
        rfn:border-editor-primary
        rfn:rounded-editor
        rfn:bg-editor-surface
        rfn:text-editor-text
        rfn:shadow-xl
        rfn:cursor-grabbing
      "
    >
      <GripVertical
        size={16}
        className="rfn:text-editor-muted"
      />

      {renderComponentIcon(type, { size: 20, className: "rfn:text-editor-primary" })}

      <span className="rfn:text-sm rfn:font-medium">
        {node?.name ?? definition?.label ?? type}
      </span>
    </div>
  );
};
