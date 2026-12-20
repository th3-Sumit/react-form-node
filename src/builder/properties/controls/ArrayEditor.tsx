"use client";

import type { JsonValue } from "../../../types";
import { Button, Input } from "../../ui";

interface ArrayEditorProps {
  value?: JsonValue;
  disabled?: boolean;
  onChange: (value: JsonValue) => void;
}

export const ArrayEditor = ({ value, disabled, onChange }: ArrayEditorProps) => {
  const items = Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  return <div className="rfn:flex rfn:flex-col rfn:gap-2">
    {items.map((item, index) => <div key={`${index}:${item}`} className="rfn:flex rfn:gap-1">
      <Input aria-label={`Item ${index + 1}`} defaultValue={item} disabled={disabled}
        onBlur={(event) => { if (event.target.value !== item) onChange(items.map((current, position) => position === index ? event.target.value : current)); }} />
      <Button size="sm" disabled={disabled || index === 0} aria-label={`Move item ${index + 1} up`}
        onClick={() => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; onChange(next); }}>↑</Button>
      <Button size="sm" disabled={disabled || index === items.length - 1} aria-label={`Move item ${index + 1} down`}
        onClick={() => { const next = [...items]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; onChange(next); }}>↓</Button>
      <Button size="sm" disabled={disabled} aria-label={`Remove item ${index + 1}`}
        onClick={() => onChange(items.filter((_, position) => position !== index))}>×</Button>
    </div>)}
    <Button size="sm" disabled={disabled} onClick={() => onChange([...items, "New item"])}>Add item</Button>
  </div>;
};
