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

  group: "actions",

  category: "action",

  label: "Button",

  icon: "mouse-pointer-click",

  component: Button,

  defaultProps: {
    label: "Button",
    buttonType: "button",
    showIcon: false,
    icon: "star",
    iconPosition: "left",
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
    { key: "showIcon", label: "Show icon", type: "boolean", group: "Appearance", responsive: true },
    { key: "icon", label: "Icon", type: "select", group: "Appearance", options: [
      { label: "Star", value: "star" }, { label: "Heart", value: "heart" },
      { label: "Mail", value: "mail" }, { label: "Info", value: "info" },
    ] },
    { key: "iconPosition", label: "Icon position", type: "select", group: "Appearance", responsive: true,
      options: [{ label: "Left", value: "left" }, { label: "Right", value: "right" }] },
    { key: "alignment", label: "Button position", type: "select", group: "Layout", responsive: true,
      options: [{ label: "Left", value: "left" }, { label: "Center", value: "center" }, { label: "Right", value: "right" }] },
  ],

  styleSlots: [{ key: "label", label: "Label" }, { key: "icon", label: "Icon" }],

  supportedEvents: ["click"],
};
