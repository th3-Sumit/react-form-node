"use client";

import type { ValidationMode } from "../../../types";
import { useBuilder } from "../../hooks/useBuilder";

const toggles = [
  ["submitOnEnter", "Submit on Enter", true],
  ["validateHiddenFields", "Validate hidden fields", false],
  ["includeHiddenFields", "Include hidden fields", false],
] as const;

export const FormBehaviorProperties = () => {
  const { state, updateForm } = useBuilder();
  const { settings } = state.schema;
  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-5">
      <label className="rfn:flex rfn:flex-col rfn:gap-2 rfn:text-xs">
        Validation mode
        <select
          aria-label="Validation mode"
          value={settings.validationMode}
          onChange={(event) => updateForm({ settings: { validationMode: event.target.value as ValidationMode } })}
          className="rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text"
        >
          <option value="onSubmit">On submit</option>
          <option value="onBlur">On blur</option>
          <option value="onChange">On change</option>
        </select>
      </label>
      {toggles.map(([key, label, defaultValue]) => (
        <label key={key} className="rfn:flex rfn:items-center rfn:justify-between rfn:gap-3 rfn:text-xs">
          {label}
          <input type="checkbox" checked={settings[key] ?? defaultValue} onChange={(event) => updateForm({ settings: { [key]: event.target.checked } })} />
        </label>
      ))}
      <p className="rfn:text-xs rfn:text-editor-muted">Hidden field settings apply to both responsive and conditional visibility.</p>
    </div>
  );
};
