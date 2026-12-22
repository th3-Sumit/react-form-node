"use client";

import type {
  ComponentDefinition,
} from "../../core/registry";

import {
  useDraggable,
} from "../../adapters/drag-drop";

import {
  renderComponentIcon,
} from "../utils/componentIcons";
import { useBuilder } from "../hooks/useBuilder";

interface DraggableComponentProps {
  component: ComponentDefinition;
  onAdd: (type: string) => void;
}

export const DraggableComponent = ({
  component,
  onAdd,
}: DraggableComponentProps) => {
  const { config } = useBuilder();
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    isDragging,
  } = useDraggable({
    id: `palette:${component.type}`,

    item: {
      kind: "palette",
      componentType: component.type,
    },
    disabled: config?.readOnly,
  });

  return (
    <button
      ref={(element) => {
        setNodeRef(element);
        setActivatorNodeRef(element);
      }}
      type="button"
      {...attributes}
      {...listeners}
      title={`Add or drag ${component.label}`}
      onClick={() => onAdd(component.type)}
      className={[
        "rfn:flex",
        "rfn:flex-col",
        "rfn:items-center",
        "rfn:justify-center",
        "rfn:gap-2",
        "rfn:min-h-20",
        "rfn:p-2",
        "rfn:border",
        "rfn:border-solid",
        "rfn:border-editor-border",
        "rfn:rounded-editor",
        "rfn:bg-editor-surface",
        "rfn:text-editor-text",
        "rfn:cursor-grab",
        "rfn:touch-none",
        "rfn:transition-colors",
        "rfn:hover:border-editor-primary",
        "rfn:hover:bg-editor-selection",
        "rfn:hover:text-editor-primary",
        "rfn:active:cursor-grabbing",

        isDragging
          ? "rfn:opacity-40"
          : "rfn:opacity-100",
      ].join(" ")}
    >
      {renderComponentIcon(component.type, { size: 21, className: "rfn:shrink-0" }, component.icon)}

      <span className="rfn:text-xs">
        {component.label}
      </span>
    </button>
  );
};
