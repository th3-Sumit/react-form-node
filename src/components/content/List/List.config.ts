import type { ComponentDefinition } from "../../../core/registry";
import { List } from "./List";

export const listDefinition: ComponentDefinition = {
  type: "list", label: "List", category: "content", group: "content", icon: "list",
  component: List, defaultProps: { items: ["First item", "Second item"], ordered: false }, properties: [{ key: "items", label: "Items", type: "array" }, { key: "ordered", label: "Numbered list", type: "boolean" }], styleSlots: [{ key: "item", label: "Item" }],
};
