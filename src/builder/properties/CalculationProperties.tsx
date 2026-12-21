"use client";

import type { CalculationExpression, FieldNode, FormValues } from "../../types";
import { flattenNodes } from "../../core/engine";
import { evaluateExpression, getCalculationDependencies } from "../../core/calculations";
import type { CalculationFunctionRegistry } from "../../core/calculations";
import { getInitialValues } from "../../renderer/utils/getInitialValues";
import { useBuilder } from "../hooks/useBuilder";

const literal = (): CalculationExpression => ({ type: "literal", value: 0 });
const controlClass = "rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface";

const ExpressionEditor = ({ value, onChange, fields, collections, scope, functions, depth = 0 }: {
  value: CalculationExpression;
  onChange: (value: CalculationExpression) => void;
  fields: string[];
  collections: string[];
  scope: "root" | "record";
  functions?: CalculationFunctionRegistry;
  depth?: number;
}) => {
  const children = value.type === "operation" ? value.operands : value.type === "function" ? value.args : null;
  const updateChild = (index: number, next: CalculationExpression) => {
    if (!children) return;
    const updated = children.map((child, position) => position === index ? next : child);
    if (value.type === "operation") onChange({ ...value, operands: updated });
    else if (value.type === "function") onChange({ ...value, args: updated });
  };
  const removeChild = (index: number) => {
    if (value.type === "operation") onChange({ ...value,
      operands: value.operands.filter((_, position) => position !== index) });
  };
  return <div style={{ display: "grid", gap: 8, padding: 10, border: "1px solid var(--rfn-editor-border)", borderRadius: 8 }}>
    <select aria-label="Expression type" className={controlClass} value={value.type} disabled={depth >= 5}
      onChange={(event) => {
        const kind = event.target.value;
        onChange(kind === "field" && fields.length ? { type: "field", field: { scope, fieldName: fields[0] } }
          : kind === "operation" ? { type: "operation", operator: "add", operands: [literal(), literal()] }
          : kind === "function" ? { type: "function", name: "sum", args: [literal()] }
          : kind === "aggregate" && collections.length ? { type: "aggregate", name: "count", collection: collections[0] }
          : literal());
      }}>
      <option value="literal">Number</option>
      {fields.length > 0 && <option value="field">Field</option>}
      <option value="operation">Operation</option><option value="function">Function</option>
      {collections.length > 0 && <option value="aggregate">Collection</option>}
    </select>
    {value.type === "literal" && <input type="number" aria-label="Number" className={controlClass}
      value={typeof value.value === "number" ? value.value : 0}
      onChange={(event) => onChange({ type: "literal", value: Number(event.target.value) })} />}
    {value.type === "field" && <select aria-label="Field" className={controlClass} value={value.field.fieldName}
      onChange={(event) => onChange({ type: "field", field: { scope, fieldName: event.target.value } })}>
      {fields.map((name) => <option key={name} value={name}>{name}</option>)}
    </select>}
    {value.type === "aggregate" && <>
      <select aria-label="Aggregate" className={controlClass} value={value.name}
        onChange={(event) => onChange({ ...value, name: event.target.value as typeof value.name,
          fieldName: event.target.value === "count" ? undefined : value.fieldName ?? "value" })}>
        {["count", "sum", "average", "min", "max"].map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
      <select aria-label="Collection" className={controlClass} value={value.collection}
        onChange={(event) => onChange({ ...value, collection: event.target.value })}>
        {collections.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
      {value.name !== "count" && <input aria-label="Record field name" className={controlClass} value={value.fieldName ?? ""}
        onChange={(event) => onChange({ ...value, fieldName: event.target.value })} />}
    </>}
    {value.type === "operation" && <select aria-label="Operator" className={controlClass} value={value.operator}
      onChange={(event) => onChange({ ...value, operator: event.target.value as typeof value.operator,
        operands: event.target.value === "modulo" ? value.operands.slice(0, 2) : value.operands })}>
      {["add", "subtract", "multiply", "divide", "modulo"].map((name) => <option key={name} value={name}>{name}</option>)}
    </select>}
    {value.type === "function" && <select aria-label="Function" className={controlClass} value={value.name}
      onChange={(event) => {
        const name = event.target.value as typeof value.name;
        const count = functions?.get(name)?.minArgs ?? (name === "clamp" ? 3 : ["round", "floor", "ceil", "abs"].includes(name) ? 1 : value.args.length);
        onChange({ ...value, name, args: Array.from({ length: count }, (_, index) => value.args[index] ?? literal()) });
      }}>
      {["sum", "average", "min", "max", "round", "floor", "ceil", "abs", "clamp"].map((name) => <option key={name} value={name}>{name}</option>)}
      {functions?.getAll().map((item) => <option key={item.name} value={item.name}>{item.label}</option>)}
    </select>}
    {children?.map((child, index) => <div key={index} style={{ display: "grid", gap: 4 }}>
      <span>Operand {index + 1}</span>
      <ExpressionEditor value={child} onChange={(next) => updateChild(index, next)} fields={fields} collections={collections}
        scope={scope} functions={functions} depth={depth + 1} />
      {value.type === "operation" && children.length > 2 && <button type="button"
        onClick={() => removeChild(index)}>Remove operand</button>}
    </div>)}
    {children && depth < 5 && value.type === "operation" && value.operator !== "modulo" && children.length < 10 &&
      <button type="button" onClick={() => onChange({ ...value, operands: [...value.operands, literal()] })}>Add operand</button>}
    {children && depth < 5 && value.type === "function" &&
      (["sum", "average", "min", "max"].includes(value.name) || Boolean(functions?.get(value.name))) &&
      children.length < Math.min(10, functions?.get(value.name)?.maxArgs ?? 10) &&
      <button type="button" onClick={() => onChange({ ...value, args: [...value.args, literal()] })}>Add argument</button>}
  </div>;
};

export const CalculationProperties = ({ node }: { node: FieldNode }) => {
  const { state, updateComponent, calculationFunctions } = useBuilder();
  const flattened = flattenNodes(state.schema);
  const path = flattened.find(({ node: item }) => item.id === node.id)?.path ?? [];
  const repeater = flattened.find(({ node: item }) => item.type === "repeater" && path.includes(item.id));
  const scope = repeater ? "record" : "root";
  const fields = flattened.filter(({ node: item, path: itemPath }) => item.category === "field" && item.id !== node.id &&
    (repeater ? itemPath.includes(repeater.node.id) : !itemPath.some((id) =>
      flattened.some(({ node: parent }) => parent.id === id && parent.type === "repeater"))))
    .map(({ node: item }) => item.category === "field" ? item.fieldName : "");
  const collections = scope === "record" ? [] : flattened.filter(({ node: item }) => item.type === "repeater" && item.category === "layout")
    .map(({ node: item }) => String(item.props.fieldName));
  const expression = node.calculation?.expression ?? literal();
  let preview: string;
  try {
    const initial = getInitialValues(state.schema);
    const records = repeater ? initial[String(repeater.node.props.fieldName)] : undefined;
    const record = Array.isArray(records) && records[0] && typeof records[0] === "object" && !Array.isArray(records[0])
      ? records[0] as FormValues : undefined;
    preview = String(evaluateExpression(expression, initial, 0, { count: 0 }, record, calculationFunctions));
  }
  catch (error) { preview = error instanceof Error ? error.message : "Invalid calculation"; }
  return <section style={{ display: "grid", gap: 10 }}>
    <h4 style={{ margin: 0 }}>Calculation</h4>
    <ExpressionEditor value={expression} fields={fields} collections={collections} scope={scope}
      functions={calculationFunctions}
      onChange={(next) => updateComponent(node.id, { calculation: { expression: next } })} />
    <small>Dependencies: {getCalculationDependencies(expression).join(", ") || "none"}</small>
    <output>Preview: {preview}</output>
  </section>;
};
