import type { ComponentDefinition } from "../../../core/registry";
import { Tabs, TabPanel } from "./Tabs";

export const tabsDefinition: ComponentDefinition = {
  type: "tabs", label: "Tabs", category: "layout", group: "layouts", component: Tabs, icon: "layout-panel-top",
  defaultProps: { label: "Form tabs" },
  properties: [{ key: "label", label: "Accessible label", type: "text", group: "General" },
    { key: "defaultTabId", label: "Default tab ID", type: "text", group: "Behavior" }],
  styleSlots: [{ key: "tabList", label: "Tab list" }, { key: "tab", label: "Tab" },
    { key: "activeTab", label: "Active tab" }, { key: "tabPanel", label: "Panel" }],
  nesting: { allowedTypes: ["tabPanel"] },
};
export const tabPanelDefinition: ComponentDefinition = {
  type: "tabPanel", label: "Tab Panel", category: "layout", group: "layouts", component: TabPanel, icon: "square",
  defaultProps: { label: "New tab" },
  properties: [{ key: "label", label: "Tab title", type: "text", group: "General" }],
  nesting: { allowedCategories: ["field", "content", "layout", "action"] },
};
