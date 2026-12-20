import type { ComponentDefinition } from "../../../core/registry";
import { Flex } from "./Flex";

export const flexDefinition: ComponentDefinition = {
  type: "flex", label: "Flex", category: "layout", group: "layouts", icon: "columns-2",
  component: Flex, defaultProps: { direction: "row", wrap: true }, properties: [{ key: "direction", label: "Direction", type: "select", options: [{ label: "Horizontal", value: "row" }, { label: "Vertical", value: "column" }], group: "Layout", responsive: true }, { key: "wrap", label: "Wrap", type: "boolean", group: "Layout", responsive: true }], styleSlots: [{ key: "content", label: "Content" }],
  nesting: { allowedCategories: ["layout", "field", "content", "action"] },
};
