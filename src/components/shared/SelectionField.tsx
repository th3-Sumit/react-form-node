"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../core/registry";
import { FieldFrame } from "./FieldFrame";
import { fieldInputStyle } from "./fieldInputStyle";
import { readFieldOptions, optionKey } from "./fieldOptions";
import type { OptionValue } from "./fieldOptions";

export const SelectionField = ({ node, mode, styles, value, error, required, disabled, onChange, onEvent }: NodeComponentProps) => {
  const [focused, setFocused] = useState(false);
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
      if (node.type === "select" || node.type === "multiSelect") {
        const multiple = node.type === "multiSelect";
        const current = multiple ? selected.map((item) => optionKey(item)) :
          value === null || value === undefined ? "" : optionKey(value as OptionValue);
        return <select id={id} name={node.category === "field" ? node.fieldName : undefined}
          aria-label={node.props.showLabel === false ? label : undefined} aria-describedby={describedBy}
          aria-invalid={Boolean(error)} disabled={disabled || readOnly} required={required}
          onFocus={() => { if (!isBuilder) onEvent?.("focus"); }}
          onBlur={() => { if (!isBuilder) onEvent?.("blur"); }}
          multiple={multiple} size={multiple ? Math.max(3, Math.min(options.length, 6)) : undefined}
          value={current} onChange={(event) => {
            if (multiple) {
              emit(Array.from(event.currentTarget.selectedOptions).flatMap((item) => {
                const found = options.find((option) => optionKey(option.value) === item.value);
                return found ? [found.value] : [];
              }));
            } else {
              emit(options.find((option) => optionKey(option.value) === event.currentTarget.value)?.value ?? null);
            }
          }} style={fieldInputStyle(styles, error)}>
          {!multiple && <option value="">{String(node.props.placeholder ?? "Select an option")}</option>}
          {options.map((option) => <option key={option.id} value={optionKey(option.value)} disabled={option.disabled}>{option.label}</option>)}
        </select>;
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
          { display: "flex", flexDirection: orientation, gap: 8 }}>
        {options.map((option) => {
          const checked = isRadio ? value !== null && value !== undefined && optionKey(value as OptionValue) === optionKey(option.value) :
            selected.some((item) => optionKey(item) === optionKey(option.value));
          return <label key={option.id} style={{ display: "flex", alignItems: "center", gap: 8, ...styles.slots?.option } as CSSProperties}>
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
