"use client";

import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../core/registry";
import { FieldFrame } from "./FieldFrame";
import { fieldInputStyle } from "./fieldInputStyle";
import { formatDateValue } from "./formatDateValue";

export const ComplexField = ({ node, mode, styles, value, error, required, disabled, onChange, onEvent }: NodeComponentProps) => {
  const readOnly = mode === "builder" || node.props.readOnly === true;
  const emit = (next: string | number | null | { start: string; end: string }) => {
    if (readOnly || disabled) return;
    onChange?.(next); onEvent?.("change");
  };
  return <FieldFrame node={node} styles={styles} error={error} required={required}>
    {(id, describedBy) => node.type === "dateRange" ? (() => {
      const range = value && typeof value === "object" && !Array.isArray(value) ? value : {};
      const start = typeof range.start === "string" ? range.start : "";
      const end = typeof range.end === "string" ? range.end : "";
      return <div aria-describedby={describedBy} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", flexDirection: node.props.orientation === "vertical" ? "column" : "row", flexWrap: "wrap", gap: 8 }}>
        <label style={{ flex: 1 }}> {String(node.props.startLabel ?? "Start")}
          <input type="date" value={start} disabled={disabled} readOnly={readOnly}
            onFocus={() => { if (mode !== "builder") onEvent?.("focus"); }}
            onBlur={() => { if (mode !== "builder") onEvent?.("blur"); }}
            min={typeof node.props.minDate === "string" ? node.props.minDate : undefined}
            max={typeof node.props.maxDate === "string" ? node.props.maxDate : undefined}
            onChange={(event) => emit({ start: event.target.value, end })}
            style={{ ...fieldInputStyle(styles, error), ...styles.slots?.startInput } as CSSProperties} /></label>
        <span aria-hidden="true" style={styles.slots?.separator as CSSProperties}>–</span>
        <label style={{ flex: 1 }}>{String(node.props.endLabel ?? "End")}
          <input type="date" value={end} disabled={disabled} readOnly={readOnly}
            onFocus={() => { if (mode !== "builder") onEvent?.("focus"); }}
            onBlur={() => { if (mode !== "builder") onEvent?.("blur"); }}
            min={typeof node.props.minDate === "string" ? node.props.minDate : undefined}
            max={typeof node.props.maxDate === "string" ? node.props.maxDate : undefined}
            onChange={(event) => emit({ start, end: event.target.value })}
            style={{ ...fieldInputStyle(styles, error), ...styles.slots?.endInput } as CSSProperties} /></label>
        </div>
        {node.props.displayFormat && (start || end) && <output style={{ fontSize: 12, color: "#64748b" }}>
          Selected: {[start, end].filter(Boolean).map((part) => formatDateValue(part, node.props.displayFormat)).join(" – ")}
        </output>}
      </div>;
    })() : (() => {
      const max = Math.max(1, Math.min(10, Number(node.props.maxRating ?? 5)));
      const current = typeof value === "number" ? value : 0;
      return <div role="radiogroup" aria-label={String(node.props.label ?? "Rating")} aria-describedby={describedBy}
        style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {Array.from({ length: max }, (_, index) => {
          const rating = index + 1;
          return <button key={rating} id={rating === 1 ? id : undefined} type="button" role="radio"
            aria-label={`${rating} of ${max}`} aria-checked={current === rating}
            disabled={disabled || readOnly} onClick={() => emit(current === rating && node.props.allowClear === true ? null : rating)}
            onFocus={() => { if (mode !== "builder") onEvent?.("focus"); }}
            onBlur={() => { if (mode !== "builder") onEvent?.("blur"); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); emit(Math.min(max, rating + 1)); }
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); emit(Math.max(1, rating - 1)); }
            }}
            style={{ border: 0, background: "transparent", fontSize: 24, cursor: "pointer",
              color: rating <= current ? "#eab308" : "#9ca3af", ...styles.slots?.icon,
              ...(rating <= current ? styles.slots?.activeIcon : styles.slots?.inactiveIcon) } as CSSProperties}>★</button>;
        })}
        {node.props.showValue === true && <span style={styles.slots?.value as CSSProperties}>{current || "–"}</span>}
      </div>;
    })()}
  </FieldFrame>;
};
