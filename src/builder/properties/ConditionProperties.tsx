"use client";

import type { AnyFormNode, Condition, ConditionGroup, ConditionalRule, FieldNode, JsonValue } from "../../types";
import { flattenNodes } from "../../core/engine";
import { getConditionOperatorsForType } from "../../core/conditions";
import type { ConditionOperatorRegistry } from "../../core/conditions";
import { generateId } from "../../generateId";
import { useBuilder } from "../hooks/useBuilder";
import { readFieldOptions } from "../../components/shared/fieldOptions";

const control = "rfn:w-full rfn:min-w-0 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-editor-border rfn:bg-editor-surface rfn:p-2 rfn:text-sm";
const effects = ["show", "hide", "enable", "disable", "require", "optional"] as const;
const newCondition = (field = ""): Condition => ({ id: generateId("condition"), field, operator: "equals", value: "" });

const GroupEditor = ({ group, fields, locked, depth, change, remove, operators }: {
  group: ConditionGroup; fields: FieldNode[]; locked: boolean; depth: number;
  change: (group: ConditionGroup) => void; remove?: () => void;
  operators?: ConditionOperatorRegistry;
}) => {
  const updateAt = (index: number, item: Condition | ConditionGroup) => change({ ...group, conditions: group.conditions.map((current, i) => i === index ? item : current) });
  return <div className="rfn:flex rfn:flex-col rfn:gap-2 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-editor-border rfn:p-2" style={{ marginLeft: depth ? 6 : 0 }}>
    <div className="rfn:flex rfn:items-center rfn:gap-2">
      <select aria-label="Group logic" className={control} value={group.logic} disabled={locked} onChange={(event) => change({ ...group, logic: event.target.value as "and" | "or" })}>
        <option value="and">Match all (AND)</option><option value="or">Match any (OR)</option>
      </select>
      {remove && <button type="button" disabled={locked} onClick={remove} aria-label="Remove group">×</button>}
    </div>
    {group.conditions.map((item, index) => "conditions" in item
      ? <GroupEditor key={item.id ?? index} group={item} fields={fields} locked={locked} depth={depth + 1} operators={operators}
          change={(next) => updateAt(index, next)} remove={() => change({ ...group, conditions: group.conditions.filter((_, i) => i !== index) })} />
      : <div key={item.id ?? index} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:border-b rfn:border-editor-border rfn:pb-2">
          <div className="rfn:flex rfn:gap-1"><select aria-label="Source field" className={control} value={item.field} disabled={locked} onChange={(event) => {
            const field = fields.find((entry) => entry.fieldName === event.target.value);
            const operator = getConditionOperatorsForType(field?.type ?? "text", operators)[0]?.type ?? "equals";
            updateAt(index, { ...item, field: event.target.value, operator, value: "" });
          }}><option value="">Choose field</option>{fields.map((field) => <option key={field.id} value={field.fieldName}>{String(field.props.label ?? field.name ?? field.fieldName)} — {field.fieldName}</option>)}</select>
          <button type="button" disabled={locked} onClick={() => change({ ...group, conditions: group.conditions.filter((_, i) => i !== index) })} aria-label="Remove condition">×</button></div>
          {(() => { const field = fields.find((entry) => entry.fieldName === item.field);
            const availableOperators = getConditionOperatorsForType(field?.type ?? "text", operators);
            const hasValue = item.operator !== "isEmpty" && item.operator !== "isNotEmpty";
            return <><select aria-label="Operator" className={control} value={item.operator} disabled={locked} onChange={(event) => {
              const operator = event.target.value as Condition["operator"];
              updateAt(index, { ...item, operator, value: operator === "isEmpty" || operator === "isNotEmpty" ? undefined : "" });
            }}>{availableOperators.map((operator) => <option key={operator.type} value={operator.type}>{operator.label}</option>)}</select>
              {hasValue && (["checkbox", "switch"].includes(field?.type ?? "")
                ? <select aria-label="Comparison value" className={control} value={String(item.value ?? "")} disabled={locked} onChange={(event) => updateAt(index, { ...item, value: event.target.value === "true" })}><option value="">Choose value</option><option value="true">True</option><option value="false">False</option></select>
                : ["select", "radio"].includes(field?.type ?? "") && field && !["in", "notIn"].includes(item.operator)
                ? <select aria-label="Comparison value" className={control} value={readFieldOptions(field.props.options).findIndex((option) => JSON.stringify(option.value) === JSON.stringify(item.value))} disabled={locked} onChange={(event) => {
                  const option = readFieldOptions(field.props.options)[Number(event.target.value)];
                  updateAt(index, { ...item, value: option?.value });
                }}><option value={-1}>Choose option</option>{readFieldOptions(field.props.options).map((option, optionIndex) => <option key={optionIndex} value={optionIndex}>{option.label}</option>)}</select>
                : <input key={`${item.id}:value`} aria-label="Comparison value" className={control} type={["number", "rating", "range"].includes(field?.type ?? "") ? "number" : field?.type === "date" ? "date" : field?.type === "time" ? "time" : "text"} defaultValue={Array.isArray(item.value) ? JSON.stringify(item.value) : typeof item.value === "string" || typeof item.value === "number" ? item.value : ""} disabled={locked} onBlur={(event) => {
                  const raw = event.target.value;
                  let value: JsonValue = ["number", "rating", "range"].includes(field?.type ?? "") ? raw === "" ? null : Number(raw) : raw;
                  if (["in", "notIn", "containsAny", "containsAll"].includes(item.operator)) {
                    try { const parsed: unknown = JSON.parse(raw); value = Array.isArray(parsed) ? parsed as JsonValue : []; }
                    catch { value = []; }
                  }
                  if (JSON.stringify(value) !== JSON.stringify(item.value)) updateAt(index, { ...item, value });
                }} />)}
              {hasValue && ["in", "notIn", "containsAny", "containsAll"].includes(item.operator) && <small className="rfn:text-editor-muted">Enter a JSON array, for example ["A", "B"].</small>}
              {item.field && !field && <small role="alert">Source field is missing.</small>}
            </>;
          })()}
        </div>)}
    <div className="rfn:flex rfn:gap-2">
      <button type="button" disabled={locked} onClick={() => change({ ...group, conditions: [...group.conditions, newCondition(fields[0]?.fieldName)] })}>+ Condition</button>
      <button type="button" disabled={locked || depth >= 4} onClick={() => change({ ...group, conditions: [...group.conditions, { id: generateId("group"), logic: "and", conditions: [newCondition(fields[0]?.fieldName)] }] })}>+ Group</button>
    </div>
  </div>;
};

