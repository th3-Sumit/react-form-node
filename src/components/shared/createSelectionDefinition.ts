import type { ComponentDefinition, PropertyDefinition } from "../../core/registry";
import type { JsonValue } from "../../types";
import { SelectionField } from "./SelectionField";

interface SelectionOptions {
  type: string;
  label: string;
  icon: string;
  defaultValue: JsonValue;
  extraProps?: Record<string, JsonValue>;
  properties?: PropertyDefinition[];
}

export const createSelectionDefinition = ({ type, label, icon, defaultValue, extraProps = {}, properties = [] }: SelectionOptions): ComponentDefinition => ({
  type, label, icon, group: "selection-fields", category: "field", component: SelectionField, defaultValue,
  description: `${label} control`,
  defaultProps: {
    label, helpText: "", showLabel: true, readOnly: false,
    ...(type === "checkbox" || type === "switch" ? {} : { options: [
      { id: "option-1", label: "First option", value: "first" },
      { id: "option-2", label: "Second option", value: "second" },
    ] }),
    ...(type === "radio" || type === "checkboxGroup" ? { orientation: "vertical" } : {}),
    ...extraProps,
  },
  properties: [
    { key: "label", label: "Label", type: "text", group: "General" },
    { key: "helpText", label: "Help Text", type: "textarea", group: "General" },
    { key: "showLabel", label: "Show Label", type: "boolean", group: "Appearance" },
    { key: "readOnly", label: "Read Only", type: "boolean", group: "Behavior" },
    ...(type === "checkbox" || type === "switch" ? [] : [{ key: "options", label: "Options", type: "options" as const, group: "General" }]),
    ...(type === "radio" || type === "checkboxGroup" ? [{ key: "orientation", label: "Option layout", type: "select" as const,
      options: [{ label: "One row", value: "horizontal" }, { label: "One column", value: "vertical" }],
      description: "Choose how the options are arranged. Rows wrap on narrow screens.", group: "Appearance", responsive: true }] : []),
    ...properties,
  ],
  styleSlots: [
    { key: "label", label: "Label" },
    ...(type === "switch" ? [{ key: "track", label: "Track" }, { key: "thumb", label: "Thumb" }, { key: "stateLabel", label: "State label" }] :
      type === "checkbox" ? [{ key: "control", label: "Control" }, { key: "optionLabel", label: "Option label" }] :
      type === "select" || type === "multiSelect" ? [{ key: "input", label: "Select" }] : [
      { key: "option", label: "Option" }, { key: "optionControl", label: "Option control" }, { key: "optionLabel", label: "Option label" },
    ]),
    { key: "helpText", label: "Help Text" }, { key: "error", label: "Error" },
  ],
  supportedEvents: ["change", "blur", "focus"],
  supportedValidation: ["required", "custom"],
});
