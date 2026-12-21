import type { JsonObject } from "./common.types";
import type { ConditionGroup } from "./condition.types";

export type BuiltInActionType =
  | "submit"
  | "reset"
  | "validate"
  | "setValue"
  | "setValues"
  | "clearValue"
  | "setError"
  | "clearError"
  | "focusField"
  | "setFieldOptions"
  | "reloadDataSource"
  | "clearDataSourceOptions"
  | "nextStep"
  | "previousStep"
  | "goToStep"
  | "custom";

export type ActionValidationScope =
  | { type: "form" }
  | { type: "currentStep" }
  | { type: "fields"; fields: string[] };

export interface NodeAction {
  id: string;

  type: BuiltInActionType;

  handler?: string;

  enabled?: boolean;
  validate?: boolean;
  validationScope?: ActionValidationScope;
  when?: ConditionGroup;

  payload?: JsonObject;
  continueOnError?: boolean;
}

export type NodeEvent = "click" | "change" | "blur" | "focus" | "uploadSuccess" | "uploadError" | "fileRemove";

export type FormEvent = "mount" | "submit" | "submitSuccess" | "submitError" | "reset" | "stepLeave" | "stepEnter" | "stepChange";

export type NodeEvents = Partial<Record<NodeEvent, NodeAction[]>>;
export type FormEvents = Partial<Record<FormEvent, NodeAction[]>>;
