import type { CSSProperties } from "react";

import type {
  NodeComponentProps,
} from "../../../core/registry/registry.types";

export const Grid = ({
  node,
  styles,
  children,
}: NodeComponentProps) => {
  const rawColumns = Number(
    node.props.columns ?? 2
  );

  const columns = Number.isFinite(rawColumns)
    ? Math.min(
        12,
        Math.max(1, Math.floor(rawColumns))
      )
    : 2;

  return (
    <div
      style={{
        display: "grid",

        gridTemplateColumns:
          `repeat(${columns}, minmax(0, 1fr))`,

        gap: 16,

        width: "100%",

        ...styles.root,
      } as CSSProperties}
    >
      {children}
    </div>
  );
};