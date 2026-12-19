import type { JsonObject } from "./common.types";

export type BuiltInActionType =
  | "submit"
  | "reset"
  | "nextStep"
  | "previousStep"
  | "custom";

export interface NodeAction {
  id: string;

  type: BuiltInActionType;

  handler?: string;

  validate?: boolean;

  payload?: JsonObject;
}

export type NodeEvent = "click" | "change" | "blur" | "focus";

export type NodeEvents = Partial<Record<NodeEvent, NodeAction[]>>;
