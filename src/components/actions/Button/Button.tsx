"use client";

import type { CSSProperties } from "react";

import type {
  NodeComponentProps,
} from "../../../core/registry/registry.types";

export const Button = ({
  node,
  mode,
  styles,
  disabled,
  onEvent,
}: NodeComponentProps) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (mode === "renderer") {
          onEvent?.("click");
        }
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px 20px",
        border: "none",
        borderRadius: 6,
        backgroundColor: "#0d9488",
        color: "#ffffff",
        fontSize: 14,
        fontWeight: 500,
        cursor: disabled
          ? "not-allowed"
          : "pointer",
        opacity: disabled ? 0.6 : 1,
        ...styles.root,
      } as CSSProperties}
    >
      {String(
        node.props.label ?? "Button"
      )}
    </button>
  );
};