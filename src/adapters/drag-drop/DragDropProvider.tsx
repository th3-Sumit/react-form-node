"use client";

import { useEffect, useRef } from "react";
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
  const scrollTarget = useRef<HTMLElement | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const canvas = scrollTarget.current;
      const position = pointer.current;
      if (!canvas || !position) return;
      const rect = canvas.getBoundingClientRect();
      if (position.x < rect.left || position.x > rect.right || position.y < rect.top || position.y > rect.bottom) return;
      const edge = 56;
      const vertical = position.y < rect.top + edge ? -12 : position.y > rect.bottom - edge ? 12 : 0;
      const horizontal = position.x < rect.left + edge ? -12 : position.x > rect.right - edge ? 12 : 0;
      if (vertical || horizontal) canvas.scrollBy(horizontal, vertical);
    }, 16);
    return () => window.clearInterval(timer);
  }, []);
  const clearScroll = () => { scrollTarget.current = null; pointer.current = null; };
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
      autoScroll={false}
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={(event) => {
        const item = event.active.data.current as DragItem | undefined;
        const activator = event.activatorEvent;
        const origin = activator.target instanceof Element ? activator.target : null;
        scrollTarget.current = origin?.closest(".rfn-root")?.querySelector<HTMLElement>('[data-pane="canvas"] main') ?? null;
        if ("clientX" in activator && "clientY" in activator) {
          pointer.current = { x: Number(activator.clientX), y: Number(activator.clientY) };
        }

        if (item) {
          onDragStart?.(item);
        }
      }}
      onDragMove={(event) => {
        const activator = event.activatorEvent;
        if ("clientX" in activator && "clientY" in activator) {
          pointer.current = { x: Number(activator.clientX) + event.delta.x,
            y: Number(activator.clientY) + event.delta.y };
        }
      }}
      onDragEnd={(event) => {
        clearScroll();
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
        clearScroll();
        onDragCancel?.();
      }}
    >
      {children}

      <DragOverlay dropAnimation={null} zIndex={10000}>{overlay}</DragOverlay>
    </DndContext>
  );
};
