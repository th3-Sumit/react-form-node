"use client";

import type {
  AnyFormNode,
} from "../../types";

import type {
  PropertyDefinition,
} from "../../core/registry";

import { useBuilder } from "../hooks/useBuilder";

import {
  Input,
  Checkbox,
} from "../ui";

import { PropertyControl } from "./PropertyControl";

interface GeneralPropertiesProps {
  node: AnyFormNode;
}

export const GeneralProperties = ({
  node,
}: GeneralPropertiesProps) => {
  const {
    registry,
    updateComponent,
  } = useBuilder();

  const definition = registry.get(node.type);

  const properties =
    definition?.properties ?? [];

  const groups = properties.reduce<
    Record<string, PropertyDefinition[]>
  >((result, property) => {
    const group = property.group ?? "General";

    (result[group] ??= []).push(property);

    return result;
  }, Object.create(null));

  const isLocked = Boolean(node.locked);

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-5">
      {/* Common node properties */}

      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs rfn:font-semibold">
          Component
        </h4>

        <label className="rfn:flex rfn:flex-col rfn:gap-1.5">
          <span className="rfn:text-xs">
            Component name
          </span>

          <Input
            disabled={isLocked}
            value={node.name ?? ""}
            onChange={(event) =>
              updateComponent(node.id, {
                name: event.target.value,
              })
            }
          />
        </label>

        {node.category === "field" && (
          <label className="rfn:flex rfn:flex-col rfn:gap-1.5">
            <span className="rfn:text-xs">
              Field name
            </span>

            <Input
              key={node.fieldName}
              disabled={isLocked}
              defaultValue={node.fieldName}
              onBlur={(event) => {
                const fieldName =
                  event.target.value.trim();

                if (
                  fieldName &&
                  fieldName !== node.fieldName
                ) {
                  updateComponent(node.id, {
                    fieldName,
                  });
                }
              }}
            />
          </label>
        )}

        <Checkbox
          label="Hidden"
          checked={Boolean(node.hidden)}
          disabled={isLocked}
          onChange={(hidden) =>
            updateComponent(node.id, { hidden })
          }
        />

        <Checkbox
          label="Disabled"
          checked={Boolean(node.disabled)}
          disabled={isLocked}
          onChange={(disabled) =>
            updateComponent(node.id, { disabled })
          }
        />

        <Checkbox
          label="Lock component"
          checked={isLocked}
          onChange={(locked) =>
            updateComponent(node.id, { locked })
          }
        />
      </section>

      {/* Registry-driven properties */}

      {Object.entries(groups).map(
        ([group, groupProperties]) => (
          <section
            key={group}
            className="
              rfn:flex
              rfn:flex-col
              rfn:gap-3
              rfn:pt-4
              rfn:border-t
              rfn:border-solid
              rfn:border-editor-border
            "
          >
            <h4 className="rfn:m-0 rfn:text-xs rfn:font-semibold">
              {group}
            </h4>

            {groupProperties.map((property) => (
              <PropertyControl
                key={property.key}
                property={property}
                disabled={isLocked}
                value={
                  node.props[property.key] ??
                  definition?.defaultProps[property.key]
                }
                onChange={(value) =>
                  updateComponent(node.id, {
                    props: {
                      [property.key]: value,
                    },
                  })
                }
              />
            ))}
          </section>
        )
      )}
    </div>
  );
};