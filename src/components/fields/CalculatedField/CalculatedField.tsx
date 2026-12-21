import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../../core/registry";

export const CalculatedField = ({ node, value, error, styles }: NodeComponentProps) => {
  const precision = Math.max(0, Math.min(10, Number(node.props.precision ?? 2)));
  const display = typeof value === "number" && Number.isFinite(value) ? value.toFixed(precision) : "—";
  const text = `${String(node.props.prefix ?? "")}${display}${String(node.props.suffix ?? "")}`;
  return <div style={{ display: "grid", gap: 6, ...styles.root } as CSSProperties}>
    <label htmlFor={node.id}>{String(node.props.label ?? node.name ?? "Calculated value")}</label>
    {node.props.displayMode === "text" ? <output id={node.id}>{text}</output>
      : <input id={node.id} name={node.category === "field" ? node.fieldName : undefined} value={text} readOnly aria-invalid={Boolean(error)} />}
    {error && <span role="alert" style={{ color: "#b42318" }}>{error}</span>}
  </div>;
};
