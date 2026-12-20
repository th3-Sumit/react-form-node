"use client";

import { useId } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { NodeComponentProps } from "../../core/registry";

interface FieldFrameProps extends Pick<NodeComponentProps, "node" | "styles" | "error" | "required"> {
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

export const FieldFrame = ({ node, styles, error, required, children }: FieldFrameProps) => {
  const id = useId();
  const label = String(node.props.label ?? node.name ?? "");
  const helpText = String(node.props.helpText ?? "");
  const showLabel = node.props.showLabel !== false;
  const describedBy = [helpText && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, ...styles.root } as CSSProperties}>
      {showLabel && (
        <label htmlFor={id} style={{ fontSize: 14, fontWeight: 500, ...styles.slots?.label } as CSSProperties}>
          {label}{required && <span aria-hidden="true" style={{ color: "#dc2626", marginLeft: 4 }}>*</span>}
        </label>
      )}
      {children(id, describedBy)}
      {helpText && <span id={`${id}-help`} style={{ fontSize: 12, color: "#6b7280", ...styles.slots?.helpText } as CSSProperties}>{helpText}</span>}
      {error && <span id={`${id}-error`} role="alert" style={{ fontSize: 12, color: "#dc2626", ...styles.slots?.error } as CSSProperties}>{error}</span>}
    </div>
  );
};

