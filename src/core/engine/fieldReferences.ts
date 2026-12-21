import type { AnyFormNode, CalculationExpression, ConditionGroup, FormSchema, NodeAction, NodeEvents, FormEvents } from "../../types";
import { NodeEngineError } from "./engine.types";
import { getCalculationDependencies } from "../calculations";

export const mapCalculationReferences = (expression: CalculationExpression, oldName: string, newName: string): CalculationExpression => {
  if (expression.type === "field") return expression.field.fieldName === oldName
    ? { ...expression, field: { ...expression.field, fieldName: newName } } : expression;
  if (expression.type === "aggregate") return expression.collection === oldName
    ? { ...expression, collection: newName } : expression;
  if (expression.type === "operation") return { ...expression,
    operands: expression.operands.map((item) => mapCalculationReferences(item, oldName, newName)) };
  if (expression.type === "function") return { ...expression,
    args: expression.args.map((item) => mapCalculationReferences(item, oldName, newName)) };
  return expression;
};

const mapGroup = (group: ConditionGroup, oldName: string, newName: string): ConditionGroup => ({
  ...group,
  conditions: group.conditions.map((condition) => "conditions" in condition
    ? mapGroup(condition, oldName, newName)
    : condition.field === oldName ? { ...condition, field: newName } : condition),
});
const mapAction = (action: NodeAction, oldName: string, newName: string): NodeAction => {
  const payload = action.payload ? { ...action.payload } : undefined;
  if (payload && payload.fieldName === oldName && action.type !== "custom") payload.fieldName = newName;
  if (payload && action.type === "setValues" && payload.values && typeof payload.values === "object" && !Array.isArray(payload.values)) {
    const values = { ...payload.values };
    if (oldName in values) { values[newName] = values[oldName]; delete values[oldName]; }
    payload.values = values;
  }
  return { ...action, payload, when: action.when ? mapGroup(action.when, oldName, newName) : undefined,
    validationScope: action.validationScope?.type === "fields" ? {
      type: "fields", fields: action.validationScope.fields.map((field) => field === oldName ? newName : field),
    } : action.validationScope };
};
const mapEvents = <T extends NodeEvents | FormEvents>(events: T | undefined, oldName: string, newName: string): T | undefined =>
  events ? Object.fromEntries(Object.entries(events).map(([name, actions]) => [name, actions?.map((action) => mapAction(action, oldName, newName))])) as T : undefined;
const actionReferences = (action: NodeAction, names: Set<string>): boolean => {
  if (action.when && groupReferences(action.when, names)) return true;
  if (action.validationScope?.type === "fields" && action.validationScope.fields.some((field) => names.has(field))) return true;
  if (action.type === "custom") return false;
  if (action.payload?.fieldName && typeof action.payload.fieldName === "string" && names.has(action.payload.fieldName)) return true;
  return action.type === "setValues" && action.payload?.values && typeof action.payload.values === "object" &&
    !Array.isArray(action.payload.values) ? Object.keys(action.payload.values).some((field) => names.has(field)) : false;
};
const eventsReference = (events: NodeEvents | FormEvents | undefined, names: Set<string>): boolean =>
  Boolean(events && Object.values(events).some((actions) => actions?.some((action) => actionReferences(action, names))));

export const renameFieldReferences = (schema: FormSchema, oldName: string, newName: string): FormSchema => {
  const map = (node: AnyFormNode): AnyFormNode => {
    const updated = {
      ...node,
      conditions: node.conditions?.map((rule) => ({ ...rule, when: mapGroup(rule.when, oldName, newName) })),
      events: mapEvents(node.events, oldName, newName),
      ...(node.children ? { children: node.children.map(map) } : {}),
    } as AnyFormNode;
    if (updated.category === "field") {
      if (updated.dataSource?.params) updated.dataSource = { ...updated.dataSource,
        params: Object.fromEntries(Object.entries(updated.dataSource.params).map(([key, param]) => [key,
          param.type === "field" && param.field.fieldName === oldName
            ? { ...param, field: { ...param.field, fieldName: newName } } : param])) };
      if (updated.calculation) updated.calculation = { expression:
        mapCalculationReferences(updated.calculation.expression, oldName, newName) };
      updated.validation = updated.validation?.map((rule) =>
        rule.type === "matchesField" && rule.value === oldName ? { ...rule, value: newName } : rule);
    }
    return updated;
  };
  return { ...schema, events: mapEvents(schema.events, oldName, newName), nodes: schema.nodes.map(map) };
};

const groupReferences = (group: ConditionGroup, names: Set<string>): boolean =>
  group.conditions.some((condition) => "conditions" in condition
    ? groupReferences(condition, names) : names.has(condition.field));

export const assertNoDeletedFieldReferences = (schema: FormSchema, removedId: string): void => {
  const removed = (nodes: AnyFormNode[]): AnyFormNode | undefined => {
    for (const node of nodes) {
      if (node.id === removedId) return node;
      const child = removed(node.children ?? []);
      if (child) return child;
    }
  };
  const target = removed(schema.nodes);
  if (!target) return;
  const names = new Set<string>();
  const collect = (node: AnyFormNode) => {
    if (node.category === "field") names.add(node.fieldName);
    if (node.type === "repeater" && node.category === "layout") names.add(String(node.props.fieldName));
    node.children?.forEach(collect);
  };
  collect(target);
  if (!names.size) return;
  const check = (node: AnyFormNode): boolean => {
    if (node.id === removedId) return false;
    if (node.conditions?.some((rule) => groupReferences(rule.when, names))) return true;
    if (eventsReference(node.events, names)) return true;
    if (node.category === "field" && node.validation?.some((rule) => rule.type === "matchesField" && names.has(String(rule.value)))) return true;
    if (node.category === "field" && node.calculation && getCalculationDependencies(node.calculation.expression).some((name) => names.has(name))) return true;
    if (node.category === "field" && node.dataSource?.params && Object.values(node.dataSource.params)
      .some((param) => param.type === "field" && names.has(param.field.fieldName))) return true;
    return Boolean(node.children?.some(check));
  };
  if (eventsReference(schema.events, names) || schema.nodes.some(check)) throw new NodeEngineError("INVALID_UPDATE",
    `Cannot delete this component while other rules reference its fields. Remove those rules first.`);
};
