"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { FieldNode } from "../../../types";

interface Props {
  fields: FieldNode[];
  value: string;
  disabled?: boolean;
  onChange: (fieldName: string) => void;
}

export const SearchableFieldSelect = ({ fields, value, disabled, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) searchRef.current?.focus(); }, [open]);
  const selected = fields.find((field) => field.fieldName === value);
  const filtered = fields.filter((field) => `${String(field.props.label ?? field.name ?? "")} ${field.fieldName} ${field.type}`
    .toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const choose = (fieldName: string) => { onChange(fieldName); setOpen(false); setQuery(""); setHighlighted(0); };
  return <div className="rfn-field-picker" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button type="button" className="rfn-field-picker-trigger" aria-label="Source field"
      aria-expanded={open} disabled={disabled} onClick={() => { setOpen(!open); setQuery(""); setHighlighted(0); }}>
      <span className="rfn-field-picker-value"><strong>{selected ? String(selected.props.label ?? selected.name ?? selected.fieldName) : value || "Choose field"}</strong>
        {selected && <small>{selected.fieldName}</small>}</span>
      <ChevronDown size={15} aria-hidden="true" />
    </button>
    {open && <div className="rfn-field-picker-menu">
      <div className="rfn-field-picker-search"><Search size={15} aria-hidden="true" />
        <input ref={searchRef} type="search" aria-label="Search fields" placeholder="Search label or key..."
          value={query} onChange={(event) => { setQuery(event.target.value); setHighlighted(0); }}
          onKeyDown={(event) => {
            if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
            if (event.key === "ArrowDown") { event.preventDefault(); setHighlighted((index) => Math.min(index + 1, filtered.length - 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setHighlighted((index) => Math.max(index - 1, 0)); }
            if (event.key === "Enter" && filtered[highlighted]) { event.preventDefault(); choose(filtered[highlighted].fieldName); }
          }} />
      </div>
      <div className="rfn-field-picker-options" role="listbox" aria-label="Fields">
        {filtered.length ? filtered.map((field, index) => <button key={field.id} type="button" role="option"
          aria-selected={field.fieldName === value} className="rfn-field-picker-option"
          data-highlighted={index === highlighted} onClick={() => choose(field.fieldName)}>
          <span>{String(field.props.label ?? field.name ?? field.fieldName)}</span><small>{field.fieldName}</small>
        </button>) : <p className="rfn-field-picker-empty">No matching fields</p>}
      </div>
    </div>}
  </div>;
};
