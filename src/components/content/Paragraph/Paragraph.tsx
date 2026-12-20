import type { CSSProperties } from "react";

import type { NodeComponentProps } from "../../../core/registry/registry.types";

export const Paragraph = ({ node, styles }: NodeComponentProps) => (
  <p style={{ margin: 0, ...styles.root } as CSSProperties}>
    {String(node.props.text ?? "")}
  </p>
);
