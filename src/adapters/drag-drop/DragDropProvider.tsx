"use client";

import type { ReactNode } from "react";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection,
  closestCenter,
} from "@dnd-kit/core";

import type { CollisionDetection } from "@dnd-kit/core";

import type { DragItem, DropTarget, DragDropCallbacks } from "./types";

interface DragDropProviderProps extends DragDropCallbacks {
  children: ReactNode;
  overlay?: ReactNode;
}

const detectCollision: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);

  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }

  const intersections = rectIntersection(args);

  if (intersections.length > 0) {
    return intersections;
  }

  // Keyboard dragging does not have pointer coordinates.
  if (!args.pointerCoordinates) {
    return closestCenter(args);
  }

  return [];
};

export const DragDropProvider = ({
  children,
  overlay,
  onDragStart,
  onDragEnd,
  onDragCancel,
}: DragDropProviderProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),

    useSensor(KeyboardSensor),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={(event) => {
        const item = event.active.data.current as DragItem | undefined;

        if (item) {
          onDragStart?.(item);
        }
      }}
      onDragEnd={(event) => {
        const item = event.active.data.current as DragItem | undefined;

        const target = event.over?.data.current as DropTarget | undefined;

        if (item && target?.kind === "insertion") {
          onDragEnd?.({
            item,
            target,
          });
        } else {
          onDragCancel?.();
        }
      }}
      onDragCancel={() => {
        onDragCancel?.();
      }}
    >
      {children}

      <DragOverlay dropAnimation={null} zIndex={10000}>{overlay}</DragOverlay>
    </DndContext>
  );
};
