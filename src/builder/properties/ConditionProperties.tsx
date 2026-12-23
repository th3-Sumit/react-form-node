"use client";

import { GitBranch, Plus, Trash2 } from "lucide-react";
import type { AnyFormNode, Condition, ConditionGroup, ConditionalRule, FieldNode, JsonValue } from "../../types";
import { flattenNodes } from "../../core/engine";
import { getConditionOperatorsForType } from "../../core/conditions";
import type { ConditionOperatorRegistry } from "../../core/conditions";
import { generateId } from "../../generateId";
import { useBuilder } from "../hooks/useBuilder";
import { readFieldOptions } from "../../components/shared/fieldOptions";
import { SearchableFieldSelect } from "./controls/SearchableFieldSelect";

const control = "rfn-condition-control";
const effects = ["show", "hide", "enable", "disable", "require", "optional"] as const;
const effectLabels: Record<(typeof effects)[number], string> = {
  show: "Show component", hide: "Hide component", enable: "Enable component",
  disable: "Disable component", require: "Make required", optional: "Make optional",
};
const newCondition = (field = ""): Condition => ({ id: generateId("condition"), field, operator: "equals", value: "" });

const GroupEditor = ({ group, fields, locked, depth, change, remove, operators }: {
  group: ConditionGroup; fields: FieldNode[]; locked: boolean; depth: number;
  change: (group: ConditionGroup) => void; remove?: () => void;
  operators?: ConditionOperatorRegistry;
}) => {
  const updateAt = (index: number, item: Condition | ConditionGroup) => change({ ...group, conditions: group.conditions.map((current, i) => i === index ? item : current) });
  return <div className="rfn-condition-group" data-nested={depth > 0}>
    <div className="rfn-condition-group-header">
      <span className="rfn-condition-heading">{depth ? "Nested group" : "When"}</span>
      {remove && <button type="button" className="rfn-condition-icon-button" disabled={locked}
        onClick={remove} aria-label="Remove group" title="Remove group"><Trash2 size={15} /></button>}
    </div>
    <label className="rfn-condition-field">
      <span className="rfn-condition-label">Match</span>
      <select aria-label="Group logic" className={control} value={group.logic} disabled={locked} onChange={(event) => change({ ...group, logic: event.target.value as "and" | "or" })}>
        <option value="and">Match all (AND)</option><option value="or">Match any (OR)</option>
      </select>
    </label>
    {group.conditions.map((item, index) => "conditions" in item
      ? <GroupEditor key={item.id ?? index} group={item} fields={fields} locked={locked} depth={depth + 1} operators={operators}
          change={(next) => updateAt(index, next)} remove={group.conditions.length > 1 ? () => change({ ...group, conditions: group.conditions.filter((_, i) => i !== index) }) : undefined} />
      : <div key={item.id ?? index} className="rfn-condition-item">
          <div className="rfn-condition-item-header"><span>Condition {index + 1}</span>
            <button type="button" className="rfn-condition-icon-button" disabled={locked || group.conditions.length <= 1}
              title={group.conditions.length <= 1 ? "A group needs at least one condition" : "Remove condition"}
              onClick={() => change({ ...group, conditions: group.conditions.filter((_, i) => i !== index) })}
              aria-label="Remove condition"><Trash2 size={15} /></button>
          </div>
          <div className="rfn-condition-field"><span className="rfn-condition-label">Field</span>
            <SearchableFieldSelect fields={fields} value={item.field} disabled={locked} onChange={(fieldName) => {
            const field = fields.find((entry) => entry.fieldName === fieldName);
            const operator = getConditionOperatorsForType(field?.type ?? "text", operators)[0]?.type ?? "equals";
            updateAt(index, { ...item, field: fieldName, operator, value: "" });
          }} /></div>
          {(() => { const field = fields.find((entry) => entry.fieldName === item.field);
            const availableOperators = getConditionOperatorsForType(field?.type ?? "text", operators);
            const hasValue = item.operator !== "isEmpty" && item.operator !== "isNotEmpty";
            return <><label className="rfn-condition-field"><span className="rfn-condition-label">Operator</span>
              <select aria-label="Operator" className={control} value={item.operator} disabled={locked} onChange={(event) => {
              const operator = event.target.value as Condition["operator"];
              updateAt(index, { ...item, operator, value: operator === "isEmpty" || operator === "isNotEmpty" ? undefined : "" });
            }}>{availableOperators.map((operator) => <option key={operator.type} value={operator.type}>{operator.label}</option>)}</select></label>
              {hasValue && (["checkbox", "switch"].includes(field?.type ?? "")
                ? <label className="rfn-condition-field"><span className="rfn-condition-label">Value</span><select aria-label="Comparison value" className={control} value={String(item.value ?? "")} disabled={locked} onChange={(event) => updateAt(index, { ...item, value: event.target.value === "true" })}><option value="">Choose value</option><option value="true">True</option><option value="false">False</option></select></label>
                : ["select", "radio"].includes(field?.type ?? "") && field && !["in", "notIn"].includes(item.operator)
                ? <label className="rfn-condition-field"><span className="rfn-condition-label">Value</span><select aria-label="Comparison value" className={control} value={readFieldOptions(field.props.options).findIndex((option) => JSON.stringify(option.value) === JSON.stringify(item.value))} disabled={locked} onChange={(event) => {
                  const option = readFieldOptions(field.props.options)[Number(event.target.value)];
                  updateAt(index, { ...item, value: option?.value });
                }}><option value={-1}>Choose option</option>{readFieldOptions(field.props.options).map((option, optionIndex) => <option key={optionIndex} value={optionIndex}>{option.label}</option>)}</select></label>
                : <label className="rfn-condition-field"><span className="rfn-condition-label">Value</span><input key={`${item.id}:${item.field}:${item.operator}:value`} aria-label="Comparison value" className={control} type={["number", "rating", "range"].includes(field?.type ?? "") ? "number" : field?.type === "date" ? "date" : field?.type === "time" ? "time" : "text"} placeholder="Enter a value" defaultValue={Array.isArray(item.value) ? JSON.stringify(item.value) : typeof item.value === "string" || typeof item.value === "number" ? item.value : ""} disabled={locked} onBlur={(event) => {
                  const raw = event.target.value;
                  let value: JsonValue = ["number", "rating", "range"].includes(field?.type ?? "") ? raw === "" ? null : Number(raw) : raw;
                  if (["in", "notIn", "containsAny", "containsAll"].includes(item.operator)) {
                    try { const parsed: unknown = JSON.parse(raw); value = Array.isArray(parsed) ? parsed as JsonValue : []; }
                    catch { value = []; }
                  }
                  if (JSON.stringify(value) !== JSON.stringify(item.value)) updateAt(index, { ...item, value });
                }} /></label>)}
              {hasValue && ["in", "notIn", "containsAny", "containsAll"].includes(item.operator) && <small className="rfn:text-editor-muted">Enter a JSON array, for example ["A", "B"].</small>}
              {item.field && !field && <small role="alert">Source field is missing.</small>}
            </>;
          })()}
        </div>)}
    <div className="rfn-condition-add-actions">
      <button type="button" className="rfn-condition-add" disabled={locked} onClick={() => change({ ...group, conditions: [...group.conditions, newCondition(fields[0]?.fieldName)] })}><Plus size={14} /> Condition</button>
      <button type="button" className="rfn-condition-add" disabled={locked || depth >= 4} onClick={() => change({ ...group, conditions: [...group.conditions, { id: generateId("group"), logic: "and", conditions: [newCondition(fields[0]?.fieldName)] }] })}><Plus size={14} /> Group</button>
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
  return <div className="rfn-condition-panel">
    <div className="rfn-condition-panel-heading"><GitBranch size={17} /><div><strong>Conditional rules</strong><small>Control when this component appears or changes.</small></div></div>
    <button type="button" className="rfn-condition-new-rule" disabled={locked || fields.length === 0} onClick={() => commit([...rules, { id: generateId("condition"), enabled: true, effect: "show", when: { id: generateId("group"), logic: "and", conditions: [newCondition(fields[0]?.fieldName)] } }])}><Plus size={16} /> Add rule</button>
    {fields.length === 0 && <p className="rfn-condition-empty">Add another field to use as a condition source.</p>}
    {rules.length === 0 && fields.length > 0 && <p className="rfn-condition-empty">No rules yet. Add one to control this component.</p>}
    {rules.map((rule, index) => <section key={rule.id} className="rfn-condition-rule">
      <div className="rfn-condition-rule-header"><strong>Rule {index + 1}</strong><button type="button" className="rfn-condition-icon-button" disabled={locked} onClick={() => commit(rules.filter((item) => item.id !== rule.id))} aria-label="Remove conditional rule" title="Remove rule"><Trash2 size={15} /></button></div>
      <label className="rfn-condition-enabled"><input type="checkbox" checked={rule.enabled !== false} disabled={locked} onChange={(event) => patch(rule.id, { enabled: event.target.checked })} /> Enabled</label>
      <GroupEditor group={rule.when} fields={fields} locked={locked} depth={0} operators={conditionOperators}
        change={(when) => patch(rule.id, { when })} />
      <label className="rfn-condition-field rfn-condition-effect"><span className="rfn-condition-label">Then</span><select aria-label="Effect" className={control} value={rule.effect} disabled={locked} onChange={(event) => patch(rule.id, { effect: event.target.value as ConditionalRule["effect"] })}>{effects.filter((effect) => node.category === "field" || effect !== "require" && effect !== "optional").map((effect) => <option key={effect} value={effect}>{effectLabels[effect]}</option>)}</select></label>
    </section>)}
  </div>;
};
