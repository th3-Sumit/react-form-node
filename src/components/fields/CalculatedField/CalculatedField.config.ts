import type { ComponentDefinition } from "../../../core/registry";
import { CalculatedField } from "./CalculatedField";

export const calculatedFieldDefinition: ComponentDefinition = {
  type: "calculated", label: "Calculated Field", group: "advanced-fields", icon: "calculator",
  category: "field", component: CalculatedField, defaultValue: null,
  defaultProps: { label: "Calculated value", precision: 2, prefix: "", suffix: "", displayMode: "input" },
  properties: [
    { key: "label", label: "Label", type: "text", group: "General" },
    { key: "precision", label: "Decimal places", type: "number", min: 0, max: 10, group: "Appearance" },
    { key: "prefix", label: "Prefix", type: "text", group: "Appearance" },
    { key: "suffix", label: "Suffix", type: "text", group: "Appearance" },
    { key: "displayMode", label: "Display", type: "select", options: [
      { label: "Input", value: "input" }, { label: "Text", value: "text" } ], group: "Appearance" },
  ],
};
