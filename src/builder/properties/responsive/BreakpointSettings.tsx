"use client";

import { useState } from "react";
import { DEFAULT_BREAKPOINTS } from "../../../types/schema.constants";
import { resolveBreakpoints } from "../../../core/responsive";
import { useBuilder } from "../../hooks/useBuilder";
import { Input } from "../../ui";

export const BreakpointSettings = () => {
  const { state, updateBreakpoints } = useBuilder();
  const { breakpoints } = state.schema.settings;
  const [error, setError] = useState("");
  const commit = (key: "tablet" | "desktop", text: string) => {
    const value = Number(text);
    try {
      if (!text.trim()) throw new RangeError("Enter a breakpoint width");
      resolveBreakpoints({ ...breakpoints, [key]: value });
      if (value !== breakpoints[key]) updateBreakpoints({ [key]: value });
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Invalid breakpoint");
    }
  };
  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-3 rfn:text-xs">
      <h4 className="rfn:m-0">Container breakpoints</h4>
      {(["tablet", "desktop"] as const).map((key) => <label key={key} className="rfn:flex rfn:flex-col rfn:gap-1">
        {key} minimum width (px)
        <Input key={`${key}:${breakpoints[key]}`} type="number" min={1} defaultValue={breakpoints[key]}
          onBlur={(event) => commit(key, event.currentTarget.value)} />
      </label>)}
      <div className="rfn:text-editor-muted">Mobile: below {breakpoints.tablet}px · Tablet: {breakpoints.tablet}–{breakpoints.desktop - 1}px · Desktop: {breakpoints.desktop}px and above</div>
      {error && <div role="alert" className="rfn:text-editor-danger">{error}</div>}
      <button type="button" onClick={() => { updateBreakpoints({ ...DEFAULT_BREAKPOINTS }); setError(""); }} className="rfn:text-left rfn:text-editor-primary">Reset breakpoints</button>
    </div>
  );
};
