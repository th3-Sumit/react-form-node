import type { ComponentDefinition } from "../../../core/registry";
import { Link } from "./Link";

export const linkDefinition: ComponentDefinition = {
  type: "link", label: "Link", category: "content", group: "content", icon: "link",
  component: Link, defaultProps: { text: "Link", href: "", openInNewTab: false }, properties: [{ key: "text", label: "Text", type: "text" }, { key: "href", label: "URL", type: "text" }, { key: "openInNewTab", label: "Open in new tab", type: "boolean" }], styleSlots: [],
};
