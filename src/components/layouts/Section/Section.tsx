import type { CSSProperties } from "react";

import type {
  NodeComponentProps,
} from "../../../core/registry/registry.types";

export const Section = ({
  node,
  styles,
  children,
}: NodeComponentProps) => {
  const title = String(
    node.props.title ?? ""
  );

  const description = String(
    node.props.description ?? ""
  );

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        width: "100%",
        boxSizing: "border-box",
        ...styles.root,
      } as CSSProperties}
    >
      {node.props.showTitle !== false &&
        title && (
          <h2
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 600,
              ...styles.slots?.title,
            } as CSSProperties}
          >
            {title}
          </h2>
        )}

      {description && (
        <p
          style={{
            margin: 0,
            fontSize: 14,
            color: "#6b7280",
            ...styles.slots?.description,
          } as CSSProperties}
        >
          {description}
        </p>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          ...styles.slots?.content,
        } as CSSProperties}
      >
        {children}
      </div>
    </section>
  );
};