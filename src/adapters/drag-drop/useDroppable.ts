"use client";

import { useDroppable as useDndDroppable } from "@dnd-kit/core";

import type { DropTarget } from "./types";

interface UseDroppableOptions {
  id: string;
  target: DropTarget;
  disabled?: boolean;
}

export const useDroppable = ({
  id,
  target,
  disabled = false,
}: UseDroppableOptions) => {
  const droppable = useDndDroppable({
    id,
    data: target,
    disabled,
  });

  return {
    setNodeRef: droppable.setNodeRef,
    isOver: droppable.isOver,
  };
};
