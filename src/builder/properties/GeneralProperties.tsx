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
import { DefaultValueEditor } from "./controls/DefaultValueEditor";
import { CalculationProperties } from "./CalculationProperties";
import { DataSourceProperties } from "./DataSourceProperties";
import { readFieldOptions, optionKey } from "../../components/shared/fieldOptions";

interface GeneralPropertiesProps {
  node: AnyFormNode;
}

export const GeneralProperties = ({
  node,
}: GeneralPropertiesProps) => {
  const {
    registry,
    updateComponent,
    config,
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

        {node.category === "field" && definition && node.type !== "calculated" && <DefaultValueEditor node={node} definition={definition}
          disabled={isLocked} onChange={(defaultValue) => updateComponent(node.id, { defaultValue })} />}

        {node.category === "field" && node.type === "calculated" && config?.features?.calculations !== false &&
          <CalculationProperties node={node} />}
        {node.category === "field" && ["select", "multiSelect", "radio", "checkboxGroup"].includes(node.type) &&
          <DataSourceProperties node={node} />}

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
            "
            style={{ borderTop: "1px solid var(--rfn-editor-border)" }}
          >
            <h4 className="rfn:m-0 rfn:text-xs rfn:font-semibold">
              {group}
            </h4>

            {groupProperties.map((property) => (
              <PropertyControl
                key={property.key}
                node={node}
                property={property}
                disabled={isLocked}
                value={
                  node.props[property.key] ??
                  definition?.defaultProps[property.key]
                }
                onChange={(value) => {
                  const updates = { props: { [property.key]: value } };
                  if (property.key !== "options" || node.category !== "field") {
                    updateComponent(node.id, updates);
                    return;
                  }
                  const valid = new Set(readFieldOptions(value).map((option) => optionKey(option.value)));
                  const current = node.defaultValue;
                  const reconciled = Array.isArray(current)
                    ? current.filter((item) => item !== null && (typeof item === "string" || typeof item === "number" || typeof item === "boolean") && valid.has(optionKey(item)))
                    : current !== null && current !== undefined && (typeof current === "string" || typeof current === "number" || typeof current === "boolean") && valid.has(optionKey(current))
                      ? current : null;
                  updateComponent(node.id, { ...updates, defaultValue: reconciled });
                }}
              />
            ))}
          </section>
        )
      )}
    </div>
  );
};
