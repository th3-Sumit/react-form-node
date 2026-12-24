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

export interface DeletedFieldReference {
  nodeId: string | null;
  section: "conditions" | "actions" | "validation" | "calculation" | "dataSource";
  detail: string;
  fieldName: string;
  event?: string;
}

const referencedFields = (group: ConditionGroup, names: Set<string>): string[] =>
  group.conditions.flatMap((condition) => "conditions" in condition
    ? referencedFields(condition, names) : names.has(condition.field) ? [condition.field] : []);

export const getDeletedFieldReferences = (schema: FormSchema, removedId: string): DeletedFieldReference[] => {
  const find = (nodes: AnyFormNode[]): AnyFormNode | undefined => {
    for (const node of nodes) {
      if (node.id === removedId) return node;
      const child = find(node.children ?? []);
      if (child) return child;
    }
  };
  const target = find(schema.nodes);
  if (!target) return [];
  const names = new Set<string>();
  const removedIds = new Set<string>();
  const collect = (node: AnyFormNode) => {
    removedIds.add(node.id);
    if (node.category === "field") names.add(node.fieldName);
    if (node.type === "repeater" && node.category === "layout") names.add(String(node.props.fieldName));
    node.children?.forEach(collect);
  };
  collect(target);
  if (!names.size) return [];
  const references: DeletedFieldReference[] = [];
  const add = (nodeId: string | null, section: DeletedFieldReference["section"], detail: string, fieldName: string) => {
    references.push({ nodeId, section, detail, fieldName });
  };
  const checkEvents = (events: NodeEvents | FormEvents | undefined, nodeId: string | null) => {
    if (!events) return;
    for (const [event, actions] of Object.entries(events)) {
      actions?.forEach((action, index) => {
        const fields = new Set<string>();
        if (action.when) referencedFields(action.when, names).forEach((field) => fields.add(field));
        if (action.validationScope?.type === "fields") action.validationScope.fields.filter((field) => names.has(field)).forEach((field) => fields.add(field));
        if (action.type !== "custom") {
          const field = action.payload?.fieldName;
          if (typeof field === "string" && names.has(field)) fields.add(field);
          if (action.type === "setValues" && action.payload?.values && typeof action.payload.values === "object" && !Array.isArray(action.payload.values))
            Object.keys(action.payload.values).filter((name) => names.has(name)).forEach((name) => fields.add(name));
        }
        fields.forEach((field) => references.push({ nodeId, section: "actions", detail: `${event} event · action ${index + 1} (${action.type})`, fieldName: field, event }));
      });
    }
  };
  checkEvents(schema.events, null);
  const checkNode = (node: AnyFormNode) => {
    if (removedIds.has(node.id)) return;
    node.conditions?.forEach((rule, index) => {
      new Set(referencedFields(rule.when, names)).forEach((field) => add(node.id, "conditions", `Rule ${index + 1}`, field));
    });
    checkEvents(node.events, node.id);
    if (node.category === "field") {
      node.validation?.forEach((rule, index) => {
        if (rule.type === "matchesField" && names.has(String(rule.value))) add(node.id, "validation", `Rule ${index + 1} (matches field)`, String(rule.value));
      });
      if (node.calculation) getCalculationDependencies(node.calculation.expression)
        .filter((name) => names.has(name)).forEach((name) => add(node.id, "calculation", "Calculated value", name));
      if (node.dataSource?.params) Object.entries(node.dataSource.params).forEach(([parameter, value]) => {
        if (value.type === "field" && names.has(value.field.fieldName)) add(node.id, "dataSource", `Parameter ${parameter}`, value.field.fieldName);
      });
    }
    node.children?.forEach(checkNode);
  };
  schema.nodes.forEach(checkNode);
  return references;
};

export const assertNoDeletedFieldReferences = (schema: FormSchema, removedId: string): void => {
  if (getDeletedFieldReferences(schema, removedId).length) throw new NodeEngineError("INVALID_UPDATE",
    `Cannot delete this component while other rules reference its fields. Remove those rules first.`);
};
