"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../core/registry";
import { FieldFrame } from "./FieldFrame";
import { fieldInputStyle } from "./fieldInputStyle";
import { readFieldOptions, optionKey } from "./fieldOptions";
import type { OptionValue } from "./fieldOptions";

export const SelectionField = ({ node, mode, styles, value, error, required, disabled, onChange, onEvent }: NodeComponentProps) => {
  const [focused, setFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (menuOpen) searchRef.current?.focus(); }, [menuOpen]);
  const options = readFieldOptions(node.props.options);
  const isBuilder = mode === "builder";
  const readOnly = isBuilder || node.props.readOnly === true;
  const selected = Array.isArray(value) ? value.filter((item): item is OptionValue =>
    typeof item === "string" || typeof item === "number" || typeof item === "boolean") : [];
  const emit = (next: OptionValue | OptionValue[] | null) => {
    if (readOnly || disabled) return;
    onChange?.(next);
    onEvent?.("change");
  };
  const label = String(node.props.label ?? node.name ?? "");
  return <FieldFrame node={node} styles={styles} error={error} required={required}>
    {(id, describedBy) => {
      if (node.type === "multiSelect" || node.type === "select") {
        const multiple = node.type === "multiSelect";
        const chosen = options.filter((option) => selected.some((item) => optionKey(item) === optionKey(option.value)));
        const single = options.find((option) => value !== null && value !== undefined && !Array.isArray(value) &&
          optionKey(option.value) === optionKey(value as OptionValue));
        const filtered = options.filter((option) => option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
        const close = () => { setMenuOpen(false); setQuery(""); };
        return <div style={{ position: "relative", minWidth: 0, zIndex: menuOpen ? 20 : undefined }}
          onFocus={(event) => { if (!event.currentTarget.contains(event.relatedTarget) && !isBuilder) onEvent?.("focus"); }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { close(); if (!isBuilder) onEvent?.("blur"); } }}
          onKeyDown={(event) => { if (event.key === "Escape" && menuOpen) { event.stopPropagation(); close();
            triggerRef.current?.focus(); } }}>
          <button ref={triggerRef} id={id} type="button" disabled={disabled} aria-expanded={menuOpen}
            aria-controls={`${id}-options`} aria-describedby={describedBy} aria-invalid={Boolean(error)}
            aria-label={node.props.showLabel === false ? label : undefined}
            onClick={() => { setMenuOpen((open) => !open); setQuery(""); }}
            style={{ ...fieldInputStyle(styles, error), minHeight: 44, display: "flex", alignItems: "center",
              justifyContent: "space-between", gap: 8, textAlign: "left", cursor: "pointer" }}>
            <span style={{ display: "flex", flexWrap: "wrap", gap: 5, minWidth: 0 }}>
              {multiple && chosen.length ? chosen.map((option) => <span key={option.id} style={{ padding: "3px 8px", borderRadius: 5,
                background: "#e6f6f4", color: "#075f57", fontSize: 12 }}>{option.label}</span>) :
                <span style={{ color: single ? "#111827" : "#6b7280" }}>{single?.label ?? String(node.props.placeholder ??
                  (multiple ? "Choose options" : "Select an option"))}</span>}
            </span><span aria-hidden="true" style={{ color: "#64748b", flexShrink: 0 }}>{menuOpen ? "▴" : "▾"}</span>
          </button>
          {menuOpen && <div id={`${id}-options`} role="group" aria-label={`${label} options`}
            style={{ position: "absolute", top: "100%", left: 0, width: "100%", boxSizing: "border-box",
              marginTop: 6, padding: 6, border: "1px solid #d1d5db", borderRadius: 8,
              background: "#fff", maxHeight: 200, overflowY: "auto", boxShadow: "0 10px 24px #0f172a24",
              zIndex: 21 }}>
            <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              aria-label={`Search ${label} options`} placeholder="Search options..."
              style={{ ...fieldInputStyle(styles, error), marginBottom: 6 }} />
            {!multiple && single && !readOnly && <button type="button" disabled={disabled}
              onClick={() => { emit(null); close(); }}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "7px 8px",
                border: 0, borderRadius: 5, background: "transparent", color: "#64748b", cursor: "pointer" }}>
              Clear selection
            </button>}
            {filtered.length ? filtered.map((option) => {
              const checked = selected.some((item) => optionKey(item) === optionKey(option.value));
              const itemStyle: CSSProperties = { display: "flex", alignItems: "center", gap: 9,
                padding: "7px 8px", borderRadius: 5, cursor: option.disabled ? "not-allowed" : "pointer",
                background: checked || single?.id === option.id ? "#f0fdfa" : "transparent", width: "100%", border: 0,
                textAlign: "left" };
              return multiple ? <button key={option.id} type="button" aria-pressed={checked}
                disabled={disabled || readOnly || option.disabled}
                onClick={() => emit(checked ? selected.filter((item) => optionKey(item) !== optionKey(option.value)) :
                  [...selected, option.value])} style={itemStyle}>
                <span aria-hidden="true" style={{ width: 16, height: 16, flexShrink: 0, borderRadius: 3,
                  border: `1px solid ${checked ? "#0d9488" : "#94a3b8"}`, background: checked ? "#0d9488" : "#fff",
                  color: "#fff", display: "inline-grid", placeItems: "center", fontSize: 12, lineHeight: 1 }}>
                  {checked ? "✓" : ""}
                </span>
                <span>{option.label}</span>
              </button> : <button key={option.id} type="button" disabled={disabled || readOnly || option.disabled}
                onClick={() => { emit(option.value); close(); }} style={itemStyle}>{option.label}</button>;
            }) : <span style={{ display: "block", padding: 8, color: "#6b7280" }}>
              {query ? "No matching options" : "No options available"}</span>}
          </div>}
        </div>;
      }
      if (node.type === "switch" || node.type === "checkbox") {
        const checked = value === true;
        if (node.type === "switch") return <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input id={id} type="checkbox" role="switch" name={node.category === "field" ? node.fieldName : undefined}
            aria-label={node.props.showLabel === false ? label : undefined} aria-describedby={describedBy}
            disabled={disabled || readOnly} checked={checked} onChange={(event) => emit(event.target.checked)}
            onFocus={() => { setFocused(true); if (!isBuilder) onEvent?.("focus"); }}
            onBlur={() => { setFocused(false); if (!isBuilder) onEvent?.("blur"); }}
            style={{ position: "absolute", opacity: 0, width: 1, height: 1 }} />
          <span aria-hidden="true" style={{ width: 38, height: 22, borderRadius: 11, padding: 2,
            display: "inline-flex", alignItems: "center",
            outline: focused ? `2px solid ${styles.slots?.track?.backgroundColor ?? "#0d9488"}` : undefined, outlineOffset: 2,
            ...styles.slots?.track,
            backgroundColor: checked ? styles.slots?.track?.backgroundColor ?? "#0d9488" : "#9ca3af" } as CSSProperties}>
            <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#fff",
              transform: checked ? "translateX(16px)" : "none", ...styles.slots?.thumb } as CSSProperties} />
          </span>
          {node.props.showStateLabel !== false && <span style={styles.slots?.stateLabel as CSSProperties}>{checked ? String(node.props.onLabel ?? "On") : String(node.props.offLabel ?? "Off")}</span>}
        </label>;
        return <label style={{ display: "flex", alignItems: "center", gap: 8, ...styles.slots?.option } as CSSProperties}>
          <input id={id} type="checkbox" role={node.type === "switch" ? "switch" : undefined}
            name={node.category === "field" ? node.fieldName : undefined}
            aria-label={node.props.showLabel === false ? label : undefined} aria-describedby={describedBy}
            onFocus={() => { if (!isBuilder) onEvent?.("focus"); }}
            onBlur={() => { if (!isBuilder) onEvent?.("blur"); }}
            disabled={disabled || readOnly} checked={checked} onChange={(event) => emit(event.target.checked)}
            style={{ ...styles.slots?.control, ...styles.slots?.optionControl } as CSSProperties} />
          <span style={styles.slots?.optionLabel as CSSProperties}>{node.type === "switch" ?
            checked ? String(node.props.onLabel ?? "On") : String(node.props.offLabel ?? "Off") :
            String(node.props.checkboxLabel ?? label)}</span>
        </label>;
      }
      const isRadio = node.type === "radio";
      const orientation = node.props.orientation === "horizontal" ? "row" : "column";
      const columns = typeof node.props.columns === "number" ? Math.max(1, Math.floor(node.props.columns)) : 1;
      return <div role={isRadio ? "radiogroup" : "group"} aria-label={label} aria-describedby={describedBy}
        style={columns > 1 ? { display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 8 } :
          { display: "flex", flexDirection: orientation, flexWrap: orientation === "row" ? "wrap" : "nowrap", gap: 12 }}>
        {options.map((option) => {
          const checked = isRadio ? value !== null && value !== undefined && optionKey(value as OptionValue) === optionKey(option.value) :
            selected.some((item) => optionKey(item) === optionKey(option.value));
          return <label key={option.id} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, ...styles.slots?.option } as CSSProperties}>
            <input type={isRadio ? "radio" : "checkbox"} name={isRadio ? id : undefined} value={optionKey(option.value)}
              onFocus={() => { if (!isBuilder) onEvent?.("focus"); }}
              onBlur={() => { if (!isBuilder) onEvent?.("blur"); }}
              checked={checked} disabled={disabled || readOnly || option.disabled}
              onChange={(event) => {
                if (isRadio) emit(option.value);
                else emit(event.target.checked ? [...selected, option.value] : selected.filter((item) => optionKey(item) !== optionKey(option.value)));
              }} style={styles.slots?.optionControl as CSSProperties} />
            <span style={styles.slots?.optionLabel as CSSProperties}>{option.label}</span>
          </label>;
        })}
      </div>;
    }}
  </FieldFrame>;
};
