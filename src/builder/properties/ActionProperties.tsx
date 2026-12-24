"use client";

import { useState } from "react";
import type { AnyFormNode, FormEvent, NodeAction, NodeEvent, NodeEvents, FormEvents, JsonObject, ConditionGroup } from "../../types";
import { createDefaultActionRegistry } from "../../core/actions";
import { useBuilder } from "../hooks/useBuilder";
import { PropertyControl } from "./PropertyControl";

const nodeEventNames: NodeEvent[] = ["click", "change", "blur", "focus", "uploadSuccess", "uploadError", "fileRemove"];
const formEventNames: FormEvent[] = ["mount", "submit", "submitSuccess", "submitError", "reset", "stepLeave", "stepEnter", "stepChange"];
const control = "rfn:w-full rfn:min-w-0 rfn:rounded-md rfn:border rfn:border-solid rfn:border-editor-border rfn:bg-editor-surface rfn:p-2 rfn:text-sm";
const smallButton = "rfn:rounded-md rfn:border rfn:border-solid rfn:border-editor-border rfn:bg-editor-surface rfn:px-2 rfn:py-1 rfn:text-xs";

interface Props { node?: AnyFormNode; initialEvent?: string }

export const ActionProperties = ({ node, initialEvent }: Props) => {
  const { state, registry, actionRegistry, actionCatalog, updateComponent, updateForm } = useBuilder();
  const allowed = node ? registry.get(node.type)?.supportedEvents?.filter((event) => nodeEventNames.includes(event)) ?? [] : formEventNames;
  const [selected, setSelected] = useState<string>(initialEvent ?? allowed[0] ?? "click");
  const event = allowed.includes(selected as NodeEvent & FormEvent) ? selected : allowed[0] ?? "";
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const definitions = (actionRegistry ?? createDefaultActionRegistry()).getAll().filter((item) => item.available !== false);
  const fieldNames: string[] = [];
  const fieldNodes = new Map<string, AnyFormNode>();
  const collectFields = (nodes: AnyFormNode[]) => nodes.forEach((item) => {
    if (item.category === "field") { fieldNames.push(item.fieldName); fieldNodes.set(item.fieldName, item); }
    if (item.children) collectFields(item.children);
  });
  collectFields(state.schema.nodes);
  const events = node ? node.events : state.schema.events;
  const actions = (events?.[event as NodeEvent & FormEvent] ?? []) as NodeAction[];
  const save = (next: NodeAction[]) => {
    if (node) updateComponent(node.id, { events: { ...(events as NodeEvents), [event]: next } });
    else updateForm({ events: { ...(events as FormEvents), [event]: next } });
  };
  const patch = (index: number, changes: Partial<NodeAction>) => save(actions.map((item, position) => position === index ? { ...item, ...changes } : item));
  const patchPayload = (index: number, changes: JsonObject) => patch(index, { payload: { ...actions[index].payload, ...changes } });
  const writeJson = (index: number, key: "payload" | "when", value: string) => {
    const draftKey = `${actions[index].id}:${key}`;
    setDrafts((current) => ({ ...current, [draftKey]: value }));
    try {
      const parsed: unknown = value.trim() ? JSON.parse(value) : undefined;
      if (parsed !== undefined && (!parsed || typeof parsed !== "object" || Array.isArray(parsed))) throw new Error("Enter a JSON object.");
      patch(index, { [key]: parsed as JsonObject & ConditionGroup });
      setErrors((current) => ({ ...current, [draftKey]: "" }));
    } catch (error) {
      setErrors((current) => ({ ...current, [draftKey]: error instanceof Error ? error.message : "Invalid JSON" }));
    }
  };
  if (!event) return <p className="rfn:text-xs">This component does not emit configurable events.</p>;
  return <section className="rfn:flex rfn:flex-col rfn:gap-3">
    <h3 className="rfn:m-0 rfn:text-sm rfn:font-semibold">Actions</h3>
    <label className="rfn:text-xs">Event
      <select className={control} value={event} onChange={(change) => setSelected(change.target.value)}>
        {allowed.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>
    {actions.map((action, index) => <div key={action.id} className="rfn:flex rfn:flex-col rfn:gap-2 rfn:rounded-md rfn:border rfn:border-solid rfn:border-editor-border rfn:p-3">
      <div className="rfn:flex rfn:items-center rfn:justify-between rfn:gap-2">
        <strong className="rfn:text-xs">{index + 1}. {action.type}</strong>
        <label className="rfn:text-xs"><input type="checkbox" checked={action.enabled !== false} onChange={(change) => patch(index, { enabled: change.target.checked })} /> Enabled</label>
      </div>
      <label className="rfn:text-xs">Action
        <select className={control} value={action.type} onChange={(change) => patch(index, { type: change.target.value as NodeAction["type"], payload: {}, handler: change.target.value === "custom" ? actionCatalog[0]?.name ?? "handler" : undefined })}>
          {definitions.map((definition) => <option key={definition.type} value={definition.type}>{definition.label}</option>)}
        </select>
      </label>
      {action.type === "custom" && <label className="rfn:text-xs">Handler
        {actionCatalog.length ? <select className={control} value={action.handler ?? ""} onChange={(change) => patch(index, { handler: change.target.value })}>
          <option value="">Choose a handler</option>
          {actionCatalog.map((item) => <option key={item.name} value={item.name}>{item.label}</option>)}
        </select> : <input className={control} value={action.handler ?? ""} onChange={(change) => patch(index, { handler: change.target.value || "handler" })} />}
      </label>}
      {["setValue", "clearValue", "setError", "clearError", "focusField", "setFieldOptions", "reloadDataSource", "clearDataSourceOptions"].includes(action.type) && <label className="rfn:text-xs">Target field
        <select className={control} value={String(action.payload?.fieldName ?? "")} onChange={(change) => patchPayload(index, { fieldName: change.target.value })}>
          <option value="">Choose a field</option>{fieldNames.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>}
      {action.type === "setValue" && (() => {
        const target = fieldNodes.get(String(action.payload?.fieldName ?? ""));
        const type = target?.type;
        const controlType = ["number", "range", "rating"].includes(type ?? "") ? "number" :
          ["checkbox", "switch"].includes(type ?? "") ? "boolean" :
          ["multiSelect", "checkboxGroup"].includes(type ?? "") ? "array" : "text";
        return <PropertyControl key={`${action.id}:${type ?? "text"}`} property={{ key: "value", label: "Value", type: controlType }}
          value={action.payload?.value} onChange={(value) => patchPayload(index, { value })} />;
      })()}
      {action.type === "setError" && <label className="rfn:text-xs">Error message
        <input className={control} value={String(action.payload?.message ?? "")} onChange={(change) => patchPayload(index, { message: change.target.value })} />
      </label>}
      {action.type === "goToStep" && <label className="rfn:text-xs">Target step
        <select className={control} value={String(action.payload?.stepId ?? "")}
          onChange={(change) => patchPayload(index, { stepId: change.target.value })}>
          <option value="">Choose a step</option>
          {state.schema.nodes.filter((item) => item.type === "step").map((item) =>
            <option key={item.id} value={item.id}>{String(item.props.title ?? item.name ?? item.id)}</option>)}
        </select>
      </label>}
      {action.type === "setFieldOptions" && <PropertyControl key={`${action.id}:options`} property={{ key: "options", label: "Options", type: "options" }}
        value={action.payload?.options} onChange={(value) => patchPayload(index, { options: value })} />}
      {action.type !== "submit" && action.type !== "reset" && action.type !== "validate" && <details className="rfn:text-xs">
        <summary>Advanced payload JSON</summary>
        <textarea className={control} rows={4} value={drafts[`${action.id}:payload`] ?? JSON.stringify(action.payload ?? {}, null, 2)} onChange={(change) => writeJson(index, "payload", change.target.value)} />
        {errors[`${action.id}:payload`] && <span role="alert" className="rfn:text-red-600">{errors[`${action.id}:payload`]}</span>}
      </details>}
      <label className="rfn:text-xs">Run when (condition JSON, optional)
        <textarea className={control} rows={3} value={drafts[`${action.id}:when`] ?? (action.when ? JSON.stringify(action.when, null, 2) : "")} onChange={(change) => writeJson(index, "when", change.target.value)} />
        {errors[`${action.id}:when`] && <span role="alert" className="rfn:text-red-600">{errors[`${action.id}:when`]}</span>}
      </label>
      <label className="rfn:text-xs"><input type="checkbox" checked={action.validate === true} onChange={(change) => patch(index, { validate: change.target.checked })} /> Validate first</label>
      <label className="rfn:text-xs">Validation scope
        <select className={control} value={action.validationScope?.type ?? "form"} onChange={(change) => patch(index, { validationScope: change.target.value === "fields" ? { type: "fields", fields: fieldNames.slice(0, 1) } :
          change.target.value === "currentStep" ? { type: "currentStep" } : { type: "form" } })}>
          <option value="form">Whole form</option><option value="fields">Selected fields</option>
          {state.schema.settings.mode === "multiStep" && <option value="currentStep">Current step</option>}
        </select>
      </label>
      {action.validationScope?.type === "fields" && <label className="rfn:text-xs">Field names (comma separated)
        <input className={control} value={action.validationScope.fields.join(", ")} onChange={(change) => patch(index, { validationScope: { type: "fields", fields: change.target.value.split(",").map((value) => value.trim()).filter(Boolean) } })} />
      </label>}
      <label className="rfn:text-xs"><input type="checkbox" checked={action.continueOnError === true} onChange={(change) => patch(index, { continueOnError: change.target.checked })} /> Continue on error</label>
      <div className="rfn:flex rfn:flex-wrap rfn:gap-1">
        <button type="button" className={smallButton} disabled={index === 0} onClick={() => { const next = [...actions]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; save(next); }}>Up</button>
        <button type="button" className={smallButton} disabled={index === actions.length - 1} onClick={() => { const next = [...actions]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; save(next); }}>Down</button>
        <button type="button" className={smallButton} onClick={() => save([...actions.slice(0, index + 1), { ...structuredClone(action), id: crypto.randomUUID() }, ...actions.slice(index + 1)])}>Duplicate</button>
        <button type="button" className={smallButton} onClick={() => save(actions.filter((_, position) => position !== index))}>Remove</button>
      </div>
    </div>)}
    <button type="button" className={smallButton} onClick={() => save([...actions, { id: crypto.randomUUID(), type: "validate", payload: {} }])}>Add action</button>
  </section>;
};
