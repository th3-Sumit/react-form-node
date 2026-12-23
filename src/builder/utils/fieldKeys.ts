import type { AnyFormNode, FormSchema } from "../../types";
import { flattenNodes } from "../../core/engine";

export const fieldKeyFromLabel = (label: string): string => {
  const key = label.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return key && /^[a-z]/.test(key) ? key : `field${key ? `_${key}` : ""}`;
};

export const uniqueFieldKey = (schema: FormSchema, label: string, excludeNodeId?: string): string => {
  const used = new Set(flattenNodes(schema).flatMap(({ node }) => {
    if (node.id === excludeNodeId) return [];
    if (node.category === "field") return [node.fieldName];
    if (node.type === "repeater") return [String(node.props.fieldName ?? "items")];
    return [];
  }));
  const base = fieldKeyFromLabel(label);
  let key = base;
  for (let suffix = 1; used.has(key); suffix++) key = `${base}${suffix}`;
  return key;
};

export const isLabelDerivedKey = (key: string, label: string): boolean => {
  const base = fieldKeyFromLabel(label);
  return key === base || new RegExp(`^${base}[1-9][0-9]*$`).test(key);
};

/** Give newly inserted layout children readable, unique keys as well. */
export const assignReadableKeys = (schema: FormSchema, node: AnyFormNode): AnyFormNode => {
  const used = new Set(flattenNodes(schema).flatMap(({ node: existing }) =>
    existing.category === "field" ? [existing.fieldName] :
      existing.type === "repeater" ? [String(existing.props.fieldName ?? "items")] : []));
  const unique = (label: string) => {
    const base = fieldKeyFromLabel(label);
    let key = base;
    for (let suffix = 1; used.has(key); suffix++) key = `${base}${suffix}`;
    used.add(key);
    return key;
  };
  const visit = (current: AnyFormNode): AnyFormNode => {
    const children = current.children?.map(visit);
    if (current.category === "field") {
      return { ...current, fieldName: unique(String(current.props.label ?? current.name ?? current.type)), children };
    }
    if (current.type === "repeater" && current.category === "layout") {
      return { ...current, props: { ...current.props, fieldName: unique(String(current.props.label ?? "Items")) }, children: children ?? [] };
    }
    return children ? { ...current, children } : current;
  };
  return visit(node);
};
