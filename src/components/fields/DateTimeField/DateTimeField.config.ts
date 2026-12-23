import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { DateTimeField } from "./DateTimeField";
import { dateFormatProperty, formatDateValue } from "../../shared/formatDateValue";

export const datetimeFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "datetime", label: "Date and Time", group: "date-time", icon: "calendar-clock", defaultValue: "",
    properties: [dateFormatProperty],
    validation: ["required", "custom"], defaultProps: {},
  }),
  component: DateTimeField,
  formatValue: ({ node, value }: { node: { props: Record<string, unknown> }; value: unknown }) => typeof value === "string" ? formatDateValue(value, node.props.displayFormat) : "",
  supportedValidation: ["required","dateTime","minDateTime","maxDateTime","custom"],
};
