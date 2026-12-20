import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { ColorField } from "./ColorField";

export const colorFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "color", label: "Color Picker", group: "advanced-fields", icon: "palette", defaultValue: "#000000",
    properties: [{ key: "showHexValue", label: "Show hex value", type: "boolean", group: "Appearance" }],
    validation: ["required", "custom"], defaultProps: { showHexValue: true },
  }),
  component: ColorField,
  supportedValidation: ["required","color","custom"],
};
