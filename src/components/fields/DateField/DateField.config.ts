import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { DateField } from "./DateField";
import { dateFormatProperty, formatDateValue } from "../../shared/formatDateValue";

export const dateFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "date", label: "Date Picker", group: "date-time", icon: "calendar-days", defaultValue: "",
    properties: [dateFormatProperty, { key: "minDate", label: "Minimum date", type: "text", group: "Behavior" }, { key: "maxDate", label: "Maximum date", type: "text", group: "Behavior" }],
    validation: ["required", "custom"], defaultProps: {},
  }),
  component: DateField,
  formatValue: ({ node, value }: { node: { props: Record<string, unknown> }; value: unknown }) => typeof value === "string" ? formatDateValue(value, node.props.displayFormat) : "",
  supportedValidation: ["required","date","minDate","maxDate","custom"],
};
