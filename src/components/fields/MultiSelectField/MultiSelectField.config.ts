import { createSelectionDefinition } from "../../shared/createSelectionDefinition";
import { MultiSelectField } from "./MultiSelectField";

export const multiSelectFieldDefinition = {
  ...createSelectionDefinition({ type: "multiSelect", label: "Multi Select", icon: "list-checks", defaultValue: [],
    extraProps: {}, properties: [] }),
  component: MultiSelectField,
  supportedValidation: ["required","allowedOption","minSelections","maxSelections","custom"],
};
