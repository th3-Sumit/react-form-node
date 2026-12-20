"use client";

import { useId } from "react";
import type { CSSProperties } from "react";

import type {
  NodeComponentProps,
} from "../../../core/registry/registry.types";

export const TextField = ({
  node,
  mode,
  styles,
  value,
  error,
  required,
  disabled,
  onChange,
  onEvent,
}: NodeComponentProps) => {
  const id = useId();

  const isBuilder = mode === "builder";

  const label = String(
    node.props.label ?? ""
  );

  const placeholder = String(
    node.props.placeholder ?? ""
  );

  const helpText = String(
    node.props.helpText ?? ""
  );

  const inputType =
    node.type === "email"
      ? "email"
      : "text";

  const showLabel =
    node.props.showLabel !== false;

  const describedBy = [
    helpText ? `${id}-help` : "",
    error ? `${id}-error` : "",
  ].filter(Boolean).join(" ");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        ...styles.root,
      } as CSSProperties}
    >
      {showLabel && (
        <label
          htmlFor={id}
          style={{
            fontSize: 14,
            fontWeight: 500,
            ...styles.slots?.label,
          } as CSSProperties}
        >
          {label}

          {required && (
            <span
              style={{
                color: "#dc2626",
                marginLeft: 4,
              }}
            >
              *
            </span>
          )}
        </label>
      )}

      <input
        id={id}
        name={
          node.category === "field"
            ? node.fieldName
            : undefined
        }
        type={inputType}
        value={
          typeof value === "string" ||
          typeof value === "number"
            ? value
            : ""
        }
        placeholder={placeholder}
        autoComplete={typeof node.props.autoComplete === "string" ? node.props.autoComplete : undefined}
        disabled={disabled}
        readOnly={
          isBuilder ||
          node.props.readOnly === true
        }
        required={required}
        aria-label={
          !showLabel
            ? label || placeholder || node.name || "Text field"
            : undefined
        }
        aria-invalid={Boolean(error)}
        aria-describedby={
          describedBy || undefined
        }
        maxLength={
          typeof node.props.maxLength === "number"
            ? node.props.maxLength
            : undefined
        }
        onChange={(event) => {
          if (!isBuilder) {
            onChange?.(event.target.value);
            onEvent?.("change");
          }
        }}
        onBlur={() => {
          if (!isBuilder) {
            onEvent?.("blur");
          }
        }}
        onFocus={() => {
          if (!isBuilder) {
            onEvent?.("focus");
          }
        }}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "10px 12px",
          border: `1px solid ${
            error ? "#dc2626" : "#d1d5db"
          }`,
          borderRadius: 6,
          fontSize: 14,
          backgroundColor: "#ffffff",
          color: "#111827",
          ...styles.slots?.input,
        } as CSSProperties}
      />

      {helpText && (
        <span
          id={`${id}-help`}
          style={{
            fontSize: 12,
            color: "#6b7280",
            ...styles.slots?.helpText,
          } as CSSProperties}
        >
          {helpText}
        </span>
      )}

      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          style={{
            fontSize: 12,
            color: "#dc2626",
            ...styles.slots?.error,
          } as CSSProperties}
        >
          {error}
        </span>
      )}
    </div>
  );
};
