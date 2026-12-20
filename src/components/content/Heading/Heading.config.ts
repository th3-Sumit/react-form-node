import type {
  ComponentDefinition,
} from "../../../core/registry/registry.types";

import { Heading } from "./Heading";

export const headingDefinition: ComponentDefinition = {
  type: "heading",

  group: "content",

  category: "content",

  label: "Heading",

  icon: "heading",

  component: Heading,

  defaultProps: {
    text: "New Heading",
    level: 2,
  },

  defaultStyles: {
    root: {
      color: "#111827",
      fontWeight: 600,
    },
  },

  properties: [
    {
      key: "text",
      label: "Heading Text",
      type: "text",
      group: "General",
    },
    {
      key: "level",
      responsive: true,
      label: "Heading Level",
      type: "select",
      group: "General",

      options: [
        { label: "Heading 1", value: 1 },
        { label: "Heading 2", value: 2 },
        { label: "Heading 3", value: 3 },
        { label: "Heading 4", value: 4 },
        { label: "Heading 5", value: 5 },
        { label: "Heading 6", value: 6 },
      ],
    },
  ],
};
