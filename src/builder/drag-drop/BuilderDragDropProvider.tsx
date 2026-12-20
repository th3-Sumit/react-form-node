"use client";

import {
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  DragDropProvider,
} from "../../adapters/drag-drop";

import type {
  DragItem,
  DragDropEvent,
} from "../../adapters/drag-drop";

import { useBuilder } from "../hooks/useBuilder";

import {
  BuilderDragOverlay,
} from "./BuilderDragOverlay";

import {
  validateDrop,
} from "./validateDrop";

import {
  resolveDropDestination,
} from "./resolveDropDestination";
import { BuilderDragContext } from "./BuilderDragContext";

interface BuilderDragDropProviderProps {
  children: ReactNode;
}

export const BuilderDragDropProvider = ({
  children,
}: BuilderDragDropProviderProps) => {
  const {
    state,
    registry,
    addComponent,
    moveComponent,
  } = useBuilder();

  const [activeItem, setActiveItem] =
    useState<DragItem | null>(null);

  const handleDragEnd = ({
    item,
    target,
  }: DragDropEvent) => {
    setActiveItem(null);

    if (state.mode !== "design") {
      return;
    }

    const validation = validateDrop(
      state.schema,
      registry,
      item,
      target
    );

    if (!validation.allowed) {
      return;
    }

    const destination =
      resolveDropDestination(
        state.schema,
        item,
        target
      );

    if (item.kind === "palette") {
      addComponent(
        item.componentType,
        destination
      );

      return;
    }

    moveComponent(
      item.nodeId,
      destination
    );
  };

  return (
    <BuilderDragContext.Provider
      value={{
        activeItem,
        isDragging: activeItem !== null,
      }}
    >
      <DragDropProvider
        onDragStart={setActiveItem}
        onDragEnd={handleDragEnd}
        onDragCancel={() =>
          setActiveItem(null)
        }
        overlay={
          activeItem ? (
            <BuilderDragOverlay
              item={activeItem}
            />
          ) : null
        }
      >
        {children}
      </DragDropProvider>
    </BuilderDragContext.Provider>
  );
};
