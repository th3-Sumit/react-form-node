"use client";
import { useState } from "react";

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
import { isLabelDerivedKey, uniqueFieldKey } from "../utils/fieldKeys";
import { flattenNodes } from "../../core/engine";
import { getStepInfo, stepKeyFromTitle } from "../../core/steps";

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
    state,
  } = useBuilder();

  const definition = registry.get(node.type);
  const [keyError, setKeyError] = useState("");
  const [stepKeyError, setStepKeyError] = useState("");
  const stepInfo = node.type === "step" ? getStepInfo(state.schema).find((step) => step.id === node.id) : undefined;

  const properties =
    (definition?.properties ?? []).filter((property) => node.category !== "field" || property.key !== "label");

  const groups = properties.reduce<
    Record<string, PropertyDefinition[]>
  >((result, property) => {
    const group = property.group ?? "General";

    (result[group] ??= []).push(property);

    return result;
  }, Object.create(null));

  const isLocked = Boolean(node.locked);
  const updateLabel = (label: string) => {
    if (node.category !== "field") return;
    const props = { label };
    const previousLabel = String(node.props.label ?? definition?.defaultProps.label ?? node.name ?? "");
    if (label.trim() && isLabelDerivedKey(node.fieldName, previousLabel)) {
      updateComponent(node.id, { props, fieldName: uniqueFieldKey(state.schema, label, node.id) });
    } else updateComponent(node.id, { props });
  };

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-5">
      {/* Common node properties */}

      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        {stepInfo && <label className="rfn:flex rfn:flex-col rfn:gap-1.5">
          <span className="rfn:text-xs">Step key</span>
          <Input key={stepInfo.key} disabled={isLocked} defaultValue={stepInfo.key} aria-invalid={Boolean(stepKeyError)}
            onBlur={(event) => {
              const raw = event.currentTarget.value.trim();
              if (!raw) {
                setStepKeyError("");
                updateComponent(node.id, { props: { stepKey: null } });
                return;
              }
              const key = stepKeyFromTitle(raw);
              if (getStepInfo(state.schema).some((step) => step.id !== node.id && step.key === key)) {
                setStepKeyError(`“${key}” is already used by another step.`);
                event.currentTarget.value = stepInfo.key;
                return;
              }
              setStepKeyError("");
              if (key !== stepInfo.key) updateComponent(node.id, { props: { stepKey: key } });
              event.currentTarget.value = key;
            }} />
          <span className="rfn:text-xs rfn:text-editor-muted">Defaults to the title. Clear this to follow title changes.</span>
          {stepKeyError && <span role="alert" className="rfn:text-xs rfn:text-red-600">{stepKeyError}</span>}
        </label>}
        {node.category === "field" && <label className="rfn:flex rfn:flex-col rfn:gap-1.5">
          <span className="rfn:text-xs">Field label</span>
          <Input disabled={isLocked} value={String(node.props.label ?? "")}
            onChange={(event) => updateLabel(event.target.value)} />
        </label>}

        {node.category === "field" && (
          <label className="rfn:flex rfn:flex-col rfn:gap-1.5">
            <span className="rfn:text-xs">
              Field key
            </span>

            <Input
              key={node.fieldName}
              disabled={isLocked}
              defaultValue={node.fieldName}
              aria-invalid={Boolean(keyError)}
              onBlur={(event) => {
                const fieldName =
                  event.target.value.trim();
                if (!fieldName) { setKeyError("Enter a field key."); event.target.value = node.fieldName; return; }
                if (fieldName === node.fieldName) { setKeyError(""); return; }
                const taken = flattenNodes(state.schema).some(({ node: candidate }) => candidate.id !== node.id &&
                  (candidate.category === "field" && candidate.fieldName === fieldName ||
                    candidate.type === "repeater" && candidate.props.fieldName === fieldName));
                if (taken) { setKeyError(`“${fieldName}” is already used. Choose a different field key.`);
                  event.target.value = node.fieldName; return; }
                setKeyError("");
                updateComponent(node.id, { fieldName });
              }}
            />
            {keyError && <span role="alert" className="rfn:text-xs rfn:text-red-600">{keyError}</span>}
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
