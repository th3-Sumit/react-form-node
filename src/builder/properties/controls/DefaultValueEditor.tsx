"use client";

import type { FieldNode, JsonValue } from "../../../types";
import type { ComponentDefinition } from "../../../core/registry";
import { readFieldOptions, optionKey } from "../../../components/shared/fieldOptions";
import type { OptionValue } from "../../../components/shared/fieldOptions";
import { Input, Select, Checkbox, Textarea } from "../../ui";

interface DefaultValueEditorProps {
  node: FieldNode;
  definition: ComponentDefinition;
  disabled: boolean;
  onChange: (value: JsonValue) => void;
}

export const DefaultValueEditor = ({ node, definition, disabled, onChange }: DefaultValueEditorProps) => {
  const value = node.defaultValue ?? definition.defaultValue ?? null;
  const options = readFieldOptions(node.props.options ?? definition.defaultProps.options);
  const multiple = node.type === "multiSelect" || node.type === "checkboxGroup";
  const single = node.type === "select" || node.type === "radio";
  if (single || multiple) {
    const selected = multiple && Array.isArray(value) ? value : [];
    return <label className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">Default value
      <Select disabled={disabled} multiple={multiple} size={multiple ? Math.max(3, Math.min(options.length, 6)) : undefined}
        value={multiple ? selected.map((item) => optionKey(item as OptionValue)) : value === null ? "" : optionKey(value as OptionValue)}
        onChange={(event) => {
          if (multiple) onChange(Array.from(event.currentTarget.selectedOptions).flatMap((selectedOption) => {
            const found = options.find((option) => optionKey(option.value) === selectedOption.value);
            return found ? [found.value] : [];
          }));
          else onChange(options.find((option) => optionKey(option.value) === event.currentTarget.value)?.value ?? null);
        }}>
        {!multiple && <option value="">None</option>}
        {options.map((option) => <option key={option.id} value={optionKey(option.value)} disabled={option.disabled}>{option.label}</option>)}
      </Select>
    </label>;
  }
  if (typeof value === "boolean") return <Checkbox label="Default checked" checked={value} disabled={disabled} onChange={onChange} />;
  if (typeof value === "number" || node.type === "number" || node.type === "rating") return <label className="rfn:text-xs">Default value
    <Input key={String(value)} type="number" disabled={disabled} defaultValue={typeof value === "number" ? value : ""}
      onBlur={(event) => { const raw = event.target.value; const next = raw === "" ? null : Number(raw);
        if (next === null || Number.isFinite(next)) onChange(next); }} />
  </label>;
  if (typeof value === "string" || node.type === "otp") return <label className="rfn:text-xs">Default value
    <Input key={String(value)} disabled={disabled} defaultValue={String(value ?? "")}
      onBlur={(event) => { if (event.target.value !== value) onChange(event.target.value); }} />
  </label>;
  return <label className="rfn:text-xs">Default value (JSON)
    <Textarea key={JSON.stringify(value)} disabled={disabled} defaultValue={JSON.stringify(value, null, 2)}
      onBlur={(event) => { try { onChange(JSON.parse(event.target.value) as JsonValue); } catch { /* Keep the current value. */ } }} />
  </label>;
};
