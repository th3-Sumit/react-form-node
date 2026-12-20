import type { FormSchema, NodeId, DeviceType } from "../types";

import type { ComponentRegistry } from "../core/registry";

import type { EditorThemeOptions } from "./theme";
import type { CustomValidatorMap } from "../core/validation";
import type { CustomActionHandlers, ActionRegistry } from "../core/actions";

export interface BuilderCustomAction { name: string; label: string; description?: string }

export interface BuilderCustomValidator {
  name: string;
  label: string;
  description?: string;
  supportedFieldTypes?: string[];
  dependencies?: string[];
}

export type BuilderMode = "design" | "preview";
export type ResponsiveEditScope = "base" | "device";

export interface BuilderHistory {
  past: FormSchema[];

  future: FormSchema[];
}

export interface BuilderState {
  schema: FormSchema;

  selectedNodeId: NodeId | null;

  device: DeviceType;
  deviceSelection: "auto" | "manual";
  responsiveScope: ResponsiveEditScope;

  mode: BuilderMode;

  history: BuilderHistory;
}

export interface FormBuilderProps {
  initialSchema?: FormSchema;

  registry?: ComponentRegistry;
  customValidators?: BuilderCustomValidator[];
  validators?: CustomValidatorMap;
  actionRegistry?: ActionRegistry;
  actionCatalog?: BuilderCustomAction[];
  previewActions?: CustomActionHandlers;

  theme?: EditorThemeOptions;

  className?: string;

  historyLimit?: number;

  onChange?: (schema: FormSchema) => void;

  onSave?: (schema: FormSchema) => void | Promise<void>;

  onError?: (error: unknown) => void;
}
