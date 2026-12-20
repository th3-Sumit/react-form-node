import type {
  ComponentDefinition,
} from "../../../core/registry/registry.types";

import { TextField } from "./TextField";

export const textFieldDefinition: ComponentDefinition = {
  type: "text",

  group: "basic-fields",

  category: "field",

  label: "Text Field",

  description: "Single-line text input",

  icon: "text-cursor-input",

  component: TextField,

  defaultValue: "",

  defaultProps: {
    label: "Text Field",
    placeholder: "Enter text",
    helpText: "",
    showLabel: true,
    readOnly: false,
  },

  defaultStyles: {
    root: {
      width: "100%",
    },

    slots: {
      label: {
        fontSize: 14,
        fontWeight: 500,
      },

      input: {
        padding: "10px 12px",
        borderRadius: 6,
        borderColor: "#d1d5db",
      },

      helpText: {
        fontSize: 12,
        color: "#6b7280",
      },

      error: {
        fontSize: 12,
        color: "#dc2626",
      },
    },
  },

  properties: [
    {
      key: "label",
      label: "Label",
      type: "text",
      group: "General",
    },
    {
      key: "placeholder",
      label: "Placeholder",
      type: "text",
      group: "General",
    },
    {
      key: "helpText",
      label: "Help Text",
      type: "textarea",
      group: "General",
    },
    {
      key: "showLabel",
      label: "Show Label",
      type: "boolean",
      group: "Appearance",
    },
    {
      key: "readOnly",
      label: "Read Only",
      type: "boolean",
      group: "Behavior",
    },
    {
      key: "maxLength",
      label: "Maximum Length",
      type: "number",
      min: 1,
      group: "Behavior",
    },
    { key: "autoComplete", label: "Autocomplete", type: "text", group: "Behavior" },
  ],

  styleSlots: [
    {
      key: "label",
      label: "Label",
    },
    {
      key: "input",
      label: "Input",
    },
    {
      key: "helpText",
      label: "Help Text",
    },
    {
      key: "error",
      label: "Error Message",
    },
  ],

  supportedValidation: [
    "required",
    "minLength",
    "maxLength",
    "length",
    "pattern",
    "matchesField",
    "custom",
  ],

  supportedEvents: [
    "change",
    "blur",
    "focus",
  ],
};
