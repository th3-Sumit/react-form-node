import type { DataSourceHandlers, FormSchema, NodeId, DeviceType } from "../types";

import type { ComponentRegistry } from "../core/registry";

import type { EditorThemeOptions } from "./theme";
import type { CustomValidatorMap } from "../core/validation";
import type { CustomActionHandlers, ActionRegistry } from "../core/actions";
import type { FormTemplate } from "../core/templates";
import type { ComponentPreset } from "../core/presets";
import type { PropertyControlRegistry } from "./propertyControls";
import type { ResolvedExtensions } from "../core/extensions";
import type { ComponentType } from "react";

export interface BuilderCustomAction { name: string; label: string; description?: string }

export interface BuilderCustomValidator {
  name: string;
  label: string;
  description?: string;
  supportedFieldTypes?: string[];
  dependencies?: string[];
}
export interface BuilderDataSource { name: string; label: string; description?: string; params?: string[] }

export interface BuilderConfig {
  toolbar?: Partial<Record<"showSave" | "showUndo" | "showRedo" | "showPreview" |
    "showDeviceSwitcher" | "showImport" | "showExport", boolean>>;
  panels?: Partial<Record<"showComponents" | "showLayers" | "showProperties", boolean>>;
  features?: Partial<Record<"templates" | "presets" | "multiStep" | "calculations" |
    "conditions" | "actions", boolean>>;
  components?: { include?: string[]; exclude?: string[] };
  readOnly?: boolean;
}

export interface BuilderSlotProps { schema: FormSchema; selectedNodeId: NodeId | null }
export interface BuilderSlots {
  toolbarStart?: ComponentType<BuilderSlotProps>;
  toolbarEnd?: ComponentType<BuilderSlotProps>;
  componentPanel?: ComponentType<BuilderSlotProps>;
  propertyPanel?: ComponentType<BuilderSlotProps>;
  emptyCanvas?: ComponentType<BuilderSlotProps>;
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
  activeStepId: NodeId | null;

  device: DeviceType;
  deviceSelection: "auto" | "manual";
  responsiveScope: ResponsiveEditScope;

  mode: BuilderMode;

  history: BuilderHistory;
}

export interface FormBuilderProps {
  initialSchema?: FormSchema;

  registry?: ComponentRegistry;
  extensions?: ResolvedExtensions;
  config?: BuilderConfig;
  slots?: BuilderSlots;
  propertyControls?: PropertyControlRegistry;
  customValidators?: BuilderCustomValidator[];
  validators?: CustomValidatorMap;
  actionRegistry?: ActionRegistry;
  actionCatalog?: BuilderCustomAction[];
  previewActions?: CustomActionHandlers;
  googleMapsApiKey?: string;
  templates?: FormTemplate[];
  includeBuiltinTemplates?: boolean;
  presets?: ComponentPreset[];
  dataSourceCatalog?: BuilderDataSource[];
  previewDataSources?: DataSourceHandlers;

  theme?: EditorThemeOptions;

  className?: string;

  historyLimit?: number;

  onChange?: (schema: FormSchema) => void;

  onSave?: (schema: FormSchema) => void | Promise<void>;

  onError?: (error: unknown) => void;
}
