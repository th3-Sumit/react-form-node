import type {
  CSSProperties,
  ReactNode,
  RefObject,
} from "react";

import type {
  FormSchema,
  FormValues,
  JsonValue,
  AnyFormNode,
  NodeEvent,
  DeviceType,
  FormSettings,
} from "../types";
import type { FileUploadHandler } from "../adapters/upload";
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

export interface FormRendererProps {
  schema: FormSchema;
  device?: DeviceType;

  registry?: ComponentRegistry;
  validationRegistry?: ValidationRegistry;
  validators?: CustomValidatorMap;
  actionRegistry?: ActionRegistry;
  actions?: CustomActionHandlers;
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
}

export interface FormContextValue
  extends FormRendererRef {
  schema: FormSchema;
  device: DeviceType;
  effectiveSettings: FormSettings;

  registry: ComponentRegistry;
  runtime: ResolvedFormState;
  formRootRef: RefObject<HTMLFormElement | null>;
  handleFieldBlur: (fieldName: string) => void;
  handleFieldChange: (fieldName: string) => void;
  validationSummary: string | null;

  values: FormValues;

  errors: FormErrors;

  touched: FormTouched;

  disabled: boolean;

  readOnly: boolean;

  isSubmitting: boolean;

  onUpload?: FileUploadHandler;
  setUploadStatus: (nodeId: string, status: "idle" | "pending" | "error") => void;
  resetVersion: number;
  fieldOptions: Record<string, FieldOption[]>;
  actionState: ActionRuntimeState;
  dispatchNodeEvent: (node: AnyFormNode, event: NodeEvent) => Promise<ActionSequenceResult>;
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
