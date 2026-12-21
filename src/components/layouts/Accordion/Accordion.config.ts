import type { ComponentDefinition } from "../../../core/registry";
import { Accordion, AccordionItem } from "./Accordion";

export const accordionDefinition: ComponentDefinition = {
  type: "accordion", label: "Accordion", category: "layout", group: "layouts", component: Accordion, icon: "list-collapse",
  defaultProps: { multiple: true, defaultExpandedIds: [] },
  properties: [{ key: "multiple", label: "Allow multiple open items", type: "boolean", group: "Behavior" }],
  styleSlots: [{ key: "item", label: "Item" }, { key: "header", label: "Header" },
    { key: "expandedHeader", label: "Expanded header" }, { key: "content", label: "Content" },
    { key: "icon", label: "Icon" }],
  nesting: { allowedTypes: ["accordionItem"] },
};
export const accordionItemDefinition: ComponentDefinition = {
  type: "accordionItem", label: "Accordion Item", category: "layout", group: "layouts", component: AccordionItem, icon: "square",
  defaultProps: { label: "New item" },
  properties: [{ key: "label", label: "Item title", type: "text", group: "General" }],
  nesting: { allowedCategories: ["field", "content", "layout", "action"] },
};
