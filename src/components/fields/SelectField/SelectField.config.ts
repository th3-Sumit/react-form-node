import { createSelectionDefinition } from "../../shared/createSelectionDefinition";
import { SelectField } from "./SelectField";

export const selectFieldDefinition = {
  ...createSelectionDefinition({ type: "select", label: "Select", icon: "list", defaultValue: null,
    extraProps: {}, properties: [{ key: "placeholder", label: "Placeholder", type: "text", group: "General" }] }),
  component: SelectField,
  supportedValidation: ["required","allowedOption","matchesField","custom"],
};
