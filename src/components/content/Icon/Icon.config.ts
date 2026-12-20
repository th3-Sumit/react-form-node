import type { ComponentDefinition } from "../../../core/registry";
import { Icon } from "./Icon";

export const iconDefinition: ComponentDefinition = {
  type: "icon", label: "Icon", category: "content", group: "content", icon: "smile",
  component: Icon, defaultProps: { icon: "star", size: 24, strokeWidth: 2, decorative: true, accessibleLabel: "" }, properties: [{ key: "icon", label: "Icon", type: "icon" }, { key: "size", label: "Size", type: "number", min: 8, responsive: true }, { key: "strokeWidth", label: "Stroke width", type: "number", min: 1 }, { key: "decorative", label: "Decorative", type: "boolean" }, { key: "accessibleLabel", label: "Accessible label", type: "text" }], styleSlots: [],
};
