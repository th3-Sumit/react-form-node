import { createSelectionDefinition } from "../../shared/createSelectionDefinition";
import { CheckboxGroupField } from "./CheckboxGroupField";

export const checkboxGroupFieldDefinition = {
  ...createSelectionDefinition({ type: "checkboxGroup", label: "Checkbox Group", icon: "list-checks", defaultValue: [],
    extraProps: { orientation: "vertical", columns: 1 }, properties: [{ key: "orientation", label: "Orientation", type: "select", options: [{ label: "Vertical", value: "vertical" }, { label: "Horizontal", value: "horizontal" }], group: "Appearance", responsive: true }, { key: "columns", label: "Columns", type: "number", min: 1, group: "Appearance", responsive: true }] }),
  component: CheckboxGroupField,
  supportedValidation: ["required","allowedOption","minSelections","maxSelections","custom"],
};
