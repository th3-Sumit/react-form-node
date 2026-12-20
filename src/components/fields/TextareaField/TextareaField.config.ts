import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { TextareaField } from "./TextareaField";

export const textareaFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "textarea", label: "Textarea", group: "basic-fields", icon: "align-left", defaultValue: "",
    properties: [{ key: "rows", label: "Rows", type: "number", min: 1, group: "Appearance" }, { key: "maxLength", label: "Maximum length", type: "number", min: 1, group: "Behavior" }, { key: "showCharacterCount", label: "Show character count", type: "boolean", group: "Appearance" }, { key: "resize", label: "Resize", type: "select", options: [{ label: "None", value: "none" }, { label: "Vertical", value: "vertical" }, { label: "Horizontal", value: "horizontal" }, { label: "Both", value: "both" }], group: "Appearance" }],
    validation: ["required", "minLength", "maxLength", "custom"], defaultProps: { rows: 4, resize: "vertical", showCharacterCount: false },
  }),
  component: TextareaField,
  supportedValidation: ["required","minLength","maxLength","length","pattern","custom"],
};
