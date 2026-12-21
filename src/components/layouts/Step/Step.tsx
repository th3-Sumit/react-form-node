import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../../core/registry";

export const Step = ({ node, styles, children }: NodeComponentProps) => <section
  tabIndex={-1}
  data-rfn-step={node.id}
  aria-label={String(node.props.title ?? node.name ?? "Step")}
  style={{ display: "grid", gap: 16, minWidth: 0, ...styles.root } as CSSProperties}>
  {node.props.showTitle !== false && <h2 style={{ margin: 0, fontSize: 22, ...styles.slots?.title } as CSSProperties}>
    {String(node.props.title ?? node.name ?? "Step")}
  </h2>}
  {node.props.description && <p style={{ margin: 0, color: "#64748b", ...styles.slots?.description } as CSSProperties}>
    {String(node.props.description)}
  </p>}
  <div style={{ display: "grid", gap: 16, ...styles.slots?.content } as CSSProperties}>{children}</div>
</section>;
