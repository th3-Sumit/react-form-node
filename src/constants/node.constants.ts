export const NODE_TYPES = {
  // Layout components
  SECTION: "section",
  CONTAINER: "container",
  GRID: "grid",
  FLEX: "flex",
  STEP: "step",

  // Input components
  TEXT: "text",
  EMAIL: "email",
  PASSWORD: "password",
  NUMBER: "number",
  TEXTAREA: "textarea",
  SELECT: "select",
  CHECKBOX: "checkbox",
  RADIO: "radio",
  DATE: "date",
  TIME: "time",
  FILE: "file",
  SWITCH: "switch",

  // Content components
  HEADING: "heading",
  PARAGRAPH: "paragraph",
  IMAGE: "image",
  ICON: "icon",
  DIVIDER: "divider",
  SPACER: "spacer",

  // Action components
  BUTTON: "button",
} as const;

export type BuiltInNodeType = (typeof NODE_TYPES)[keyof typeof NODE_TYPES];