export const ConditionProperties = ({ node }: { node: AnyFormNode }) => {
  const { state, updateComponent, conditionOperators } = useBuilder();
  const locked = Boolean(node.locked);
  const fields = flattenNodes(state.schema).map(({ node: candidate }) => candidate)
    .filter((candidate): candidate is FieldNode => candidate.category === "field" && candidate.id !== node.id);
  const rules = node.conditions ?? [];
  const commit = (next: ConditionalRule[]) => updateComponent(node.id, { conditions: next });
  const patch = (id: string, next: Partial<ConditionalRule>) => commit(rules.map((rule) => rule.id === id ? { ...rule, ...next } : rule));
  return <div className="rfn:flex rfn:flex-col rfn:gap-3">
    <strong className="rfn:text-sm">Conditional rules</strong>
    <button type="button" disabled={locked || fields.length === 0} onClick={() => commit([...rules, { id: generateId("condition"), enabled: true, effect: "show", when: { id: generateId("group"), logic: "and", conditions: [newCondition(fields[0]?.fieldName)] } }])}>+ Add conditional rule</button>
    {fields.length === 0 && <small>Add another field to use as a condition source.</small>}
    {rules.map((rule, index) => <section key={rule.id} className="rfn:flex rfn:flex-col rfn:gap-2 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-editor-border rfn:p-3">
      <div className="rfn:flex rfn:justify-between"><strong>Rule {index + 1}</strong><button type="button" disabled={locked} onClick={() => commit(rules.filter((item) => item.id !== rule.id))} aria-label="Remove conditional rule">×</button></div>
      <label className="rfn:flex rfn:gap-2"><input type="checkbox" checked={rule.enabled !== false} disabled={locked} onChange={(event) => patch(rule.id, { enabled: event.target.checked })} /> Enabled</label>
      <GroupEditor group={rule.when} fields={fields} locked={locked} depth={0} operators={conditionOperators}
        change={(when) => patch(rule.id, { when })} />
      <label>Then<select aria-label="Effect" className={control} value={rule.effect} disabled={locked} onChange={(event) => patch(rule.id, { effect: event.target.value as ConditionalRule["effect"] })}>{effects.filter((effect) => node.category === "field" || effect !== "require" && effect !== "optional").map((effect) => <option key={effect} value={effect}>{effect}</option>)}</select></label>
    </section>)}
  </div>;
};
