import type {
  CSSProperties,
  ReactNode,
  RefObject,
  ComponentType,
} from "react";

import type {
  FormSchema,
  FormValues,
  JsonValue,
  AnyFormNode,
  NodeEvent,
  DeviceType,
  FormSettings,
  StepInfo,
  StepChangeDetails,
  StepNavigationResult,
  StepRuntimeState,
  DataSourceHandlers,
} from "../types";
import type { FileUploadHandler } from "../adapters/upload";
import type { ResolvedExtensions } from "../core/extensions";
import type { ConditionOperatorRegistry } from "../core/conditions";
import type { CustomValidatorMap, FieldValidationResult, FormValidationResult, ValidationRegistry } from "../core/validation";
import type { ResolvedFormState } from "../core/runtime";
import type { ActionExecutionState, ActionRegistry, ActionResult, ActionRuntimeState, ActionSequenceResult, CustomActionHandlers } from "../core/actions";
import type { FieldOption } from "../components/shared/fieldOptions";
import type { NodeAction, FormEvent } from "../types";

import type {
  ComponentRegistry,
} from "../core/registry";

export type FormErrors = Record<string, string>;

export type FormTouched = Record<string, boolean>;

export interface FormEventContext {
  node: AnyFormNode;
  event: NodeEvent;
  values: FormValues;
}

export interface RendererSlots {
  validationSummary?: ComponentType<{ message: string }>;
  stepProgress?: ComponentType<{ state: StepRuntimeState }>;
  stepNavigation?: ComponentType<{ state: StepRuntimeState }>;
  unknownComponent?: ComponentType<{ node: AnyFormNode }>;
}

export interface FormRendererProps {
  schema: FormSchema;
  device?: DeviceType;

  registry?: ComponentRegistry;
  extensions?: ResolvedExtensions;
  slots?: RendererSlots;
  validationRegistry?: ValidationRegistry;
  validators?: CustomValidatorMap;
  actionRegistry?: ActionRegistry;
  actions?: CustomActionHandlers;
  googleMapsApiKey?: string;
  dataSources?: DataSourceHandlers;
  activeStepId?: string;
  defaultStepId?: string;
  onStepChange?: (stepId: string, previousStepId: string | null, details: StepChangeDetails) => void;
  onActionStart?: (state: ActionExecutionState) => void;
  onActionComplete?: (result: ActionSequenceResult) => void;
  onActionError?: (result: ActionResult, state: ActionExecutionState) => void;

  defaultValues?: FormValues;

  values?: FormValues;

  errors?: FormErrors;

  disabled?: boolean;

  readOnly?: boolean;

  className?: string;

  style?: CSSProperties;

  onChange?: (values: FormValues) => void;

  onSubmit?: (
    values: FormValues
  ) => void | Promise<void>;

  onReset?: (values: FormValues) => void;

  onEvent?: (
    context: FormEventContext
  ) => void;

  onSubmitError?: (error: unknown) => void;
  onInvalidSubmit?: (result: FormValidationResult) => void;
  onValidationChange?: (result: FormValidationResult) => void;

  onUpload?: FileUploadHandler;

  renderUnknownComponent?: (
    node: AnyFormNode
  ) => ReactNode;
}

export interface FormRendererRef {
  getValues: () => FormValues;

  getValue: (
    fieldName: string
  ) => JsonValue | undefined;
  getStepValues: (stepIdOrKey: string) => FormValues;

  setValue: (
    fieldName: string,
    value: JsonValue
  ) => void;

  setValues: (values: FormValues) => void;

  setError: (
    fieldName: string,
    message: string
  ) => void;

  clearErrors: () => void;
  getErrors: () => FormErrors;
  validate: () => FormValidationResult;
  validateField: (fieldName: string) => FieldValidationResult;
  isValid: () => boolean;

  reset: () => void;

  submit: () => Promise<void>;
  executeActions: (actions: readonly NodeAction[], event?: NodeEvent | FormEvent | "imperative") => Promise<ActionSequenceResult>;
  getActionState: () => ActionRuntimeState;
  setFieldOptions: (name: string, options: FieldOption[]) => void;
  clearFieldOptions: (name: string) => void;
  reloadDataSource: (fieldName: string) => void;
  getSteps: () => StepInfo[];
  getCurrentStep: () => StepInfo | null;
  getStepState: () => StepRuntimeState;
  nextStep: () => Promise<StepNavigationResult>;
  previousStep: () => Promise<StepNavigationResult>;
  goToStep: (stepId: string) => Promise<StepNavigationResult>;
}

export interface FormContextValue
  extends FormRendererRef {
  schema: FormSchema;
  device: DeviceType;
  effectiveSettings: FormSettings;

  registry: ComponentRegistry;
  conditionOperators?: ConditionOperatorRegistry;
  runtime: ResolvedFormState;
  formRootRef: RefObject<HTMLFormElement | null>;
  setFormRoot: (element: HTMLFormElement | null) => void;
  handleFieldBlur: (fieldName: string) => void;
  handleFieldChange: (fieldName: string) => void;
  validationSummary: string | null;
  dataSourceStatuses: Record<string, import("./hooks/useDataSources").DataSourceStatus>;
  dataSources?: DataSourceHandlers;
  manualFieldOptions: Record<string, FieldOption[]>;

  values: FormValues;

  errors: FormErrors;

  touched: FormTouched;

  disabled: boolean;

  readOnly: boolean;

  isSubmitting: boolean;
  googleMapsApiKey?: string;

  onUpload?: FileUploadHandler;
  setUploadStatus: (nodeId: string, status: "idle" | "pending" | "error") => void;
  resetVersion: number;
  fieldOptions: Record<string, FieldOption[]>;
  actionState: ActionRuntimeState;
  dispatchNodeEvent: (node: AnyFormNode, event: NodeEvent, eventData?: import("../types").JsonObject) => Promise<ActionSequenceResult>;
  isActionFocus: () => boolean;

  setTouched: (
    fieldName: string,
    touched?: boolean
  ) => void;

  emitEvent: (
    node: AnyFormNode,
    event: NodeEvent
  ) => void;

  renderUnknownComponent?:
    FormRendererProps["renderUnknownComponent"];
}
