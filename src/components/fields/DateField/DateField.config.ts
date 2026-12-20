import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { DateField } from "./DateField";

export const dateFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "date", label: "Date Picker", group: "date-time", icon: "calendar-days", defaultValue: "",
    properties: [{ key: "minDate", label: "Minimum date", type: "text", group: "Behavior" }, { key: "maxDate", label: "Maximum date", type: "text", group: "Behavior" }],
    validation: ["required", "custom"], defaultProps: {},
  }),
  component: DateField,
  supportedValidation: ["required","date","minDate","maxDate","custom"],
};
