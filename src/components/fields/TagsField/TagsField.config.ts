import type { ComponentDefinition } from "../../../core/registry";
import { TagsField } from "./TagsField";

export const tagsFieldDefinition: ComponentDefinition = {
  type: "tags", label: "Tags", group: "basic-fields", category: "field", icon: "tags",
  description: "Enter tags by typing and pressing Enter", component: TagsField, defaultValue: [],
  defaultProps: { label: "Tags", placeholder: "Type and press Enter", helpText: "", showLabel: true,
    readOnly: false },
  properties: [
    { key: "label", label: "Label", type: "text", group: "General" },
    { key: "placeholder", label: "Placeholder", type: "text", group: "General" },
    { key: "helpText", label: "Help text", type: "textarea", group: "General" },
    { key: "showLabel", label: "Show label", type: "boolean", group: "Appearance" },
    { key: "readOnly", label: "Read only", type: "boolean", group: "Behavior" },
    { key: "maxTags", label: "Maximum tags", type: "number", min: 1, group: "Behavior" },
    { key: "maxTagLength", label: "Maximum characters per tag", type: "number", min: 1, group: "Behavior" },
  ],
  styleSlots: [{ key: "label", label: "Label" }, { key: "input", label: "Input" },
    { key: "tag", label: "Tag" }, { key: "helpText", label: "Help text" }, { key: "error", label: "Error" }],
  supportedEvents: ["change", "blur", "focus"],
  supportedValidation: ["required", "minSelections", "maxSelections", "custom"],
};
