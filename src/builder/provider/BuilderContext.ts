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
} from "../../types";

import type {
  ComponentRegistry,
} from "../../core/registry";

import type {
  NodeDestination,
  NodeUpdate,
} from "../../core/engine";

export interface BuilderContextValue {
  state: BuilderState;

  registry: ComponentRegistry;

  selectedNode: AnyFormNode | null;

  canUndo: boolean;

  canRedo: boolean;

  isSaving: boolean;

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

  setMode: (
    mode: BuilderMode
  ) => void;

  undo: () => void;

  redo: () => void;

  reset: (
    schema?: FormSchema
  ) => void;

  save: () => Promise<void>;
}

export const BuilderContext =
  createContext<BuilderContextValue | null>(
    null
  );