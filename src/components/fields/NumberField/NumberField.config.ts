import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { NumberField } from "./NumberField";

export const numberFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "number", label: "Number Field", group: "basic-fields", icon: "hash", defaultValue: null,
    properties: [{ key: "min", label: "Minimum", type: "number", group: "Behavior" }, { key: "max", label: "Maximum", type: "number", group: "Behavior" }, { key: "step", label: "Step", type: "number", min: 0, group: "Behavior" }],
    validation: ["required", "min", "max", "custom"], defaultProps: {},
  }),
  component: NumberField,
  supportedValidation: ["required","min","max","integer","matchesField","custom"],
};
