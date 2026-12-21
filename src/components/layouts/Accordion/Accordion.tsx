"use client";

import { Children, useContext, useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../../core/registry";
import { FormContext } from "../../../renderer/context/FormContext";

export const AccordionItem = ({ children }: NodeComponentProps) => <>{children}</>;

export const Accordion = ({ node, mode, styles, children }: NodeComponentProps) => {
  const form = useContext(FormContext);
  const all = Children.toArray(children);
  const items = (node.children ?? []).map((item, index) => ({ item, content: all[index] }))
    .filter(({ item }) => mode === "builder" || !form?.runtime.nodes.get(item.id)?.hidden);
  const [open, setOpen] = useState<string[]>(() => Array.isArray(node.props.defaultExpandedIds)
    ? node.props.defaultExpandedIds.filter((id): id is string => typeof id === "string") : []);
  useEffect(() => {
    const root = form?.formRootRef.current;
    const reveal = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (items.some(({ item }) => item.id === id)) setOpen((old) => node.props.multiple === false ? [id]
        : old.includes(id) ? old : [...old, id]);
    };
    root?.addEventListener("rfn:reveal-container", reveal);
    return () => root?.removeEventListener("rfn:reveal-container", reveal);
  }, [form?.formRootRef, items, node.props.multiple]);
  if (mode === "builder") return <div style={{ display: "grid", gap: 12, ...styles.root } as CSSProperties}>
    <strong>Accordion</strong>{items.length ? items.map(({ item, content }) => <section key={item.id}
      style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 10 }}>
      <strong>{String(item.props.label ?? item.name ?? "Item")}</strong>{content}</section>)
      : <p>Select Accordion, then add an Accordion Item.</p>}
  </div>;
  return <div style={{ display: "grid", gap: 8, ...styles.root } as CSSProperties}>
    {items.map(({ item, content }) => {
      const expanded = open.includes(item.id);
      return <section key={item.id} style={{ border: "1px solid #cbd5e1", borderRadius: 8,
        ...styles.slots?.item } as CSSProperties}>
        <h3 style={{ margin: 0 }}><button type="button" aria-expanded={expanded} aria-controls={`rfn-accordion-${item.id}`}
          onClick={() => setOpen((old) => expanded ? old.filter((id) => id !== item.id)
            : node.props.multiple === false ? [item.id] : [...old, item.id])}
          style={{ width: "100%", padding: 12, textAlign: "start", border: 0, background: "transparent",
            cursor: "pointer", ...styles.slots?.header,
            ...(expanded ? styles.slots?.expandedHeader : {}) } as CSSProperties}>
          {String(item.props.label ?? item.name ?? "Item")}
          <span aria-hidden="true" style={{ float: "right", ...styles.slots?.icon } as CSSProperties}>{expanded ? "−" : "+"}</span>
        </button></h3>
        <div id={`rfn-accordion-${item.id}`} data-rfn-panel-id={item.id} hidden={!expanded}
          style={{ padding: 12, ...styles.slots?.content } as CSSProperties}>{content}</div>
      </section>;
    })}
  </div>;
};
