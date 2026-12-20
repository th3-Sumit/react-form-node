import type { ComponentDefinition } from "../../../core/registry";
import { Divider } from "./Divider";

export const dividerDefinition: ComponentDefinition = {
  type: "divider", label: "Divider", category: "content", group: "layouts", icon: "minus",
  component: Divider, defaultProps: { orientation: "horizontal" }, properties: [{ key: "orientation", label: "Orientation", type: "select", options: [{ label: "Horizontal", value: "horizontal" }, { label: "Vertical", value: "vertical" }], group: "Appearance" }], styleSlots: [],
  
};
