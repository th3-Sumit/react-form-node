import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { SearchField } from "./SearchField";

export const searchFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "search", label: "Search Field", group: "basic-fields", icon: "search", defaultValue: "",
    properties: [{ key: "showClearButton", label: "Show clear button", type: "boolean", group: "Appearance" }, { key: "showSearchIcon", label: "Show search icon", type: "boolean", group: "Appearance" }],
    validation: ["required", "custom"], defaultProps: { showClearButton: true, showSearchIcon: true },
  }),
  component: SearchField,
  supportedValidation: ["required","minLength","maxLength","pattern","custom"],
};
