"use client";

import { useMemo, useState } from "react";
import type { ComponentPreset } from "../../core/presets";
import { applyPreset, createBuiltinPresets } from "../../core/presets";
import { findNodeLocation } from "../../core/engine";
import { serializeFormSchema } from "../../core/schema";
import { useBuilder } from "../hooks/useBuilder";
import { Button } from "./Button";
import { isComponentAvailable } from "../config";

export const PresetGallery = ({ presets = [] }: { presets?: ComponentPreset[] }) => {
  const { state, registry, importSchema, config } = useBuilder();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const available = useMemo(() => [...createBuiltinPresets(), ...presets], [presets]);
  const add = (preset: ComponentPreset) => {
    try {
      const check = (items: ComponentPreset["nodes"]): string | undefined => {
        for (const node of items) {
          if (!isComponentAvailable(node.type, config)) return node.type;
          const child = check(node.children ?? []);
          if (child) return child;
        }
      };
      const restricted = check(preset.nodes);
      if (restricted) throw new Error(`Preset uses unavailable component "${restricted}".`);
      const path = state.selectedNodeId ? findNodeLocation(state.schema, state.selectedNodeId)?.path : undefined;
      const selected = state.selectedNodeId ? findNodeLocation(state.schema, state.selectedNodeId)?.node : null;
      const step = state.schema.settings.mode === "multiStep" ? state.schema.nodes.find((node) => node.type === "step" &&
        path?.includes(node.id)) ?? state.schema.nodes.find((node) => node.type === "step") : null;
      const parent = selected?.category === "layout" ? selected : step;
      const next = applyPreset(state.schema, preset, { parentId: parent?.id ?? null }, registry);
      const message = importSchema(serializeFormSchema(next));
      if (message) setError(message);
      else { setOpen(false); setError(""); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add preset."); }
  };
  return <>
    <Button variant="outline" onClick={() => setOpen(true)}>Presets</Button>
    {open && <div role="presentation" style={{ position: "fixed", inset: 0, zIndex: 1000,
      background: "#0f172aaa", display: "grid", placeItems: "center", padding: 16 }}
      onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <div role="dialog" aria-modal="true" aria-label="Component presets" style={{ width: "min(600px, 100%)",
        maxHeight: "85vh", overflow: "auto", background: "var(--rfn-editor-surface, #fff)",
        color: "var(--rfn-editor-text, #0f172a)", borderRadius: 12, padding: 20, display: "grid", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}><h2 style={{ margin: 0 }}>Component presets</h2>
          <button type="button" aria-label="Close presets" onClick={() => setOpen(false)}>×</button></div>
        <input aria-label="Search presets" placeholder="Search presets" value={query} onChange={(event) => setQuery(event.target.value)} />
        {error && <p role="alert">{error}</p>}
        {available.filter((item) => `${item.name} ${item.description ?? ""}`.toLowerCase().includes(query.toLowerCase()))
          .map((preset) => <article key={preset.id} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 12 }}>
            <strong>{preset.name}</strong>{preset.description && <p>{preset.description}</p>}
            <div><Button variant="outline" onClick={() => add(preset)}>Add to form</Button></div>
          </article>)}
      </div>
    </div>}
  </>;
};
