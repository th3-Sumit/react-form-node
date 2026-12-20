import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { PhoneField } from "./PhoneField";

export const phoneFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "phone", label: "Phone Number", group: "basic-fields", icon: "phone", defaultValue: "",
    properties: [{ key: "maxLength", label: "Maximum length", type: "number", min: 1, group: "Behavior" }, { key: "autoComplete", label: "Autocomplete", type: "text", group: "Behavior" }],
    validation: ["required", "pattern", "custom"], defaultProps: { autoComplete: "tel" },
  }),
  component: PhoneField,
  supportedValidation: ["required","minLength","maxLength","length","pattern","custom"],
};
