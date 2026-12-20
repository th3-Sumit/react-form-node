import type { ComponentDefinition } from "../../../core/registry/registry.types";

import { Paragraph } from "./Paragraph";

export const paragraphDefinition: ComponentDefinition = {
  type: "paragraph",

  group: "content",
  category: "content",
  label: "Paragraph",
  icon: "paragraph",
  component: Paragraph,
  defaultProps: {
    text: "New paragraph",
  },
  defaultStyles: {
    root: {
      color: "#4b5563",
      fontSize: 14,
      lineHeight: 1.5,
    },
  },
  properties: [
    {
      key: "text",
      label: "Text",
      type: "textarea",
      group: "General",
    },
  ],
};
