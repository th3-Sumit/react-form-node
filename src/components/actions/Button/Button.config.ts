// import type {
//   ComponentDefinition,
// } from "../../../core/registry/registry.types";

// import { Button } from "./Button";

// export const buttonDefinition: ComponentDefinition = {
//   type: "button",

//   category: "action",

//   label: "Button",

//   icon: "mouse-pointer-click",

//   component: Button,

//   defaultProps: {
//     label: "Button",
//   },

//   defaultStyles: {
//     root: {
//       backgroundColor: "#0d9488",
//       color: "#ffffff",
//       borderRadius: 6,
//       padding: "10px 20px",
//     },
//   },

//   properties: [
//     {
//       key: "label",
//       label: "Button Text",
//       type: "text",
//       group: "General",
//     },
//   ],

//   supportedEvents: [
//     "click",
//   ],
// };

import type { ComponentDefinition } from "../../../core/registry/registry.types";

import { Button } from "./Button";

export const buttonDefinition: ComponentDefinition = {
  type: "button",

  category: "action",

  label: "Button",

  icon: "mouse-pointer-click",

  component: Button,

  defaultProps: {
    label: "Button",
    buttonType: "button",
  },

  defaultStyles: {
    root: {
      backgroundColor: "#0d9488",
      color: "#ffffff",
      borderRadius: 6,
      padding: "10px 20px",
    },
  },

  properties: [
    {
      key: "label",
      label: "Button Text",
      type: "text",
      group: "General",
    },
    {
      key: "buttonType",
      label: "Button Type",
      type: "select",
      group: "Behavior",

      options: [
        {
          label: "Normal Button",
          value: "button",
        },
        {
          label: "Submit Form",
          value: "submit",
        },
        {
          label: "Reset Form",
          value: "reset",
        },
      ],
    },
  ],

  supportedEvents: ["click"],
};
