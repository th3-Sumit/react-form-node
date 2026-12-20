import type { StyleValue } from "../../../types";

export type StyleControlType = "text" | "number" | "color" | "select";

export interface StylePropertyDefinition {
  key: string;
  label: string;
  type: StyleControlType;
  placeholder?: string;
  options?: {
    label: string;
    value: StyleValue;
  }[];
}

export interface StylePropertyGroup {
  id: string;
  label: string;
  properties: StylePropertyDefinition[];
}

export const styleDefinitions: StylePropertyGroup[] = [
  {
    id: "dimensions",
    label: "Dimensions",
    properties: [
      {
        key: "width",
        label: "Width",
        type: "text",
        placeholder: "100%",
      },
      {
        key: "height",
        label: "Height",
        type: "text",
        placeholder: "auto",
      },
      {
        key: "minWidth",
        label: "Min width",
        type: "text",
        placeholder: "0px",
      },
      {
        key: "maxWidth",
        label: "Max width",
        type: "text",
        placeholder: "none",
      },
      {
        key: "minHeight",
        label: "Min height",
        type: "text",
        placeholder: "0px",
      },
      {
        key: "maxHeight",
        label: "Max height",
        type: "text",
        placeholder: "none",
      },
    ],
  },

  {
    id: "spacing",
    label: "Spacing",
    properties: [
      {
        key: "padding",
        label: "Padding",
        type: "text",
        placeholder: "12px",
      },
      {
        key: "margin",
        label: "Margin",
        type: "text",
        placeholder: "0px",
      },
      {
        key: "paddingTop",
        label: "Padding top",
        type: "text",
      },
      {
        key: "paddingRight",
        label: "Padding right",
        type: "text",
      },
      {
        key: "paddingBottom",
        label: "Padding bottom",
        type: "text",
      },
      {
        key: "paddingLeft",
        label: "Padding left",
        type: "text",
      },
      {
        key: "marginTop",
        label: "Margin top",
        type: "text",
      },
      {
        key: "marginRight",
        label: "Margin right",
        type: "text",
      },
      {
        key: "marginBottom",
        label: "Margin bottom",
        type: "text",
      },
      {
        key: "marginLeft",
        label: "Margin left",
        type: "text",
      },
      {
        key: "gap",
        label: "Gap",
        type: "text",
        placeholder: "16px",
      },
    ],
  },

  {
    id: "typography",
    label: "Typography",
    properties: [
      {
        key: "fontFamily",
        label: "Font family",
        type: "text",
        placeholder: "Arial, sans-serif",
      },
      {
        key: "fontSize",
        label: "Font size",
        type: "text",
        placeholder: "14px",
      },
      {
        key: "fontWeight",
        label: "Font weight",
        type: "select",
        options: [
          { label: "Light", value: 300 },
          { label: "Normal", value: 400 },
          { label: "Medium", value: 500 },
          { label: "Semibold", value: 600 },
          { label: "Bold", value: 700 },
        ],
      },
      {
        key: "color",
        label: "Text color",
        type: "color",
      },
      {
        key: "lineHeight",
        label: "Line height",
        type: "text",
        placeholder: "1.5",
      },
      {
        key: "letterSpacing",
        label: "Letter spacing",
        type: "text",
        placeholder: "0px",
      },
      {
        key: "textAlign",
        label: "Text alignment",
        type: "select",
        options: [
          { label: "Left", value: "left" },
          { label: "Center", value: "center" },
          { label: "Right", value: "right" },
          { label: "Justify", value: "justify" },
        ],
      },
    ],
  },

  {
    id: "background",
    label: "Background",
    properties: [
      {
        key: "backgroundColor",
        label: "Background color",
        type: "color",
      },
      {
        key: "background",
        label: "Background",
        type: "text",
        placeholder: "transparent",
      },
    ],
  },

  {
    id: "border",
    label: "Border",
    properties: [
      {
        key: "borderWidth",
        label: "Border width",
        type: "text",
        placeholder: "1px",
      },
      {
        key: "borderStyle",
        label: "Border style",
        type: "select",
        options: [
          { label: "None", value: "none" },
          { label: "Solid", value: "solid" },
          { label: "Dashed", value: "dashed" },
          { label: "Dotted", value: "dotted" },
          { label: "Double", value: "double" },
        ],
      },
      {
        key: "borderColor",
        label: "Border color",
        type: "color",
      },
      {
        key: "borderRadius",
        label: "Border radius",
        type: "text",
        placeholder: "6px",
      },
    ],
  },

  {
    id: "effects",
    label: "Effects",
    properties: [
      {
        key: "opacity",
        label: "Opacity",
        type: "number",
        placeholder: "1",
      },
      {
        key: "boxShadow",
        label: "Box shadow",
        type: "text",
        placeholder: "0 2px 8px #00000020",
      },
      {
        key: "overflow",
        label: "Overflow",
        type: "select",
        options: [
          { label: "Visible", value: "visible" },
          { label: "Hidden", value: "hidden" },
          { label: "Auto", value: "auto" },
          { label: "Scroll", value: "scroll" },
        ],
      },
    ],
  },
];
