import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../core/registry";

export const fieldInputStyle = (styles: NodeComponentProps["styles"], error?: string): CSSProperties => ({
  width: "100%", boxSizing: "border-box", padding: "10px 12px",
  border: `1px solid ${error ? "#dc2626" : "#d1d5db"}`,
  borderRadius: 6, fontSize: 14, backgroundColor: "#ffffff", color: "#111827",
  ...styles.slots?.input,
} as CSSProperties);
