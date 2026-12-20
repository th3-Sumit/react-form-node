"use client";

import { Plus } from "lucide-react";

import type { NodeId } from "../../types";

import {
  useDroppable,
} from "../../adapters/drag-drop";

import {
  useBuilderDrag,
} from "../drag-drop/BuilderDragContext";

import {
  validateDrop,
} from "../drag-drop/validateDrop";

import { useBuilder } from "../hooks/useBuilder";

interface DropZoneProps {
  parentId: NodeId | null;
  index: number;
  empty?: boolean;
  label?: string;
}

export const DropZone = ({
  parentId,
  index,
  empty = false,
  label = "Drop component here",
}: DropZoneProps) => {
  const { state, registry } = useBuilder();

  const {
    activeItem,
    isDragging,
  } = useBuilderDrag();

  const target = {
    kind: "insertion" as const,
    parentId,
    index,
  };

  const validation = activeItem
    ? validateDrop(
        state.schema,
        registry,
        activeItem,
        target
      )
    : { allowed: false };

  const isAllowed =
    isDragging && validation.allowed;

  const { setNodeRef, isOver } = useDroppable({
    id: JSON.stringify([
      "drop",
      parentId,
      index,
    ]),
    target,
    disabled: !isAllowed,
  });

  const isActive = isAllowed && isOver;

  if (empty) {
    return (
      <div
        ref={setNodeRef}
        className={[
          "rfn:flex",
          "rfn:flex-col",
          "rfn:items-center",
          "rfn:justify-center",
          "rfn:gap-2",
          "rfn:min-h-24",
          "rfn:p-4",
          "rfn:border",
          "rfn:border-dashed",
          "rfn:rounded-editor",
          "rfn:text-xs",
          "rfn:transition-colors",

          isActive
            ? "rfn:border-editor-primary rfn:bg-editor-selection rfn:text-editor-primary"
            : "rfn:border-editor-border rfn:text-editor-muted",
        ].join(" ")}
      >
        <Plus size={20} />

        {isDragging
          ? isAllowed
            ? label
            : "Cannot drop here"
          : "Select this layout and add components."}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={[
        "rfn:relative",
        "rfn:w-full",
        "rfn:flex",
        "rfn:items-center",
        "rfn:justify-center",

        isDragging
          ? "rfn:h-5"
          : "rfn:h-1",

        isAllowed
          ? "rfn:opacity-100"
          : "rfn:opacity-0",
      ].join(" ")}
    >
      <div
        className={[
          "rfn:w-full",
          "rfn:rounded-full",

          isActive
            ? "rfn:h-1 rfn:bg-editor-primary"
            : "rfn:h-px rfn:bg-editor-border",
        ].join(" ")}
      />

      {isActive && (
        <span
          className="
            rfn:absolute
            rfn:left-0
            rfn:size-2
            rfn:rounded-full
            rfn:bg-editor-primary
          "
        />
      )}
    </div>
  );
};
