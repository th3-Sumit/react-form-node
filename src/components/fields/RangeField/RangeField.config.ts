import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { RangeField } from "./RangeField";

export const rangeFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "range", label: "Range Slider", group: "advanced-fields", icon: "sliders-horizontal", defaultValue: 50,
    properties: [{ key: "min", label: "Minimum", type: "number", group: "Behavior" }, { key: "max", label: "Maximum", type: "number", group: "Behavior" }, { key: "step", label: "Step", type: "number", min: 0, group: "Behavior" }, { key: "showValue", label: "Show value", type: "boolean", group: "Appearance" }],
    validation: ["required", "min", "max", "custom"], defaultProps: { min: 0, max: 100, step: 1, showValue: true },
  }),
  component: RangeField,
  supportedValidation: ["required","min","max","custom"],
};
