import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { DateTimeField } from "./DateTimeField";

export const datetimeFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "datetime", label: "Date and Time", group: "date-time", icon: "calendar-clock", defaultValue: "",
    properties: [],
    validation: ["required", "custom"], defaultProps: {},
  }),
  component: DateTimeField,
  supportedValidation: ["required","dateTime","minDateTime","maxDateTime","custom"],
};
