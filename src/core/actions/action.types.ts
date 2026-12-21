import type { AnyFormNode, FormSchema, FormValues, JsonObject, JsonValue, NodeAction, NodeEvent, FormEvent,
  ActionValidationScope } from "../../types";
import type { FormValidationResult } from "../validation";
import type { FieldOption } from "../../components/shared/fieldOptions";
import type { StepNavigationResult } from "../../types";

export type ActionExecutionStatus = "success" | "skipped" | "failed" | "cancelled" | "validation_failed" | "unsupported";
export interface ActionResult {
  actionId: string;
  status: ActionExecutionStatus;
  message?: string;
  data?: JsonValue;
}
export interface ActionSequenceResult {
  executionId: string;
  status: ActionExecutionStatus;
  results: ActionResult[];
  failedActionId?: string;
  nodeId?: string;
  event: NodeEvent | FormEvent | "imperative";
}
export interface ActionExecutionError {
  executionId: string;
  actionId: string;
  message: string;
  cause?: unknown;
}
export interface ActionExecutionState {
  executionId: string;
  nodeId?: string;
  event: ActionSequenceResult["event"];
  actionId?: string;
  status: "running" | "success" | "failed" | "cancelled" | "validation_failed" | "unsupported";
  error?: string;
  startedAt: number;
  completedAt?: number;
}
export interface ActionRuntimeState {
  active: ActionExecutionState[];
  recent: ActionExecutionState[];
}
export interface ActionContext {
  formId: string;
  nodeId?: string;
  node?: AnyFormNode;
  fieldName?: string;
  event: ActionSequenceResult["event"];
  eventData?: JsonObject;
  action: NodeAction;
  payload: JsonObject;
  values: Readonly<FormValues>;
  signal: AbortSignal;
  getValues: () => FormValues;
  getValue: (fieldName: string) => JsonValue | undefined;
  setValue: (fieldName: string, value: JsonValue) => void;
  patchValues: (values: Partial<FormValues>) => void;
  clearValue: (fieldName: string) => void;
  setError: (fieldName: string, message: string) => void;
  clearError: (fieldName: string) => void;
  setFieldOptions: (fieldName: string, options: FieldOption[]) => void;
  clearFieldOptions: (fieldName: string) => void;
  reloadDataSource?: (fieldName: string) => void;
  clearDataSourceOptions?: (fieldName: string) => void;
  focusField: (fieldName: string) => void;
  validate: (scope?: ActionValidationScope) => Promise<FormValidationResult>;
  nextStep?: () => Promise<StepNavigationResult>;
  previousStep?: () => Promise<StepNavigationResult>;
  goToStep?: (stepId: string) => Promise<StepNavigationResult>;
}
export type CustomActionHandler = (context: ActionContext) => void | ActionResult | Promise<void | ActionResult>;
export type CustomActionHandlers = Record<string, CustomActionHandler>;
export interface ActionRuntime extends ActionContext {
  submit: () => Promise<"success" | "validation_failed" | "failed">;
  reset: () => void;
  getField: (fieldName: string) => AnyFormNode | undefined;
  runCustom: (name: string, context: ActionContext) => Promise<void | ActionResult>;
}
export interface ActionDefinition {
  type: string;
  label: string;
  description?: string;
  icon?: string;
  category?: string;
  defaultPayload?: JsonObject;
  available?: boolean;
  validatePayload?: (action: NodeAction, schema: FormSchema) => string | undefined;
  execute: (runtime: ActionRuntime) => Promise<void | ActionResult> | void | ActionResult;
}
export interface ActionRegistry {
  register: (definition: ActionDefinition) => void;
  unregister: (type: string) => boolean;
  get: (type: string) => ActionDefinition | undefined;
  has: (type: string) => boolean;
  getAll: () => ActionDefinition[];
  clone: () => ActionRegistry;
}
