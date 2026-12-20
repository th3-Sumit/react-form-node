import type {
  ComponentDefinition,
} from "../../../core/registry/registry.types";

import { Section } from "./Section";

export const sectionDefinition: ComponentDefinition = {
  type: "section",

  group: "layouts",

  category: "layout",

  label: "Section",

  icon: "layout-template",

  component: Section,

  defaultProps: {
    title: "New Section",
    description: "",
    showTitle: true,
  },

  defaultStyles: {
    root: {
      padding: 16,
      border: "1px solid #e5e7eb",
      borderRadius: 8,
      backgroundColor: "#ffffff",
    },

    slots: {
      content: {
        gap: 16,
      },
    },
  },

  properties: [
    {
      key: "title",
      label: "Section Title",
      type: "text",
      group: "General",
    },
    {
      key: "description",
      label: "Description",
      type: "textarea",
      group: "General",
    },
    {
      key: "showTitle",
      label: "Show Title",
      type: "boolean",
      group: "Appearance",
    },
  ],

  styleSlots: [
    {
      key: "title",
      label: "Title",
    },
    {
      key: "description",
      label: "Description",
    },
    {
      key: "content",
      label: "Content",
    },
  ],

  nesting: {
    allowedCategories: [
      "layout",
      "field",
      "content",
      "action",
    ],
  },
};
