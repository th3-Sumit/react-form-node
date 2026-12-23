import type { ComponentDefinition } from "../../../core/registry";
import { ButtonGroup } from "./ButtonGroup";

export const buttonGroupDefinition: ComponentDefinition = {
  type: "buttonGroup", label: "Button Group", category: "layout", group: "actions", icon: "mouse-pointer-click",
  component: ButtonGroup, defaultProps: { direction: "row", wrap: true, alignment: "left" }, properties: [{ key: "direction", label: "Direction", type: "select", options: [{ label: "Horizontal", value: "row" }, { label: "Vertical", value: "column" }], group: "Layout", responsive: true }, { key: "alignment", label: "Button position", type: "select", options: [{ label: "Left", value: "left" }, { label: "Center", value: "center" }, { label: "Right", value: "right" }], group: "Layout", responsive: true }, { key: "wrap", label: "Wrap", type: "boolean", group: "Layout", responsive: true }], styleSlots: [{ key: "content", label: "Buttons" }],
  nesting: { allowedTypes: ["button"] },
};
