"use client";

import {
  useState,
  useMemo,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";

import type {
  ReactNode,
} from "react";

import type {
  AnyFormNode,
  NodeEvent,
} from "../../types";

import type {
  FormRendererProps,
  FormContextValue,
} from "../renderer.types";

import {
  createDefaultRegistry,
} from "../../core/registry";

import {
  FormContext,
} from "../context/FormContext";

import {
  useFormState,
} from "../hooks/useFormState";

import {
  getSubmissionValues,
} from "../utils/getSubmissionValues";

interface FormProviderProps
  extends FormRendererProps {
  children: ReactNode;
}

export const FormProvider = ({
  schema,
  registry: customRegistry,
  defaultValues,
  values,
  errors,
  disabled = false,
  readOnly = false,
  onChange,
  onSubmit,
  onReset,
  onEvent,
  onSubmitError,
  renderUnknownComponent,
  children,
}: FormProviderProps) => {
  const defaultRegistry = useMemo(
    () => createDefaultRegistry(),
    []
  );

  const registry =
    customRegistry ?? defaultRegistry;

  const form = useFormState({
    schema,
    defaultValues,
    values,
    errors,
    onChange,
    onReset,
  });

  const {
    getValues,
    syncValues,
  } = form;

  useLayoutEffect(() => {
    syncValues();
  }, [syncValues]);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const submittingRef = useRef(false);

  const submit = useCallback(async () => {
    if (
      disabled ||
      readOnly ||
      submittingRef.current
    ) {
      return;
    }

    submittingRef.current = true;

    setIsSubmitting(true);

    try {
      const submissionValues =
        getSubmissionValues(
          schema,
          getValues()
        );

      await onSubmit?.(submissionValues);
    } catch (error) {
      onSubmitError?.(error);

      throw error;
    } finally {
      submittingRef.current = false;

      setIsSubmitting(false);
    }
  }, [
    schema,
    disabled,
    readOnly,
    getValues,
    onSubmit,
    onSubmitError,
  ]);

  const emitEvent = useCallback(
    (
      node: AnyFormNode,
      event: NodeEvent
    ) => {
      onEvent?.({
        node,
        event,
        values: getValues(),
      });
    },
    [onEvent, getValues]
  );

  const contextValue: FormContextValue = {
    ...form,

    schema,
    registry,
    disabled,
    readOnly,
    isSubmitting,

    submit,
    emitEvent,
    renderUnknownComponent,
  };

  return (
    <FormContext.Provider
      value={contextValue}
    >
      {children}
    </FormContext.Provider>
  );
};