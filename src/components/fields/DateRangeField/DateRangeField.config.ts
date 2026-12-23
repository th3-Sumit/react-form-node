import type { ComponentDefinition } from "../../../core/registry";
import { DateRangeField } from "./DateRangeField";
import { dateFormatProperty, formatDateValue } from "../../shared/formatDateValue";

export const dateRangeFieldDefinition: ComponentDefinition = {
  type: "dateRange", category: "field", group: "date-time", label: "Date Range", icon: "calendar-range",
  component: DateRangeField, defaultValue: { start: "", end: "" },
  formatValue: ({ node, value }) => value && typeof value === "object" && !Array.isArray(value)
    ? [value.start, value.end].filter((part): part is string => typeof part === "string" && Boolean(part))
      .map((part) => formatDateValue(part, node.props.displayFormat)).join(" – ") : "",
  defaultProps: { label: "Date Range", startLabel: "Start", endLabel: "End", helpText: "", showLabel: true, readOnly: false, orientation: "horizontal" },
  properties: [
    { key: "label", label: "Label", type: "text" },
    { key: "startLabel", label: "Start label", type: "text" },
    { key: "endLabel", label: "End label", type: "text" },
    { key: "helpText", label: "Help text", type: "textarea" },
    dateFormatProperty,
    { key: "orientation", label: "Orientation", type: "select", options: [{ label: "Horizontal", value: "horizontal" }, { label: "Vertical", value: "vertical" }], responsive: true },
    { key: "minDate", label: "Minimum date", type: "text" }, { key: "maxDate", label: "Maximum date", type: "text" },
  ],
  styleSlots: [{ key: "label", label: "Label" }, { key: "startInput", label: "Start input" }, { key: "endInput", label: "End input" }, { key: "separator", label: "Separator" }, { key: "helpText", label: "Help text" }, { key: "error", label: "Error" }],
  supportedEvents: ["change", "blur", "focus"], supportedValidation: ["required", "dateRange", "custom"],
};
