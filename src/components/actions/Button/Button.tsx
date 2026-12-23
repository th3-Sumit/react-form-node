"use client";

import type { CSSProperties } from "react";

import type {
  NodeComponentProps,
} from "../../../core/registry/registry.types";
import { curatedIcons } from "../../shared/contentUtils";

export const Button = ({
  node,
  mode,
  styles,
  disabled,
  actionPending,
  onEvent,
}: NodeComponentProps) => {
  const Icon = curatedIcons[String(node.props.icon ?? "star")];
  const showIcon = node.props.showIcon === true && Icon;
  const alignment = node.props.alignment === "center" || node.props.alignment === "right" ? node.props.alignment : "left";
  return (
    <button
      type="button"
      disabled={disabled || actionPending}
      aria-busy={actionPending || undefined}
      onClick={() => {
        if (mode === "renderer") {
          onEvent?.("click");
        }
      }}
      style={{
        display: "flex",
        width: "max-content",
        maxWidth: "100%",
        marginInlineStart: alignment === "left" ? 0 : "auto",
        marginInlineEnd: alignment === "center" ? "auto" : 0,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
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
      {showIcon && node.props.iconPosition !== "right" && <Icon size={16} style={styles.slots?.icon as CSSProperties} />}
      <span style={styles.slots?.label as CSSProperties}>{actionPending ? String(node.props.loadingLabel ?? "Working…") : String(node.props.label ?? "Button")}</span>
      {showIcon && node.props.iconPosition === "right" && <Icon size={16} style={styles.slots?.icon as CSSProperties} />}
    </button>
  );
};
