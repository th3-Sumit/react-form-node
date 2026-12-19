import type { FormSchema, NodeId, DeviceType } from "../types";

import type { ComponentRegistry } from "../core/registry";

import type { EditorThemeOptions } from "./theme";

export type BuilderMode = "design" | "preview";

export interface BuilderHistory {
  past: FormSchema[];

  future: FormSchema[];
}

export interface BuilderState {
  schema: FormSchema;

  selectedNodeId: NodeId | null;

  device: DeviceType;

  mode: BuilderMode;

  history: BuilderHistory;
}

export interface FormBuilderProps {
  initialSchema?: FormSchema;

  registry?: ComponentRegistry;

  theme?: EditorThemeOptions;

  className?: string;

  historyLimit?: number;

  onChange?: (schema: FormSchema) => void;

  onSave?: (schema: FormSchema) => void | Promise<void>;

  onError?: (error: unknown) => void;
}
