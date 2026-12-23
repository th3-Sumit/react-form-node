"use client";

import { useContext, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../../core/registry";
import type { AnyFormNode, FieldNode, JsonObject, JsonValue } from "../../../types";
import { FormContext } from "../../../renderer/context/FormContext";
import { RepeaterRecordContext } from "../../../renderer/context/RepeaterRecordContext";
import { createFieldLookup } from "../../../core/conditions";

const defaultRecord = (nodes: AnyFormNode[]): JsonObject => {
  const record: JsonObject = Object.create(null);
  const walk = (items: AnyFormNode[]) => items.forEach((node) => {
    if (node.category === "field") record[node.fieldName] = structuredClone(node.defaultValue ?? null);
    if (node.children) walk(node.children);
  });
  walk(nodes);
  return record;
};

export const Repeater = ({ node, mode, styles, children, disabled }: NodeComponentProps) => {
  const form = useContext(FormContext);
  const name = String(node.props.fieldName ?? "items");
  const value = form?.values[name];
  const rows: JsonObject[] = Array.isArray(value) ? value.filter((item): item is JsonObject =>
    item !== null && typeof item === "object" && !Array.isArray(item)) : [];
  const [ids, setIds] = useState<string[]>(() => rows.map(() => crypto.randomUUID()));
  useEffect(() => {
    if (ids.length === rows.length) return;
    queueMicrotask(() => setIds((previous) => Array.from({ length: rows.length }, (_, index) =>
      previous[index] ?? crypto.randomUUID())));
  }, [ids.length, rows.length]);
  const fields = form ? createFieldLookup(form.schema) : new Map<string, FieldNode>();
  const collect = (nodes: AnyFormNode[]) => nodes.forEach((child) => {
    if (child.category === "field") fields.set(child.fieldName, child);
    if (child.children) collect(child.children);
  });
  collect(node.children ?? []);
  const min = Math.max(0, Number(node.props.minItems ?? 0));
  const max = Math.max(min, Number(node.props.maxItems ?? 100));
  const canChange = !disabled && !form?.disabled && !form?.readOnly;
  const update = (next: JsonObject[]) => form?.setValue(name, next);
  const move = (index: number, offset: -1 | 1) => {
    const next = [...rows];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    setIds((old) => {
      const copy = [...old];
      [copy[index], copy[index + offset]] = [copy[index + offset], copy[index]];
      return copy;
    });
    update(next);
  };
  const style = { display: "grid", gap: 12, minWidth: 0, ...styles.root } as CSSProperties;

  if (mode === "builder") return <section style={style}>
    <strong>{String(node.props.label ?? "Repeatable group")}</strong>
    {node.props.description && <p>{String(node.props.description)}</p>}
    <div style={{ border: "1px dashed #cbd5e1", borderRadius: 8, padding: 12, display: "grid", gap: 12 }}>
      <span style={{ color: "#64748b", fontSize: 12 }}>Item template</span>{children}
    </div>
  </section>;

  return <section style={style}>
    <div><strong>{String(node.props.label ?? "Items")}</strong>
      {node.props.description && <p style={{ marginBlock: 4 }}>{String(node.props.description)}</p>}</div>
    {rows.map((record, index) => <RepeaterRecordContext.Provider key={ids[index] ?? `${node.id}:${index}`} value={{
      collectionName: name, index, itemId: ids[index] ?? `${node.id}:${index}`, values: record, fields,
      setField: (fieldName: string, fieldValue: JsonValue) => {
        const next = rows.map((item, position) => position === index ? { ...item, [fieldName]: fieldValue } : item);
        update(next);
      },
    }}><div className="rfn-repeater-record" style={{ display: "grid", gap: 12 }}>
      <div className="rfn-repeater-header">
        <strong>{String(node.props.itemLabel ?? "Item")} {index + 1}</strong>
        <div className="rfn-repeater-actions">
          {node.props.allowReorder !== false && index > 0 && <button type="button" className="rfn-repeater-button"
            aria-label={`Move ${String(node.props.itemLabel ?? "Item")} ${index + 1} up`} title="Move up"
            disabled={!canChange} onClick={() => move(index, -1)}><ArrowUp size={15} aria-hidden="true" /></button>}
          {node.props.allowReorder !== false && index < rows.length - 1 && <button type="button" className="rfn-repeater-button"
            aria-label={`Move ${String(node.props.itemLabel ?? "Item")} ${index + 1} down`} title="Move down"
            disabled={!canChange} onClick={() => move(index, 1)}><ArrowDown size={15} aria-hidden="true" /></button>}
          {node.props.allowRemove !== false && rows.length > min && <button type="button" disabled={!canChange}
            className="rfn-repeater-button rfn-repeater-button--danger"
            onClick={() => { setIds((old) => old.filter((_, position) => position !== index)); update(rows.filter((_, position) => position !== index)); }}>
              <Trash2 size={15} aria-hidden="true" />{String(node.props.removeLabel ?? "Remove")}</button>}
        </div>
      </div>
      {children}
    </div></RepeaterRecordContext.Provider>)}
    {node.props.allowAdd !== false && rows.length < max && <button type="button" disabled={!canChange} className="rfn-repeater-button rfn-repeater-button--primary"
      onClick={() => { setIds((old) => [...old, crypto.randomUUID()]); update([...rows, defaultRecord(node.children ?? [])]); }}
      style={{ justifySelf: "start" }}><Plus size={16} aria-hidden="true" />{String(node.props.addLabel ?? "Add item")}</button>}
  </section>;
};
