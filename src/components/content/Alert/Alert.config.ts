import type { ComponentDefinition } from "../../../core/registry";
import { Alert } from "./Alert";

export const alertDefinition: ComponentDefinition = {
  type: "alert", label: "Alert", category: "content", group: "content", icon: "info",
  component: Alert, defaultProps: { title: "Notice", description: "", variant: "info", showIcon: true }, properties: [{ key: "title", label: "Title", type: "text" }, { key: "description", label: "Description", type: "textarea" }, { key: "variant", label: "Variant", type: "select", options: [{ label: "Info", value: "info" }, { label: "Success", value: "success" }, { label: "Warning", value: "warning" }, { label: "Error", value: "error" }] }, { key: "showIcon", label: "Show icon", type: "boolean" }], styleSlots: [{ key: "icon", label: "Icon" }, { key: "title", label: "Title" }, { key: "description", label: "Description" }],
};
