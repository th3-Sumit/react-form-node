import { createSelectionDefinition } from "../../shared/createSelectionDefinition";
import { CheckboxField } from "./CheckboxField";

export const checkboxFieldDefinition = {
  ...createSelectionDefinition({ type: "checkbox", label: "Checkbox", icon: "square-check", defaultValue: false,
    extraProps: { checkboxLabel: "Check this option" }, properties: [{ key: "checkboxLabel", label: "Checkbox label", type: "text", group: "General" }] }),
  component: CheckboxField,
  supportedValidation: ["required","checked","custom"],
};
