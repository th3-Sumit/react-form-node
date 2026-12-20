import type {
  ComponentDefinition,
} from "../../../core/registry/registry.types";

import {
  textFieldDefinition,
} from "../TextField";

export const emailFieldDefinition: ComponentDefinition = {
  ...textFieldDefinition,

  type: "email",

  label: "Email Field",

  description: "Email address input",

  icon: "mail",

  defaultProps: {
    ...textFieldDefinition.defaultProps,

    label: "Email Address",

    placeholder: "Enter email address",
  },

  defaultValidation: [
    {
      id: "default_email_rule",
      type: "email",
      message: "Enter a valid email address",
    },
  ],

  supportedValidation: [
    "required",
    "email",
    "minLength",
    "maxLength",
    "matchesField",
    "pattern",
    "custom",
  ],
};
