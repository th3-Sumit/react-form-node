import type {
  ComponentDefinition,
} from "../../../core/registry/registry.types";

import { Grid } from "./Grid";

export const gridDefinition: ComponentDefinition = {
  type: "grid",

  group: "layouts",

  category: "layout",

  label: "Grid",

  icon: "grid-2x2",

  component: Grid,

  defaultProps: {
    columns: 2,
  },

  defaultStyles: {
    root: {
      gap: 16,
      width: "100%",
    },
  },

  properties: [
    {
      key: "columns",
      responsive: true,
      label: "Columns",
      type: "number",
      min: 1,
      max: 12,
      step: 1,
      group: "Layout",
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
