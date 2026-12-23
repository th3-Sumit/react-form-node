"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { X } from "lucide-react";
import type { NodeComponentProps } from "../../../core/registry";
import { FieldFrame } from "../../shared/FieldFrame";
import { fieldInputStyle } from "../../shared/fieldInputStyle";

export const TagsField = ({ node, mode, styles, value, error, required, disabled, onChange, onEvent }: NodeComponentProps) => {
  const [draft, setDraft] = useState("");
  const tags = Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  const readOnly = mode === "builder" || node.props.readOnly === true;
  const maxTags = typeof node.props.maxTags === "number" && node.props.maxTags > 0 ? node.props.maxTags : Infinity;
  const emit = (next: string[]) => {
    if (readOnly || disabled) return;
    onChange?.(next);
    onEvent?.("change");
  };
  const addTag = () => {
    const tag = draft.trim();
    if (!tag || tags.length >= maxTags || tags.some((item) => item.toLocaleLowerCase() === tag.toLocaleLowerCase())) return;
    emit([...tags, tag]);
    setDraft("");
  };
  return <FieldFrame node={node} styles={styles} error={error} required={required}>
    {(id, describedBy) => <div className="rfn-tags-input" style={fieldInputStyle(styles, error)}>
      {tags.length > 0 && <ul className="rfn-tags-list" aria-label="Entered tags">
        {tags.map((tag, index) => <li key={`${tag}:${index}`} className="rfn-tag" style={styles.slots?.tag as CSSProperties}>
          <span>{tag}</span>
          {!readOnly && !disabled && <button type="button" aria-label={`Remove ${tag}`} title={`Remove ${tag}`}
            onClick={() => emit(tags.filter((_, position) => position !== index))}><X size={13} aria-hidden="true" /></button>}
        </li>)}
      </ul>}
      <input id={id} type="text" value={draft} disabled={disabled || readOnly || tags.length >= maxTags}
        readOnly={readOnly} aria-describedby={describedBy} aria-invalid={Boolean(error)}
        aria-label={node.props.showLabel === false ? String(node.props.label ?? "Tags") : undefined}
        placeholder={tags.length ? "Add another tag" : String(node.props.placeholder ?? "Type and press Enter")}
        maxLength={typeof node.props.maxTagLength === "number" && node.props.maxTagLength > 0 ? node.props.maxTagLength : undefined}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && draft.trim()) { event.preventDefault(); addTag(); }
          if (event.key === "Backspace" && !draft && tags.length) emit(tags.slice(0, -1));
        }}
        onFocus={() => { if (mode !== "builder") onEvent?.("focus"); }}
        onBlur={() => { if (mode !== "builder") onEvent?.("blur"); }}
        style={styles.slots?.input as CSSProperties} />
    </div>}
  </FieldFrame>;
};
