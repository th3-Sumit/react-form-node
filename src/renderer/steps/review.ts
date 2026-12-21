import type { AnyFormNode, DeviceType, FieldNode, FormValues, JsonValue, LayoutNode } from "../../types";
import type { ResolvedFormState } from "../../core/runtime";
import { resolveConditionalState } from "../../core/conditions";
import type { ConditionOperatorRegistry } from "../../core/conditions";
import { resolveResponsiveVisibility } from "../../core/responsive";

export interface ReviewEntry { key: string; label: string; value: string;
  rawValue?: JsonValue; node: AnyFormNode }

const sensitive = new Set(["password", "otp", "hidden"]);

export const formatReviewValue = (node: AnyFormNode, value: JsonValue | undefined): string => {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) return value.map((item) => formatReviewValue(node, item)).join(", ") || "—";
  if (typeof value === "object") {
    if (typeof value.name === "string") return value.name;
    if (typeof value.fileName === "string") return value.fileName;
    if (node.type === "dateRange") return [value.start, value.end].filter(Boolean).join(" – ") || "—";
    return Object.values(value).filter((item) => typeof item !== "object").map(String).join(", ") || "—";
  }
  const options = Array.isArray(node.props.options) ? node.props.options : [];
  const option = options.find((item) => item && typeof item === "object" && !Array.isArray(item) && item.value === value);
  if (option && typeof option === "object" && !Array.isArray(option) && typeof option.label === "string") return option.label;
  return String(value);
};

export const getReviewEntries = (step: LayoutNode, values: FormValues, runtime: ResolvedFormState,
  device: DeviceType = "mobile", operators?: ConditionOperatorRegistry): ReviewEntry[] => {
  const entries: ReviewEntry[] = [];
  const fields = new Map(runtime.fields.filter((state) => state.node.category === "field")
    .map((state) => [state.node.category === "field" ? state.node.fieldName : "", state.node as FieldNode]));
  const walk = (nodes: AnyFormNode[], record?: Record<string, JsonValue>, prefix = "",
    parentHidden = false, parentDisabled = false) => {
    for (const node of nodes) {
      const condition = record ? resolveConditionalState(node, { ...values, ...record }, fields, operators) : null;
      const hidden = parentHidden || (record ? resolveResponsiveVisibility(node.hidden, node.responsive, device) ||
        condition?.visible === false : runtime.nodes.get(node.id)?.hidden === true);
      const disabled = parentDisabled || (record ? Boolean(node.disabled) || condition?.enabled === false
        : runtime.nodes.get(node.id)?.disabled === true);
      if (node.type === "repeater" && node.category === "layout") {
        const collection = String(node.props.fieldName ?? "items");
        const rows = values[collection];
        if (!hidden && !disabled && Array.isArray(rows)) rows.forEach((item, index) => {
          if (item && typeof item === "object" && !Array.isArray(item)) {
            const collect = (children: AnyFormNode[]) => children.forEach((child) => {
              if (child.category === "field") fields.set(child.fieldName, child);
              if (child.children) collect(child.children);
            });
            collect(node.children);
            walk(node.children, item, `${String(node.props.label ?? node.name ?? collection)} ${index + 1} · `);
          }
        });
        continue;
      }
      if (node.category === "field" && !sensitive.has(node.type) && node.props.excludeFromReview !== true &&
        (record ? !hidden && !disabled : runtime.fields.find((state) => state.node.id === node.id)?.shouldSubmit)) {
        const rawValue = record ? record[node.fieldName] : values[node.fieldName];
        entries.push({ key: `${prefix}${node.id}`, label: `${prefix}${String(node.props.label ?? node.name ?? node.fieldName)}`,
          value: formatReviewValue(node, rawValue), rawValue, node });
      }
      if (node.children) walk(node.children, record, prefix, hidden, disabled);
    }
  };
  walk(step.children);
  return entries;
};
