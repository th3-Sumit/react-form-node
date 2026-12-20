import { createSelectionDefinition } from "../../shared/createSelectionDefinition";
import { SwitchField } from "./SwitchField";

export const switchFieldDefinition = {
  ...createSelectionDefinition({ type: "switch", label: "Switch", icon: "toggle-left", defaultValue: false,
    extraProps: { onLabel: "On", offLabel: "Off", showStateLabel: true }, properties: [{ key: "onLabel", label: "On label", type: "text", group: "General" }, { key: "offLabel", label: "Off label", type: "text", group: "General" }, { key: "showStateLabel", label: "Show state label", type: "boolean", group: "Appearance" }] }),
  component: SwitchField,
  supportedValidation: ["required","checked","custom"],
};
