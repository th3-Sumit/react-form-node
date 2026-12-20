"use client";

import { useState } from "react";
import type { JsonValue } from "../../../types";
import { readFieldOptions, optionKey } from "../../../components/shared/fieldOptions";
import type { FieldOption, OptionValue } from "../../../components/shared/fieldOptions";
import { Button, Input, Select } from "../../ui";

interface OptionsEditorProps {
  value?: JsonValue;
  disabled?: boolean;
  onChange: (value: JsonValue) => void;
}

const updateOption = (options: FieldOption[], id: string, patch: Partial<FieldOption>) =>
  options.map((option) => option.id === id ? { ...option, ...patch } : option);

export const OptionsEditor = ({ value, disabled, onChange }: OptionsEditorProps) => {
  const options = readFieldOptions(value);
  const [error, setError] = useState("");
  const commit = (next: FieldOption[]) => {
    const keys = next.map((option) => optionKey(option.value));
    if (new Set(keys).size !== keys.length) {
      setError("Option values must be unique.");
      return;
    }
    setError("");
    onChange(next.map(({ id, label, value, disabled: isDisabled }) => ({ id, label, value, disabled: Boolean(isDisabled) })));
  };
  return <div className="rfn:flex rfn:flex-col rfn:gap-2">
    {options.map((option, index) => <div key={option.id} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:p-2 rfn:bg-editor-background rfn:rounded-editor">
      <Input aria-label={`Option ${index + 1} label`} disabled={disabled} defaultValue={option.label}
        onBlur={(event) => { if (event.target.value !== option.label) commit(updateOption(options, option.id, { label: event.target.value })); }} />
      <div className="rfn:flex rfn:gap-1">
        <Select aria-label={`Option ${index + 1} value type`} disabled={disabled} value={typeof option.value}
          onChange={(event) => {
            const next: OptionValue = event.target.value === "number" ? Number(option.value) || 0 :
              event.target.value === "boolean" ? option.value === "true" || option.value === true : String(option.value);
            commit(updateOption(options, option.id, { value: next }));
          }}>
          <option value="string">Text</option><option value="number">Number</option><option value="boolean">Boolean</option>
        </Select>
        {typeof option.value === "boolean" ? <Select aria-label={`Option ${index + 1} value`} disabled={disabled}
          value={String(option.value)} onChange={(event) => commit(updateOption(options, option.id, { value: event.target.value === "true" }))}>
          <option value="true">True</option><option value="false">False</option>
        </Select> : <Input key={`${option.id}:${typeof option.value}:${String(option.value)}`} aria-label={`Option ${index + 1} value`} disabled={disabled}
          defaultValue={String(option.value)} onBlur={(event) => {
            const next = typeof option.value === "number" ? Number(event.target.value) : event.target.value;
            if (typeof next === "number" && !Number.isFinite(next)) { setError("Enter a valid number."); return; }
            if (next !== option.value) commit(updateOption(options, option.id, { value: next }));
          }} />}
      </div>
      <div className="rfn:flex rfn:items-center rfn:gap-1">
        <label className="rfn:text-xs"><input type="checkbox" checked={Boolean(option.disabled)} disabled={disabled}
          onChange={(event) => commit(updateOption(options, option.id, { disabled: event.target.checked }))} /> Disabled</label>
        <Button size="sm" disabled={disabled || index === 0} aria-label={`Move option ${index + 1} up`}
          onClick={() => { const next = [...options]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; commit(next); }}>↑</Button>
        <Button size="sm" disabled={disabled || index === options.length - 1} aria-label={`Move option ${index + 1} down`}
          onClick={() => { const next = [...options]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; commit(next); }}>↓</Button>
        <Button size="sm" disabled={disabled} aria-label={`Remove option ${index + 1}`}
          onClick={() => commit(options.filter((item) => item.id !== option.id))}>Remove</Button>
      </div>
    </div>)}
    <Button size="sm" disabled={disabled} onClick={() => {
      let index = options.length + 1;
      while (options.some((option) => optionKey(option.value) === optionKey(`option-${index}`))) index++;
      commit([...options, { id: crypto.randomUUID(), label: `Option ${index}`, value: `option-${index}` }]);
    }}>Add option</Button>
    {error && <span role="alert" className="rfn:text-xs rfn:text-editor-danger">{error}</span>}
  </div>;
};
