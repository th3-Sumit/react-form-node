"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { Eye, EyeOff, Search } from "lucide-react";
import type { NodeComponentProps } from "../../core/registry";
import { FieldFrame } from "./FieldFrame";
import { fieldInputStyle } from "./fieldInputStyle";
import { formatDateValue } from "./formatDateValue";

const inputTypes: Record<string, string> = {
  number: "number", password: "password", phone: "tel", url: "url", search: "search",
  date: "date", time: "time", datetime: "datetime-local", color: "color", otp: "text", range: "range",
};

export const BasicInputField = (props: NodeComponentProps) => {
  const { node, mode, styles, value, error, required, disabled, onChange, onEvent } = props;
  const [visible, setVisible] = useState(false);
  const [numberDraft, setNumberDraft] = useState<string | null>(null);
  const isBuilder = mode === "builder";
  const readOnly = isBuilder || node.props.readOnly === true;
  const type = node.type === "password" && visible ? "text" : inputTypes[node.type] ?? "text";
  const current = typeof value === "string" || typeof value === "number" ? String(value) : "";
  const placeholder = String(node.props.placeholder ?? "");
  const label = String(node.props.label ?? node.name ?? "");
  const common = { disabled, readOnly, required, placeholder, "aria-invalid": Boolean(error),
    "aria-label": node.props.showLabel === false ? label : undefined,
    onBlur: () => {
      if (node.type === "number" && numberDraft !== null) {
        const parsed = Number(numberDraft);
        if (numberDraft === "") emit("");
        else if (Number.isFinite(parsed)) emit(numberDraft);
        setNumberDraft(null);
      }
      if (!isBuilder) onEvent?.("blur");
    },
    onFocus: () => { if (!isBuilder) onEvent?.("focus"); },
  };
  const emit = (raw: string) => {
    if (isBuilder || readOnly) return;
    if (node.type === "number" || node.type === "range") {
      const next = raw === "" ? null : Number(raw);
      if (next !== null && !Number.isFinite(next)) return;
      onChange?.(next);
    } else if (node.type === "otp") {
      const max = typeof node.props.length === "number" ? node.props.length : 6;
      const cleaned = node.props.numericOnly === false ? raw : raw.replace(/\D/g, "");
      onChange?.(cleaned.slice(0, max));
    } else {
      onChange?.(raw);
    }
    onEvent?.("change");
  };

  if (node.type === "hidden" && !isBuilder) return null;
  if (node.type === "hidden") return <div style={{ ...styles.root, padding: 12, border: "1px dashed #d1d5db" } as CSSProperties}>Hidden data field</div>;

  return <FieldFrame node={node} styles={styles} error={error} required={required}>
    {(id, describedBy) => <>
      {node.type === "color" ? (
        <div style={{ ...fieldInputStyle(styles, error), display: "flex", alignItems: "center", gap: 12, padding: 6 }}>
          <input {...common} id={id} name={node.category === "field" ? node.fieldName : undefined}
            disabled={disabled || readOnly}
            aria-describedby={describedBy} type="color" value={/^#[0-9a-fA-F]{6}$/.test(current) ? current : "#000000"}
            onChange={(event) => emit(event.target.value)}
            style={{ width: 48, height: 36, padding: 2, border: "1px solid #d1d5db", borderRadius: 6,
              background: "transparent", cursor: disabled ? "not-allowed" : "pointer", flexShrink: 0 }} />
          <span style={{ fontSize: 14, color: "#334155" }}>{node.props.showHexValue !== false ? current || "#000000" : "Choose a color"}</span>
        </div>
      ) : node.type === "textarea" ? (
        <textarea {...common} id={id} name={node.category === "field" ? node.fieldName : undefined}
          aria-describedby={describedBy} value={current} rows={typeof node.props.rows === "number" ? node.props.rows : 4}
          maxLength={typeof node.props.maxLength === "number" ? node.props.maxLength : undefined}
          onChange={(event) => emit(event.target.value)}
          style={{ ...fieldInputStyle(styles, error), resize: String(node.props.resize ?? "vertical") as CSSProperties["resize"] }} />
      ) : (
        <div style={{ position: "relative" }}>
          <input {...common} id={id} name={node.category === "field" ? node.fieldName : undefined}
            aria-describedby={describedBy} type={type} value={node.type === "number" && numberDraft !== null ? numberDraft : current}
            inputMode={node.type === "otp" ? "numeric" : undefined}
            autoComplete={typeof node.props.autoComplete === "string" ? node.props.autoComplete : undefined}
            min={typeof node.props.min === "number" ? node.props.min : typeof node.props.minDate === "string" ? node.props.minDate : typeof node.props.minTime === "string" ? node.props.minTime : undefined}
            max={typeof node.props.max === "number" ? node.props.max : typeof node.props.maxDate === "string" ? node.props.maxDate : typeof node.props.maxTime === "string" ? node.props.maxTime : undefined}
            step={typeof node.props.step === "number" ? node.props.step : undefined}
            maxLength={typeof node.props.maxLength === "number" ? node.props.maxLength : node.type === "otp" ? Number(node.props.length ?? 6) : undefined}
            onChange={(event) => {
              const raw = event.target.value;
              if (node.type === "number" && raw !== "" && (!Number.isFinite(Number(raw)) || /[.eE+-]$/.test(raw))) {
                setNumberDraft(raw);
                return;
              }
              setNumberDraft(null);
              emit(raw);
            }} style={{ ...fieldInputStyle(styles, error),
              ...(node.type === "password" && node.props.showVisibilityToggle !== false ? { paddingRight: 48 } : {}),
              ...(node.type === "otp" ? { letterSpacing: 6, textAlign: "center" } : {}) }} />
          {node.type === "password" && node.props.showVisibilityToggle !== false && <button type="button" disabled={disabled || isBuilder}
            onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"}
            style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)",
              width: 34, height: 34, display: "grid", placeItems: "center", padding: 0, border: 0,
              borderRadius: 6, background: "transparent", color: "#64748b", cursor: "pointer",
              ...styles.slots?.toggleButton } as CSSProperties}>
            {visible ? <EyeOff size={16} style={styles.slots?.icon as CSSProperties} /> : <Eye size={16} style={styles.slots?.icon as CSSProperties} />}
          </button>}
          {node.type === "search" && node.props.showSearchIcon !== false && <Search size={16}
            aria-hidden="true" style={{ position: "absolute", right: current ? 34 : 12, top: 12, ...styles.slots?.icon } as CSSProperties} />}
          {node.type === "search" && node.props.showClearButton !== false && current && !readOnly && <button type="button"
            onClick={() => emit("")} aria-label="Clear search" style={{ position: "absolute", right: 8, top: 8 }}>×</button>}
        </div>
      )}
      {node.type === "textarea" && node.props.showCharacterCount === true && <span style={styles.slots?.counter as CSSProperties}>{current.length}</span>}
      {(node.type === "date" || node.type === "datetime") && current && node.props.displayFormat &&
        <output htmlFor={id} style={{ display: "block", marginTop: 5, fontSize: 12, color: "#64748b" }}>
          Selected: {formatDateValue(current, node.props.displayFormat)}
        </output>}
      {node.type === "range" && node.props.showValue !== false && <output htmlFor={id}>{current}</output>}
    </>}
  </FieldFrame>;
};
