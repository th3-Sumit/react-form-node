import { createContext } from "react";

import type {
  BuilderState,
  BuilderMode,
} from "../builder.types";

import type {
  AnyFormNode,
  FormSchema,
  NodeId,
  DeviceType,
  ResponsiveOverride,
  ResponsiveFormOverride,
} from "../../types";
import type { ResponsiveNodeTarget, ResponsiveFormTarget } from "../../core/responsive";
import type { ResponsiveEditScope } from "../builder.types";

import type {
  ComponentRegistry,
} from "../../core/registry";

import type {
  NodeDestination,
  NodeUpdate,
} from "../../core/engine";
import type { FormSchemaUpdate } from "../../core/schema";
import type { BuilderCustomValidator } from "../builder.types";
import type { CustomValidatorMap } from "../../core/validation";
import type { CustomActionHandlers, ActionRegistry } from "../../core/actions";
import type { BuilderCustomAction } from "../builder.types";

export interface BuilderContextValue {
  state: BuilderState;

  registry: ComponentRegistry;
  customValidators: BuilderCustomValidator[];
  validators?: CustomValidatorMap;
  actionRegistry?: ActionRegistry;
  actionCatalog: BuilderCustomAction[];
  previewActions?: CustomActionHandlers;

  selectedNode: AnyFormNode | null;

  canUndo: boolean;

  canRedo: boolean;

  isSaving: boolean;
  lastError: string | null;

  updateForm: (updates: FormSchemaUpdate) => void;
  setResponsiveScope: (scope: ResponsiveEditScope) => void;
  updateResponsiveNode: (nodeId: NodeId, device: DeviceType, patch: ResponsiveOverride) => void;
  removeResponsiveNode: (nodeId: NodeId, device: DeviceType, target: ResponsiveNodeTarget) => void;
  updateResponsiveForm: (device: DeviceType, patch: ResponsiveFormOverride) => void;
  removeResponsiveForm: (device: DeviceType, target: ResponsiveFormTarget) => void;
  updateBreakpoints: (breakpoints: Partial<{ tablet: number; desktop: number }>) => void;

  addComponent: (
    type: string,
    destination?: NodeDestination
  ) => void;

  updateComponent: (
    nodeId: NodeId,
    updates: NodeUpdate
  ) => void;

  removeComponent: (
    nodeId: NodeId
  ) => void;

  moveComponent: (
    nodeId: NodeId,
    destination: NodeDestination
  ) => void;

  duplicateComponent: (
    nodeId: NodeId
  ) => void;

  selectNode: (
    nodeId: NodeId | null
  ) => void;

  setDevice: (
    device: DeviceType
  ) => void;
  setAutomaticDevice: (device: DeviceType) => void;

  setMode: (
    mode: BuilderMode
  ) => void;

  undo: () => void;

  redo: () => void;

  reset: (
    schema?: FormSchema
  ) => void;

  save: () => Promise<void>;
  importSchema: (json: string) => string | null;
}

export const BuilderContext =
  createContext<BuilderContextValue | null>(
    null
  );
