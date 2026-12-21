import type { ComponentDefinition } from "../../../core/registry";
import { Repeater } from "./Repeater";

export const repeaterDefinition: ComponentDefinition = {
  type: "repeater", label: "Repeatable Group", category: "layout", group: "layouts", icon: "step",
  component: Repeater,
  defaultProps: { fieldName: "items", label: "Repeatable group", itemLabel: "Item", minItems: 1, maxItems: 10,
    initialItems: 1, addLabel: "Add item", removeLabel: "Remove", allowAdd: true, allowRemove: true, allowReorder: true },
  properties: [
    { key: "fieldName", label: "Collection field name", type: "text", group: "General" },
    { key: "label", label: "Label", type: "text", group: "General" },
    { key: "itemLabel", label: "Item label", type: "text", group: "General" },
    { key: "description", label: "Description", type: "textarea", group: "General" },
    { key: "minItems", label: "Minimum records", type: "number", min: 0, group: "Behavior" },
    { key: "maxItems", label: "Maximum records", type: "number", min: 1, group: "Behavior" },
    { key: "initialItems", label: "Initial records", type: "number", min: 0, group: "Behavior" },
    { key: "addLabel", label: "Add label", type: "text", group: "Appearance" },
    { key: "removeLabel", label: "Remove label", type: "text", group: "Appearance" },
    { key: "allowAdd", label: "Allow add", type: "boolean", group: "Behavior" },
    { key: "allowRemove", label: "Allow remove", type: "boolean", group: "Behavior" },
    { key: "allowReorder", label: "Allow reorder", type: "boolean", group: "Behavior" },
  ],
  nesting: { allowedCategories: ["field", "content", "layout", "action"] },
};
