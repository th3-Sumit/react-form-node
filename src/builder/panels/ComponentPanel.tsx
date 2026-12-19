"use client";

import { useState } from "react";

import {
  Search,
  Plus,
  Layers,
} from "lucide-react";

import type { NodeCategory } from "../../types";

import { useBuilder } from "../hooks/useBuilder";
import { Input, Panel } from "../ui";

import { getComponentIcon } from "../utils/componentIcons";

const categories: {
  label: string;
  value: NodeCategory;
}[] = [
  {
    label: "Input Fields",
    value: "field",
  },
  {
    label: "Layouts",
    value: "layout",
  },
  {
    label: "Content",
    value: "content",
  },
  {
    label: "Actions",
    value: "action",
  },
];

export const ComponentPanel = () => {
  const [search, setSearch] = useState("");

  const {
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
    addComponent(type, {
      parentId: selectedLayout?.id ?? null,
    });
  };

  const hasResults = registry.getAll().some(
    (component) =>
      `${component.label} ${component.type}`
        .toLowerCase()
        .includes(query)
  );

  return (
    <Panel
      title="Components"
      description="Build your form using components."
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
          style={{ paddingLeft: 36 }}
        />
      </div>

      <div className="rfn:mt-5 rfn:space-y-5">
        {categories.map((category) => {
          const components = registry
            .getByCategory(category.value)
            .filter((component) =>
              `${component.label} ${component.type}`
                .toLowerCase()
                .includes(query)
            );

          if (!components.length) {
            return null;
          }

          return (
            <section key={category.value}>
              <h4
                className="
                  rfn:mt-0
                  rfn:mb-3
                  rfn:text-[11px]
                  rfn:font-semibold
                  rfn:uppercase
                  rfn:tracking-wide
                  rfn:text-editor-muted
                "
              >
                {category.label}
              </h4>

              <div className="rfn:grid rfn:grid-cols-2 rfn:gap-2">
                {components.map((component) => {
                  const Icon = getComponentIcon(
                    component.type
                  );

                  return (
                    <button
                      key={component.type}
                      type="button"
                      title={`Add ${component.label}`}
                      onClick={() =>
                        handleAdd(component.type)
                      }
                      className="
                        rfn:flex
                        rfn:flex-col
                        rfn:items-center
                        rfn:justify-center
                        rfn:gap-2
                        rfn:min-h-20
                        rfn:p-2
                        rfn:border
                        rfn:border-solid
                        rfn:border-editor-border
                        rfn:rounded-editor
                        rfn:bg-editor-surface
                        rfn:text-editor-text
                        rfn:cursor-pointer
                        rfn:transition-colors
                        rfn:hover:border-editor-primary
                        rfn:hover:bg-editor-selection
                        rfn:hover:text-editor-primary
                      "
                    >
                      <Icon size={21} />

                      <span className="rfn:text-xs">
                        {component.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}

        {!hasResults && (
          <p className="rfn:text-center rfn:text-editor-muted">
            No components found.
          </p>
        )}
      </div>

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
            : "Select a layout to add components inside it."}
        </p>
      </div>
    </Panel>
  );
};