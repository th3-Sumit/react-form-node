import type { ComponentDefinition } from "../../../core/registry";
import { Spacer } from "./Spacer";

export const spacerDefinition: ComponentDefinition = {
  type: "spacer", label: "Spacer", category: "content", group: "layouts", icon: "move-vertical",
  component: Spacer, defaultProps: { }, properties: [], styleSlots: [],
  
};
