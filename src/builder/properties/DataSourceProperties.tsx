"use client";

import type { FieldDataSource, FieldNode } from "../../types";
import { flattenNodes } from "../../core/engine";
import { useBuilder } from "../hooks/useBuilder";

const inputClass = "rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface";

export const DataSourceProperties = ({ node }: { node: FieldNode }) => {
  const { state, dataSourceCatalog, updateComponent } = useBuilder();
  const source = node.dataSource;
  const flattened = flattenNodes(state.schema);
  const repeaterIds = new Set(flattened.filter(({ node: item }) => item.type === "repeater").map(({ node: item }) => item.id));
  const currentPath = flattened.find(({ node: item }) => item.id === node.id)?.path ?? [];
  const currentRepeater = currentPath.find((id) => repeaterIds.has(id));
  const fields = flattened.filter(({ node: item, path }) => item.category === "field" && item.id !== node.id &&
    !path.some((id) => repeaterIds.has(id)))
    .map(({ node: item }) => item.category === "field" ? item.fieldName : "");
  const recordFields = currentRepeater ? flattened.filter(({ node: item, path }) => item.category === "field" &&
    item.id !== node.id && path.includes(currentRepeater)).map(({ node: item }) => item.category === "field" ? item.fieldName : "") : [];
  const fieldOptions = [...fields.map((name) => ({ scope: "root" as const, name })),
    ...recordFields.map((name) => ({ scope: "record" as const, name }))];
  const descriptor = dataSourceCatalog.find((item) => item.name === source?.name);
  const update = (patch: Partial<FieldDataSource>) => {
    if (source) updateComponent(node.id, { dataSource: { ...source, ...patch } });
  };
  return <section style={{ display: "grid", gap: 10 }}>
    <h4 style={{ margin: 0 }}>Dynamic options</h4>
    <label>Registered source
      <select className={inputClass} value={source?.name ?? ""} onChange={(event) => {
        const name = event.target.value;
        const selected = dataSourceCatalog.find((item) => item.name === name);
        updateComponent(node.id, { dataSource: selected ? {
          type: "registered", name, loadOn: "dependenciesChange", clearValueOnDependencyChange: true,
          params: Object.fromEntries((selected.params ?? []).map((param) => [param, { type: "literal", value: null }])),
        } : undefined });
      }}>
        <option value="">Static options</option>
        {dataSourceCatalog.map((item) => <option key={item.name} value={item.name}>{item.label}</option>)}
      </select>
    </label>
    {source && <>
      {descriptor?.description && <small>{descriptor.description}</small>}
      {Object.entries(source.params ?? {}).map(([name, param]) => <div key={name} style={{ display: "grid", gap: 6 }}>
        <strong>{name}</strong>
        <select aria-label={`${name} parameter type`} className={inputClass} value={param.type}
          onChange={(event) => update({ params: { ...source.params, [name]: event.target.value === "field" && fieldOptions.length
            ? { type: "field", field: { scope: fieldOptions[0].scope, fieldName: fieldOptions[0].name } }
            : { type: "literal", value: null } } })}>
          <option value="literal">Fixed value</option><option value="field" disabled={!fieldOptions.length}>Form field</option>
        </select>
        {param.type === "field" ? <select aria-label={`${name} field`} className={inputClass}
          value={`${param.field.scope}:${param.field.fieldName}`}
          onChange={(event) => {
            const chosen = fieldOptions.find((item) => `${item.scope}:${item.name}` === event.target.value);
            if (chosen) update({ params: { ...source.params, [name]: { type: "field",
              field: { scope: chosen.scope, fieldName: chosen.name } } } });
          }}>
          {fieldOptions.map((field) => <option key={`${field.scope}:${field.name}`}
            value={`${field.scope}:${field.name}`}>{field.scope === "record" ? "Item · " : "Form · "}{field.name}</option>)}
        </select> : <input aria-label={`${name} fixed value`} className={inputClass} value={param.value == null ? "" : String(param.value)}
          onChange={(event) => update({ params: { ...source.params, [name]: { type: "literal", value: event.target.value } } })} />}
      </div>)}
      <label>Load when
        <select className={inputClass} value={source.loadOn ?? "dependenciesChange"}
          onChange={(event) => update({ loadOn: event.target.value as FieldDataSource["loadOn"] })}>
          <option value="dependenciesChange">Dependencies change</option>
          <option value="mount">Form mounts</option><option value="manual">Manually</option>
        </select>
      </label>
      <label><input type="checkbox" checked={source.clearValueOnDependencyChange === true}
        onChange={(event) => update({ clearValueOnDependencyChange: event.target.checked })} /> Clear invalid selection</label>
      <label>Debounce (ms)<input type="number" min={0} max={5000} className={inputClass}
        value={source.debounceMs ?? 0} onChange={(event) => update({ debounceMs: Number(event.target.value) })} /></label>
    </>}
  </section>;
};
