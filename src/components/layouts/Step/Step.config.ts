import type { ComponentDefinition } from "../../../core/registry";
import { Step } from "./Step";

export const stepDefinition: ComponentDefinition = {
  type: "step", label: "Step", category: "layout", group: "layouts", icon: "step",
  component: Step,
  defaultProps: { title: "New step", description: "", kind: "standard", showTitle: true, validateOnNext: true,
    nextLabel: "Next", previousLabel: "Previous", submitLabel: "Submit" },
  properties: [
    { key: "title", label: "Title", type: "text", group: "General" },
    { key: "description", label: "Description", type: "textarea", group: "General" },
    { key: "kind", label: "Kind", type: "select", group: "General", options: [
      { label: "Standard", value: "standard" }, { label: "Review", value: "review" }] },
    { key: "showTitle", label: "Show title", type: "boolean", group: "Appearance" },
    { key: "validateOnNext", label: "Validate on Next", type: "boolean", group: "Behavior" },
    { key: "nextLabel", label: "Next label", type: "text", group: "Navigation" },
    { key: "previousLabel", label: "Previous label", type: "text", group: "Navigation" },
    { key: "submitLabel", label: "Submit label", type: "text", group: "Navigation" },
  ],
  styleSlots: [{ key: "title", label: "Title" }, { key: "description", label: "Description" },
    { key: "content", label: "Content" }],
  nesting: { allowedCategories: ["field", "layout", "content", "action"] },
};
