import type { FormId, JsonObject } from "./common.types";

import type { AnyFormNode } from "./node.types";
import type { NodeStyle } from "./style.types";
import type { Breakpoints } from "./responsive.types";
import type { ValidationMode } from "./validation.types";

export interface FormTheme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  errorColor?: string;
  borderColor?: string;
  borderRadius?: string | number;
  fontFamily?: string;
  fontSize?: string | number;
}

export interface FormSettings {
  mode: "single" | "multiStep";

  validationMode: ValidationMode;

  breakpoints: Breakpoints;

  theme?: FormTheme;

  styles?: NodeStyle;

  submitOnEnter?: boolean;

  validateHiddenFields?: boolean;

  includeHiddenFields?: boolean;
}

export interface FormSchema {
  id: FormId;

  name: string;

  description?: string;

  schemaVersion: number;

  settings: FormSettings;

  nodes: AnyFormNode[];

  metadata?: JsonObject;
}
