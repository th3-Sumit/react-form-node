"use client";

import { useId, useState } from "react";

import type { JsonValue } from "../../types";

import type {
  PropertyDefinition,
} from "../../core/registry";

import {
  Input,
  Select,
  Textarea,
  Checkbox,
} from "../ui";
import { OptionsEditor } from "./controls/OptionsEditor";
import { ArrayEditor } from "./controls/ArrayEditor";
import { IconPicker } from "./controls/IconPicker";
import { FileTypesEditor } from "./controls/FileTypesEditor";

interface PropertyControlProps {
  property: PropertyDefinition;
  value?: JsonValue;
  disabled?: boolean;
  onChange: (value: JsonValue) => void;
}

export const PropertyControl = ({
  property,
  value,
  disabled,
  onChange,
}: PropertyControlProps) => {
  const id = useId();

  const currentValue =
    value ?? property.defaultValue;

  const [jsonDraft, setJsonDraft] = useState(
    JSON.stringify(currentValue ?? null, null, 2)
  );

  const [jsonError, setJsonError] = useState("");

  const renderControl = () => {
    switch (property.type) {
      case "options":
        return <OptionsEditor value={currentValue} disabled={disabled} onChange={onChange} />;
      case "array":
        return <ArrayEditor value={currentValue} disabled={disabled} onChange={onChange} />;
      case "icon":
        return <IconPicker value={String(currentValue ?? "info")} disabled={disabled} onChange={onChange} />;
      case "fileTypes":
        return <FileTypesEditor value={String(currentValue ?? "")} disabled={disabled} onChange={onChange} />;
      case "text":
      case "image":
        return (
          <Input
            id={id}
            disabled={disabled}
            placeholder={property.placeholder}
            value={String(currentValue ?? "")}
            onChange={(event) =>
              onChange(event.target.value)
            }
          />
        );

      case "textarea":
        return (
          <Textarea
            id={id}
            disabled={disabled}
            placeholder={property.placeholder}
            value={String(currentValue ?? "")}
            onChange={(event) =>
              onChange(event.target.value)
            }
          />
        );

      case "number":
        return (
          <Input
            id={id}
            type="number"
            disabled={disabled}
            min={property.min}
            max={property.max}
            step={property.step}
            value={
              typeof currentValue === "number"
                ? currentValue
                : ""
            }
            onChange={(event) => {
              const next = event.target.value;

              if (next === "") {
                onChange(null);
                return;
              }

              const number = Number(next);

              if (Number.isFinite(number)) {
                onChange(number);
              }
            }}
          />
        );

      case "boolean":
        return (
          <Checkbox
            label={property.label}
            checked={currentValue === true}
            disabled={disabled}
            onChange={onChange}
          />
        );

      case "select": {
        const options = property.options ?? [];

        const selectedIndex = options.findIndex(
          (option) =>
            JSON.stringify(option.value) ===
            JSON.stringify(currentValue)
        );

        return (
          <Select
            id={id}
            disabled={disabled}
            value={
              selectedIndex >= 0
                ? String(selectedIndex)
                : ""
            }
            onChange={(event) => {
              if (event.target.value === "") {
                return;
              }

              const option =
                options[Number(event.target.value)];

              if (option) {
                onChange(option.value);
              }
            }}
          >
            <option value="" disabled>
              Select an option
            </option>

            {options.map((option, index) => (
              <option
                key={index}
                value={String(index)}
              >
                {option.label}
              </option>
            ))}
          </Select>
        );
      }

      case "color":
        return (
          <Input
            id={id}
            disabled={disabled}
            placeholder="#000000"
            value={String(currentValue ?? "")}
            onChange={(event) =>
              onChange(event.target.value)
            }
          />
        );

      case "slider":
        return (
          <div className="rfn:flex rfn:items-center rfn:gap-3">
            <input
              id={id}
              type="range"
              disabled={disabled}
              min={property.min ?? 0}
              max={property.max ?? 100}
              step={property.step ?? 1}
              value={
                typeof currentValue === "number"
                  ? currentValue
                  : property.min ?? 0
              }
              onChange={(event) =>
                onChange(Number(event.target.value))
              }
              className="
                rfn:w-full
                rfn:accent-editor-primary
              "
            />

            <span>
              {String(currentValue ?? property.min ?? 0)}
            </span>
          </div>
        );

      case "json":
        return (
          <>
            <Textarea
              id={id}
              disabled={disabled}
              value={jsonDraft}
              onChange={(event) => {
                setJsonDraft(event.target.value);
                setJsonError("");
              }}
              onBlur={() => {
                try {
                  const parsed = JSON.parse(jsonDraft);

                  onChange(parsed as JsonValue);

                  setJsonError("");
                } catch {
                  setJsonError("Invalid JSON value");
                }
              }}
            />

            {jsonError && (
              <span className="rfn:text-xs rfn:text-editor-danger">
                {jsonError}
              </span>
            )}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-1.5">
      {property.type !== "boolean" && (
        <label
          htmlFor={id}
          className="rfn:text-xs rfn:font-medium"
        >
          {property.label}
        </label>
      )}

      {renderControl()}

      {property.description && (
        <span className="rfn:text-xs rfn:text-editor-muted">
          {property.description}
        </span>
      )}
    </div>
  );
};
