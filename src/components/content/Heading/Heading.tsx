import type { CSSProperties } from "react";

import type {
  NodeComponentProps,
} from "../../../core/registry/registry.types";

export const Heading = ({
  node,
  styles,
}: NodeComponentProps) => {
  const headings = [
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
  ] as const;

  const rawLevel = Number(
    node.props.level ?? 2
  );

  const level = Number.isFinite(rawLevel)
    ? Math.min(
        6,
        Math.max(1, Math.floor(rawLevel))
      )
    : 2;

  const Tag = headings[level - 1] ?? "h2";

  const fontSizes = [
    32, 24, 20, 18, 16, 14,
  ];

  return (
    <Tag
      style={{
        margin: 0,
        fontWeight: 600,
        fontSize: fontSizes[level - 1],
        ...styles.root,
      } as CSSProperties}
    >
      {String(
        node.props.text ?? "Heading"
      )}
    </Tag>
  );
};