import { createSelectionDefinition } from "../../shared/createSelectionDefinition";
import { RadioField } from "./RadioField";

export const radioFieldDefinition = {
  ...createSelectionDefinition({ type: "radio", label: "Radio Group", icon: "circle-dot", defaultValue: null,
    extraProps: { orientation: "vertical", columns: 1 }, properties: [{ key: "orientation", label: "Orientation", type: "select", options: [{ label: "Vertical", value: "vertical" }, { label: "Horizontal", value: "horizontal" }], group: "Appearance", responsive: true }, { key: "columns", label: "Columns", type: "number", min: 1, group: "Appearance", responsive: true }] }),
  component: RadioField,
  supportedValidation: ["required","allowedOption","custom"],
};
