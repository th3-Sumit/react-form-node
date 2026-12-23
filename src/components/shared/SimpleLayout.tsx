"use client";

import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../core/registry";

export const SimpleLayout = ({ node, styles, children, mode }: NodeComponentProps) => {
  if (node.type === "divider") {
    const vertical = node.props.orientation === "vertical";
    return <hr role="separator" aria-orientation={node.props.orientation === "vertical" ? "vertical" : "horizontal"}
      style={{ border: 0, ...(vertical ? { borderLeft: "1px solid #d1d5db", height: 48, width: 0 } :
        { borderTop: "1px solid #d1d5db", width: "100%", height: 0 }),
        margin: "12px 0", ...styles.root } as CSSProperties} />;
  }
  if (node.type === "spacer") {
    return <div aria-hidden="true" style={{ height: 24, width: "100%", ...styles.root,
      ...(mode === "builder" ? { outline: "1px dashed #d1d5db" } : {}) } as CSSProperties} />;
  }
  const isRow = node.props.direction === "row";
  const alignment = node.props.alignment === "center" ? "center" : node.props.alignment === "right" ? "flex-end" : "flex-start";
  return <div style={{ display: "flex", flexDirection: isRow ? "row" : "column",
    ...(node.type === "buttonGroup" ? { justifyContent: alignment, alignItems: isRow ? undefined : alignment } : {}),
    flexWrap: node.props.wrap === true ? "wrap" : "nowrap", gap: 12, width: "100%",
    minHeight: 32, ...styles.root, ...styles.slots?.content } as CSSProperties}>{children}</div>;
};
