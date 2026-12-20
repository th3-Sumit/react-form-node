import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { HiddenField } from "./HiddenField";

export const hiddenFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "hidden", label: "Hidden Field", group: "advanced-fields", icon: "eye-off", defaultValue: null,
    properties: [],
    validation: ["custom"], defaultProps: { showLabel: false },
  }),
  component: HiddenField,
  supportedValidation: ["required","minLength","maxLength","min","max","matchesField","custom"],
};
