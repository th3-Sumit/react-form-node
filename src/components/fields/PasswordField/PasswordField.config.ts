import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { PasswordField } from "./PasswordField";

export const passwordFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "password", label: "Password Field", group: "basic-fields", icon: "lock", defaultValue: "",
    properties: [{ key: "showVisibilityToggle", label: "Show visibility toggle", type: "boolean", group: "Appearance" }, { key: "maxLength", label: "Maximum length", type: "number", min: 1, group: "Behavior" }, { key: "autoComplete", label: "Autocomplete", type: "text", group: "Behavior" }],
    validation: ["required", "minLength", "maxLength", "custom"], defaultProps: { showVisibilityToggle: true, autoComplete: "new-password" },
  }),
  component: PasswordField,
  supportedValidation: ["required","minLength","maxLength","length","pattern","matchesField","custom"],
};
