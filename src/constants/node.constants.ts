export const NODE_TYPES = {
  // Layout components
  SECTION: "section",
  CONTAINER: "container",
  GRID: "grid",
  FLEX: "flex",
  BUTTON_GROUP: "buttonGroup",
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
  PHONE: "phone",
  URL: "url",
  SEARCH: "search",
  MULTI_SELECT: "multiSelect",
  TAGS: "tags",
  CHECKBOX_GROUP: "checkboxGroup",
  DATETIME: "datetime",
  DATE_RANGE: "dateRange",
  IMAGE_UPLOAD: "imageUpload",
  RATING: "rating",
  RANGE: "range",
  COLOR: "color",
  SIGNATURE: "signature",
  HIDDEN: "hidden",
  OTP: "otp",

  // Content components
  HEADING: "heading",
  PARAGRAPH: "paragraph",
  IMAGE: "image",
  ICON: "icon",
  DIVIDER: "divider",
  SPACER: "spacer",
  LINK: "link",
  ALERT: "alert",
  LIST: "list",

  // Action components
  BUTTON: "button",
} as const;

export type BuiltInNodeType = (typeof NODE_TYPES)[keyof typeof NODE_TYPES];
