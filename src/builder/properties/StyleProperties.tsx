"use client";

import { useState } from "react";

import { ChevronDown, ChevronRight, RotateCcw, Paintbrush } from "lucide-react";

import type { AnyFormNode, StyleValue } from "../../types";

import { findNode, findNodeLocation } from "../../core/engine";
import { resolveNodeStyles } from "../../core/theme";

import { useBuilder } from "../hooks/useBuilder";

import { styleDefinitions } from "./styles/styleDefinitions";

import { updateNodeStyle } from "./styles/updateNodeStyle";

import { StyleValueInput } from "./controls/StyleValueInput";

import { StyleColorInput } from "./controls/StyleColorInput";

interface StyleEditorProps {
  node: AnyFormNode;
}

const StyleEditor = ({ node }: StyleEditorProps) => {
  const { state, registry, updateComponent } = useBuilder();

  const [target, setTarget] = useState("root");

  const [expandedGroups, setExpandedGroups] = useState<string[]>([
    "dimensions",
    "spacing",
  ]);

  const definition = registry.get(node.type);

  const location = findNodeLocation(state.schema, node.id);

  const isLocked = Boolean(
    location?.path.some((id) => findNode(state.schema, id)?.locked),
  );

  const targets = [
    {
      key: "root",
      label: "Component wrapper",
    },
    ...(definition?.styleSlots ?? []).filter((slot) => slot.key !== "root"),
  ];

  const activeTarget = targets.some((item) => item.key === target)
    ? target
    : "root";

  const resolvedStyles = resolveNodeStyles(node, definition, state.schema.settings.theme);
  const defaultStyles = activeTarget === "root"
    ? resolvedStyles.root
    : resolvedStyles.slots?.[activeTarget];

  const customStyles =
    activeTarget === "root"
      ? node.styles?.root
      : node.styles?.slots?.[activeTarget];

  const currentStyles = {
    ...defaultStyles,
    ...customStyles,
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((previous) =>
      previous.includes(groupId)
        ? previous.filter((id) => id !== groupId)
        : [...previous, groupId],
    );
  };

  const handleStyleChange = (
    property: string,
    value: StyleValue | undefined,
  ) => {
    if (isLocked) {
      return;
    }

    updateComponent(node.id, {
      styles: updateNodeStyle(node.styles, activeTarget, property, value),
    });
  };

  const resetTarget = () => {
    if (isLocked) {
      return;
    }

    const styles = {
      ...node.styles,
    };

    if (activeTarget === "root") {
      delete styles.root;
    } else {
      styles.slots = {
        ...styles.slots,
      };

      delete styles.slots[activeTarget];
    }

    updateComponent(node.id, {
      styles,
    });
  };

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-4">
      {/* Style target selector */}
      <div className="rfn:flex rfn:flex-col rfn:gap-2">
        <div className="rfn:flex rfn:items-center rfn:justify-between">
          <span className="rfn:text-xs rfn:font-semibold rfn:text-editor-text">
            Style target
          </span>

          <button
            type="button"
            disabled={isLocked}
            title="Reset target styles"
            aria-label="Reset target styles"
            onClick={resetTarget}
            className="
              rfn:flex
              rfn:items-center
              rfn:justify-center
              rfn:size-7
              rfn:border-0
              rfn:bg-transparent
              rfn:text-editor-muted
              rfn:cursor-pointer
              rfn:hover:text-editor-primary
              rfn:disabled:opacity-40
            "
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <select
          aria-label="Style target"
          value={activeTarget}
          onChange={(event) => setTarget(event.target.value)}
          className="
            rfn:w-full
            rfn:p-2.5
            rfn:border
            rfn:border-solid
            rfn:border-editor-border
            rfn:rounded-editor
            rfn:bg-editor-surface
            rfn:text-editor-text
            rfn:text-sm
          "
        >
          {targets.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {isLocked && (
        <p
          role="status"
          className="
            rfn:m-0
            rfn:p-2
            rfn:text-xs
            rfn:bg-editor-background
            rfn:text-editor-muted
            rfn:rounded-editor
          "
        >
          Unlock this component to edit its styles.
        </p>
      )}

      {/* Style property groups */}
      {styleDefinitions.map((group) => {
        const isExpanded = expandedGroups.includes(group.id);

        return (
          <section
            key={group.id}
            className="
              rfn:border
              rfn:border-solid
              rfn:border-editor-border
              rfn:rounded-editor
            "
          >
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => toggleGroup(group.id)}
              className="
                rfn:flex
                rfn:items-center
                rfn:justify-between
                rfn:w-full
                rfn:p-3
                rfn:border-0
                rfn:bg-editor-background
                rfn:text-editor-text
                rfn:text-xs
                rfn:font-semibold
                rfn:cursor-pointer
              "
            >
              {group.label}

              {isExpanded ? (
                <ChevronDown size={15} />
              ) : (
                <ChevronRight size={15} />
              )}
            </button>

            {isExpanded && (
              <div className="rfn:p-3 rfn:space-y-3">
                {group.properties.map((property) => {
                  const value = currentStyles[property.key];

                  const hasOverride = Object.prototype.hasOwnProperty.call(
                    customStyles ?? {},
                    property.key,
                  );

                  return (
                    <div
                      key={`${activeTarget}:${property.key}`}
                      className="rfn:flex rfn:flex-col rfn:gap-1.5"
                    >
                      <div className="rfn:flex rfn:items-center rfn:justify-between">
                        <span className="rfn:text-xs rfn:text-editor-text">
                          {property.label}
                        </span>

                        {hasOverride && (
                          <button
                            type="button"
                            disabled={isLocked}
                            title="Reset property"
                            aria-label={`Reset ${property.label}`}
                            onClick={() =>
                              handleStyleChange(property.key, undefined)
                            }
                            className="
                              rfn:flex
                              rfn:items-center
                              rfn:justify-center
                              rfn:border-0
                              rfn:bg-transparent
                              rfn:text-editor-muted
                              rfn:cursor-pointer
                              rfn:disabled:opacity-40
                            "
                          >
                            <RotateCcw size={12} />
                          </button>
                        )}
                      </div>

                      {property.type === "color" ? (
                        <StyleColorInput
                          value={value}
                          disabled={isLocked}
                          onChange={(nextValue) =>
                            handleStyleChange(property.key, nextValue)
                          }
                        />
                      ) : property.type === "select" ? (
                        <select
                          aria-label={property.label}
                          value={String(value ?? "")}
                          disabled={isLocked}
                          onChange={(event) => {
                            const option = property.options?.find(
                              (item) =>
                                String(item.value) === event.target.value,
                            );

                            handleStyleChange(property.key, option?.value);
                          }}
                          className="
                            rfn:w-full
                            rfn:p-2.5
                            rfn:border
                            rfn:border-solid
                            rfn:border-editor-border
                            rfn:rounded-editor
                            rfn:bg-editor-surface
                            rfn:text-editor-text
                            rfn:text-xs
                          "
                        >
                          <option value="">Default</option>

                          {property.options?.map((option) => (
                            <option
                              key={String(option.value)}
                              value={String(option.value)}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <StyleValueInput
                          value={value}
                          placeholder={property.placeholder}
                          numeric={property.type === "number"}
                          disabled={isLocked}
                          onChange={(nextValue) =>
                            handleStyleChange(property.key, nextValue)
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const StyleProperties = () => {
  const { selectedNode } = useBuilder();

  if (!selectedNode) {
    return (
      <div
        className="
          rfn:flex
          rfn:flex-col
          rfn:items-center
          rfn:gap-2
          rfn:p-6
          rfn:text-center
          rfn:text-editor-muted
        "
      >
        <Paintbrush size={24} />

        <span className="rfn:text-xs">
          Select a component to customize its appearance.
        </span>
      </div>
    );
  }

  return <StyleEditor key={selectedNode.id} node={selectedNode} />;
};
