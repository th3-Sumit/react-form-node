"use client";

import {
  useDraggable as useDndDraggable,
} from "@dnd-kit/core";

import type { DragItem } from "./types";

interface UseDraggableOptions {
  id: string;
  item: DragItem;
  disabled?: boolean;
}

export const useDraggable = ({
  id,
  item,
  disabled = false,
}: UseDraggableOptions) => {
  const draggable = useDndDraggable({
    id,
    data: item,
    disabled,
  });

  return {
    setNodeRef: draggable.setNodeRef,

    setActivatorNodeRef:
      draggable.setActivatorNodeRef,

    attributes: draggable.attributes,

    listeners: draggable.listeners,

    isDragging: draggable.isDragging,
  };
};