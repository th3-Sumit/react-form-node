import type { ComponentDefinition } from "../../../core/registry";
import { RatingField } from "./RatingField";

export const ratingFieldDefinition: ComponentDefinition = {
  type: "rating", category: "field", group: "advanced-fields", label: "Rating", icon: "star",
  component: RatingField, defaultValue: null,
  defaultProps: { label: "Rating", helpText: "", showLabel: true, readOnly: false, maxRating: 5, allowClear: true, showValue: true },
  properties: [
    { key: "label", label: "Label", type: "text" }, { key: "helpText", label: "Help text", type: "textarea" },
    { key: "maxRating", label: "Maximum rating", type: "number", min: 1, max: 10 },
    { key: "allowClear", label: "Allow clear", type: "boolean" }, { key: "showValue", label: "Show value", type: "boolean" },
  ],
  styleSlots: [{ key: "label", label: "Label" }, { key: "icon", label: "Icon" }, { key: "activeIcon", label: "Active icon" }, { key: "inactiveIcon", label: "Inactive icon" }, { key: "value", label: "Value" }, { key: "helpText", label: "Help text" }, { key: "error", label: "Error" }],
  supportedEvents: ["change", "blur", "focus"], supportedValidation: ["required", "min", "max", "integer", "custom"],
};
