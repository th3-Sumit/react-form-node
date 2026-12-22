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
import { isComponentAvailable } from "../config";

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
  const { state, registry, config } = useBuilder();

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

  const isAllowed = isDragging && validation.allowed && !config?.readOnly &&
    (activeItem?.kind !== "palette" || isComponentAvailable(activeItem.componentType, config));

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
          isDragging ? "rfn:min-h-28" : "rfn:min-h-24",
          "rfn:p-4",
          "rfn:border",
          "rfn:border-dashed",
          "rfn:rounded-editor",
          "rfn:text-xs",
          "rfn:transition-colors",

          isActive
            ? "rfn:border-editor-primary rfn:bg-editor-selection rfn:text-editor-primary rfn:shadow-sm"
            : isAllowed ? "rfn:border-editor-primary rfn:bg-editor-background rfn:text-editor-primary" :
              "rfn:border-editor-border rfn:text-editor-muted",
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
      aria-label={isActive ? "Drop component here" : undefined}
      className={[
        "rfn:relative",
        "rfn:w-full",
        "rfn:flex",
        "rfn:items-center",
        "rfn:justify-center",

        isDragging
          ? "rfn:h-7"
          : "rfn:h-1",

        isAllowed
          ? "rfn:opacity-100"
          : "rfn:opacity-0",
      ].join(" ")}
    >
      <div className={[
        "rfn:w-full", "rfn:rounded-full", "rfn:transition-all",
        isActive ? "rfn:h-2 rfn:bg-editor-primary rfn:shadow-sm" :
          "rfn:h-0.5 rfn:bg-editor-border",
      ].join(" ")} />

      {isActive && (
        <span className="rfn:absolute rfn:right-1 rfn:bottom-4 rfn:rounded-editor rfn:bg-editor-primary rfn:px-2 rfn:py-0.5 rfn:text-xs rfn:text-editor-primary-foreground rfn:shadow-sm">
          Drop here
        </span>
      )}
    </div>
  );
};
