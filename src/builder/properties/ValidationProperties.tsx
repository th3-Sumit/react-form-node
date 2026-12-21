"use client";

import type { FieldNode, JsonValue, ValidationRule } from "../../types";
import { flattenNodes } from "../../core/engine";
import { createDefaultValidationRegistry } from "../../core/validation";
import { generateId } from "../../generateId";
import { useBuilder } from "../hooks/useBuilder";

const defaultValidationRegistry = createDefaultValidationRegistry();
const control = "rfn:w-full rfn:min-w-0 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-editor-border rfn:bg-editor-surface rfn:p-2 rfn:text-sm";

export const ValidationProperties = ({ node }: { node: FieldNode }) => {
  const { state, registry, customValidators, validationRegistry: customValidationRegistry, updateComponent } = useBuilder();
  const validationRegistry = customValidationRegistry ?? defaultValidationRegistry;
  const locked = Boolean(node.locked);
  const rules = node.validation ?? [];
  const supported = registry.get(node.type)?.supportedValidation ?? [];
  const available = validationRegistry.getAll().filter((item) => (supported.includes(item.type) || Boolean(customValidationRegistry && !defaultValidationRegistry.get(item.type))) &&
    (item.type !== "custom" || customValidators.some((custom) => !custom.supportedFieldTypes || custom.supportedFieldTypes.includes(node.type))));
  const fields = flattenNodes(state.schema).map(({ node: candidate }) => candidate)
    .filter((candidate): candidate is FieldNode => candidate.category === "field" && candidate.id !== node.id);
  const commit = (next: ValidationRule[]) => updateComponent(node.id, { validation: next });
  const patch = (id: string, changes: Partial<ValidationRule>) => commit(rules.map((rule) => rule.id === id ? { ...rule, ...changes } : rule));
  return <div className="rfn:flex rfn:flex-col rfn:gap-3">
    <strong className="rfn:text-sm">Validation rules</strong>
    <select className={control} disabled={locked} value="" aria-label="Add validation rule" onChange={(event) => {
      const definition = validationRegistry.get(event.target.value);
      if (!definition) return;
      if (!["custom", "pattern"].includes(definition.type) && rules.some((rule) => rule.type === definition.type)) return;
      const value = definition.type === "matchesField" ? fields[0]?.fieldName :
        definition.type === "custom" ? customValidators[0]?.name : definition.defaultValue;
      commit([...rules, { id: generateId("rule"), type: definition.type, value }]);
    }}>
      <option value="">+ Add validation rule</option>
      {available.map((item) => <option key={item.type} value={item.type} disabled={!["custom", "pattern"].includes(item.type) && rules.some((rule) => rule.type === item.type)}>{item.label}</option>)}
    </select>
    {rules.map((rule, index) => {
      const definition = validationRegistry.get(rule.type);
      return <section key={rule.id} className="rfn:flex rfn:flex-col rfn:gap-2 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-editor-border rfn:p-3">
        <div className="rfn:flex rfn:items-center rfn:justify-between rfn:gap-2">
          <strong className="rfn:text-sm">{definition?.label ?? rule.type}</strong>
          <div className="rfn:flex rfn:gap-1">
            <button type="button" disabled={locked || index === 0} onClick={() => { const next = [...rules]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; commit(next); }} aria-label="Move rule up">↑</button>
            <button type="button" disabled={locked || index === rules.length - 1} onClick={() => { const next = [...rules]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; commit(next); }} aria-label="Move rule down">↓</button>
            <button type="button" disabled={locked} onClick={() => commit(rules.filter((item) => item.id !== rule.id))} aria-label="Remove rule">×</button>
          </div>
        </div>
        <label className="rfn:flex rfn:items-center rfn:gap-2 rfn:text-sm"><input type="checkbox" checked={rule.enabled !== false} disabled={locked} onChange={(event) => patch(rule.id, { enabled: event.target.checked })} /> Enabled</label>
        {definition?.valueType === "field" && <label className="rfn:text-xs">Compare with field<select className={control} disabled={locked} value={String(rule.value ?? "")} onChange={(event) => patch(rule.id, { value: event.target.value })}>
          <option value="">Choose field</option>{fields.map((field) => <option key={field.id} value={field.fieldName}>{String(field.props.label ?? field.name ?? field.fieldName)} — {field.fieldName}</option>)}
        </select></label>}
        {definition?.valueType === "custom" && <label className="rfn:text-xs">Validator<select className={control} disabled={locked} value={String(rule.value ?? "")} onChange={(event) => patch(rule.id, { value: event.target.value })}>
          <option value="">Choose validator</option>{customValidators.filter((item) => !item.supportedFieldTypes || item.supportedFieldTypes.includes(node.type)).map((item) => <option key={item.name} value={item.name}>{item.label}</option>)}
        </select></label>}
        {definition?.valueType && !["none", "field", "custom"].includes(definition.valueType) && <label className="rfn:text-xs">Value<input key={`${rule.id}:value`} className={control} type={definition.valueType === "number" ? "number" : definition.valueType === "date" ? "date" : definition.valueType === "time" ? "time" : "text"} defaultValue={typeof rule.value === "string" || typeof rule.value === "number" ? rule.value : ""} disabled={locked} onBlur={(event) => {
          const raw = event.target.value;
          const value: JsonValue = definition.valueType === "number" ? (raw === "" ? null : Number(raw)) : raw;
          if (JSON.stringify(value) !== JSON.stringify(rule.value)) patch(rule.id, { value });
        }} /></label>}
        <label className="rfn:text-xs">Error message<input key={`${rule.id}:message`} className={control} defaultValue={rule.message ?? ""} disabled={locked} onBlur={(event) => { if (event.target.value !== (rule.message ?? "")) patch(rule.id, { message: event.target.value }); }} /></label>
        {!definition && <small role="alert">This rule is not registered.</small>}
      </section>;
    })}
  </div>;
};
