import type { ComponentDefinition, ComponentGroup, PropertyDefinition } from "../../core/registry";
import type { JsonValue } from "../../types";
import { BasicInputField } from "./BasicInputField";

interface BasicFieldOptions {
  type: string;
  label: string;
  group: ComponentGroup;
  icon: string;
  defaultValue: JsonValue;
  properties?: PropertyDefinition[];
  validation?: string[];
  defaultProps?: Record<string, JsonValue>;
}

export const createBasicFieldDefinition = ({
  type, label, group, icon, defaultValue, properties = [], validation = ["required", "custom"], defaultProps = {},
}: BasicFieldOptions): ComponentDefinition => ({
  type, label, group, icon, category: "field", component: BasicInputField, defaultValue,
  description: `${label} input`,
  defaultProps: {
    label,
    placeholder: "",
    helpText: "",
    showLabel: true,
    readOnly: false,
    ...defaultProps,
  },
  properties: [
    { key: "label", label: "Label", type: "text", group: "General" },
    { key: "placeholder", label: "Placeholder", type: "text", group: "General" },
    { key: "helpText", label: "Help Text", type: "textarea", group: "General" },
    { key: "showLabel", label: "Show Label", type: "boolean", group: "Appearance" },
    { key: "readOnly", label: "Read Only", type: "boolean", group: "Behavior" },
    ...properties,
  ],
  styleSlots: [
    { key: "label", label: "Label" },
    { key: "input", label: "Input" },
    { key: "helpText", label: "Help Text" },
    { key: "error", label: "Error" },
    ...(type === "password" ? [{ key: "toggleButton", label: "Visibility toggle" }] : []),
    ...(type === "password" || type === "search" ? [{ key: "icon", label: "Icon" }] : []),
    ...(type === "textarea" ? [{ key: "counter", label: "Character count" }] : []),
  ],
  supportedEvents: ["change", "blur", "focus"],
  supportedValidation: validation,
});
