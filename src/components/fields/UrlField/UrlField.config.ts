import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { UrlField } from "./UrlField";

export const urlFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "url", label: "URL Field", group: "basic-fields", icon: "link", defaultValue: "",
    properties: [],
    validation: ["required", "url", "custom"], defaultProps: {},
  }),
  component: UrlField,
  supportedValidation: ["required","url","custom"],
};
