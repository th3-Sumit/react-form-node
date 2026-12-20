"use client";

import { useBuilder } from "../../hooks/useBuilder";

export const ResponsiveScope = () => {
  const { state, setResponsiveScope } = useBuilder();
  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-1 rfn:mb-4 rfn:text-xs">
      <label htmlFor="rfn-responsive-scope">Editing scope</label>
      <select id="rfn-responsive-scope" aria-label="Editing scope" value={state.responsiveScope}
        onChange={(event) => setResponsiveScope(event.target.value === "device" ? "device" : "base")}
        className="rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text">
        <option value="base">Base · all devices</option>
        <option value="device">{state.device} override</option>
      </select>
      <span className="rfn:text-editor-muted">{state.responsiveScope === "base" ? "Changes apply to every device unless overridden." : `Changes apply to ${state.device} and inherit upward.`}</span>
    </div>
  );
};
