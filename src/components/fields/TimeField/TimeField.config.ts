import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { TimeField } from "./TimeField";

export const timeFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "time", label: "Time Picker", group: "date-time", icon: "clock", defaultValue: "",
    properties: [{ key: "minTime", label: "Minimum time", type: "text", group: "Behavior" }, { key: "maxTime", label: "Maximum time", type: "text", group: "Behavior" }, { key: "step", label: "Step (seconds)", type: "number", min: 1, group: "Behavior" }],
    validation: ["required", "custom"], defaultProps: {},
  }),
  component: TimeField,
  supportedValidation: ["required","time","minTime","maxTime","custom"],
};
