import type {
  CSSProperties,
  ReactNode,
} from "react";

import type {
  FormSchema,
  FormValues,
  JsonValue,
  AnyFormNode,
  NodeEvent,
} from "../types";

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

  registry?: ComponentRegistry;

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

  reset: () => void;

  submit: () => Promise<void>;
}

export interface FormContextValue
  extends FormRendererRef {
  schema: FormSchema;

  registry: ComponentRegistry;

  values: FormValues;

  errors: FormErrors;

  touched: FormTouched;

  disabled: boolean;

  readOnly: boolean;

  isSubmitting: boolean;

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