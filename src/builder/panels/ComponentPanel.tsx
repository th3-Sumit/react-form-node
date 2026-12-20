"use client";

import { useState } from "react";

import {
  Search,
  Plus,
  Layers,
} from "lucide-react";

import type { NodeCategory } from "../../types";
import type { ComponentDefinition, ComponentGroup } from "../../core/registry";

import { useBuilder } from "../hooks/useBuilder";

import { Input, Panel } from "../ui";

import {
  DraggableComponent,
} from "./DraggableComponent";

import {
  validateDrop,
} from "../drag-drop/validateDrop";

const categories: {
  label: string;
  value: ComponentGroup;
}[] = [
  { label: "Basic Fields", value: "basic-fields" },
  { label: "Selection Fields", value: "selection-fields" },
  { label: "Date & Time", value: "date-time" },
  { label: "Advanced Fields", value: "advanced-fields" },
  { label: "Layouts", value: "layouts" },
  { label: "Content", value: "content" },
  { label: "Actions", value: "actions" },
];

const fallbackGroup: Record<NodeCategory, ComponentGroup> = {
  field: "basic-fields", layout: "layouts", content: "content", action: "actions",
};

const componentGroup = (component: ComponentDefinition): ComponentGroup =>
  component.group ?? fallbackGroup[component.category];

const matchesSearch = (component: ComponentDefinition, query: string) =>
  [component.label, component.type, component.description ?? "", ...(component.keywords ?? [])]
    .join(" ").toLowerCase().includes(query);

export const ComponentPanel = () => {
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [collapsed, setCollapsed] = useState<ComponentGroup[]>([]);

  const {
    state,
    registry,
    selectedNode,
    addComponent,
  } = useBuilder();

  const query = search.trim().toLowerCase();

  const selectedLayout =
    selectedNode?.category === "layout"
      ? selectedNode
      : null;

  const handleAdd = (type: string) => {
    const parentId =
      selectedLayout?.id ?? null;

    const index = selectedLayout
      ? selectedLayout.children.length
      : state.schema.nodes.length;

    const validation = validateDrop(
      state.schema,
      registry,
      {
        kind: "palette",
        componentType: type,
      },
      {
        kind: "insertion",
        parentId,
        index,
      }
    );

    if (!validation.allowed) {
      setError(
        validation.reason ??
          "Cannot add component."
      );

      return;
    }

    setError("");

    addComponent(type, {
      parentId,
      index,
    });
  };

  const hasResults = registry.getAll().some((component) => matchesSearch(component, query));

  return (
    <Panel
      title="Components"
      description="Drag or click to add components."
    >
      <div className="rfn:relative">
        <Search
          size={16}
          className="
            rfn:absolute
            rfn:left-3
            rfn:top-1/2
            rfn:-translate-y-1/2
            rfn:text-editor-muted
            rfn:pointer-events-none
          "
        />

        <Input
          aria-label="Search components"
          placeholder="Search components..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          style={{
            paddingLeft: 36,
          }}
        />
      </div>

      <div className="rfn:mt-5 rfn:space-y-5">
        {categories.map((category) => {
          const components = registry.getAll()
            .filter((component) => componentGroup(component) === category.value && matchesSearch(component, query))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.label.localeCompare(b.label));

          if (!components.length) {
            return null;
          }

          return (
            <section key={category.value}>
              <button
                type="button"
                aria-expanded={query ? true : !collapsed.includes(category.value)}
                style={{ border: 0, background: "transparent", cursor: "pointer" }}
                onClick={() => setCollapsed((current) => current.includes(category.value)
                  ? current.filter((value) => value !== category.value)
                  : [...current, category.value])}
                className="
                  rfn:w-full
                  rfn:text-left
                  rfn:mb-3
                  rfn:text-[11px]
                  rfn:font-semibold
                  rfn:uppercase
                  rfn:tracking-wide
                  rfn:text-editor-muted
                "
              >
                {category.label} · {components.length}
              </button>

              {(query || !collapsed.includes(category.value)) && <div className="rfn:grid rfn:grid-cols-2 rfn:gap-2">
                {components.map((component) => (
                  <DraggableComponent
                    key={component.type}
                    component={component}
                    onAdd={handleAdd}
                  />
                ))}
              </div>}
            </section>
          );
        })}

        {!hasResults && (
          <p className="rfn:text-center rfn:text-editor-muted">
            No components found.
          </p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="
            rfn:text-xs
            rfn:text-editor-danger
          "
        >
          {error}
        </p>
      )}

      <div
        className="
          rfn:mt-5
          rfn:p-3
          rfn:rounded-editor
          rfn:bg-editor-background
          rfn:text-editor-muted
          rfn:text-xs
        "
      >
        <div className="rfn:flex rfn:items-center rfn:gap-2">
          {selectedLayout ? (
            <Layers size={15} />
          ) : (
            <Plus size={15} />
          )}

          <strong>
            {selectedLayout
              ? "Nested placement"
              : "Root placement"}
          </strong>
        </div>

        <p className="rfn:mb-0">
          {selectedLayout
            ? `Adding inside ${selectedLayout.name ?? selectedLayout.type}`
            : "Drag components onto the canvas or click to add."}
        </p>
      </div>
    </Panel>
  );
};
