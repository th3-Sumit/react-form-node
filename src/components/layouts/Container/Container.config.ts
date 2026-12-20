import type { ComponentDefinition } from "../../../core/registry";
import { Container } from "./Container";

export const containerDefinition: ComponentDefinition = {
  type: "container", label: "Container", category: "layout", group: "layouts", icon: "box",
  component: Container, defaultProps: { }, properties: [], styleSlots: [{ key: "content", label: "Content" }],
  nesting: { allowedCategories: ["layout", "field", "content", "action"] },
};
