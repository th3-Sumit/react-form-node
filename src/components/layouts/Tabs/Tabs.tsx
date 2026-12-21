"use client";

import { Children, useContext, useEffect, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { NodeComponentProps } from "../../../core/registry";
import { FormContext } from "../../../renderer/context/FormContext";

export const TabPanel = ({ children }: NodeComponentProps) => <>{children}</>;

export const Tabs = ({ node, mode, styles, children }: NodeComponentProps) => {
  const form = useContext(FormContext);
  const all = Children.toArray(children);
  const panels = (node.children ?? []).map((panel, index) => ({ panel, content: all[index] }))
    .filter(({ panel }) => mode === "builder" || !form?.runtime.nodes.get(panel.id)?.hidden);
  const [chosen, setChosen] = useState<string>(String(node.props.defaultTabId ?? panels[0]?.panel.id ?? ""));
  const active = panels.some(({ panel }) => panel.id === chosen) ? chosen : panels[0]?.panel.id;
  useEffect(() => {
    const root = form?.formRootRef.current;
    const reveal = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (panels.some(({ panel }) => panel.id === id)) setChosen(id);
    };
    root?.addEventListener("rfn:reveal-container", reveal);
    return () => root?.removeEventListener("rfn:reveal-container", reveal);
  }, [form?.formRootRef, panels]);
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? panels.length - 1
      : offset ? (index + offset + panels.length) % panels.length : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    setChosen(panels[nextIndex].panel.id);
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[role=tab]");
    buttons?.[nextIndex]?.focus();
  };
  if (mode === "builder") return <div style={{ display: "grid", gap: 12, ...styles.root } as CSSProperties}>
    <strong>Tabs</strong>{panels.length ? panels.map(({ panel, content }) => <section key={panel.id}
      style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 10 }}>
      <strong>{String(panel.props.label ?? panel.name ?? "Tab")}</strong>{content}</section>)
      : <p>Select Tabs, then add a Tab Panel.</p>}
  </div>;
  return <div style={{ display: "grid", gap: 10, ...styles.root } as CSSProperties}>
    <div role="tablist" aria-label={String(node.props.label ?? "Form tabs")}
      style={{ display: "flex", flexWrap: "wrap", gap: 4, ...styles.slots?.tabList } as CSSProperties}>
      {panels.map(({ panel }, index) => <button key={panel.id} type="button" role="tab"
        id={`rfn-tab-${panel.id}`} aria-controls={`rfn-panel-${panel.id}`}
        aria-selected={panel.id === active} tabIndex={panel.id === active ? 0 : -1}
        onClick={() => setChosen(panel.id)} onKeyDown={(event) => onKeyDown(event, index)}
        style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #cbd5e1",
          background: panel.id === active ? "var(--rfn-primary-color, #0d9488)" : "#fff",
          color: panel.id === active ? "#fff" : "inherit", cursor: "pointer",
          ...styles.slots?.tab, ...(panel.id === active ? styles.slots?.activeTab : {}) } as CSSProperties}>
        {String(panel.props.label ?? panel.name ?? `Tab ${index + 1}`)}
      </button>)}
    </div>
    {panels.map(({ panel, content }) => <div key={panel.id} role="tabpanel" id={`rfn-panel-${panel.id}`}
      aria-labelledby={`rfn-tab-${panel.id}`} data-rfn-panel-id={panel.id} hidden={panel.id !== active}
      style={{ minWidth: 0, ...styles.slots?.tabPanel } as CSSProperties}>{content}</div>)}
  </div>;
};
