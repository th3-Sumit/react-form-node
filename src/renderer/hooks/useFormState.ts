"use client";

import { useState, useRef, useCallback, useMemo } from "react";

import type { FormValues, JsonValue } from "../../types";

import type {
  FormRendererProps,
  FormErrors,
  FormTouched,
} from "../renderer.types";

import { getInitialValues } from "../utils/getInitialValues";

type UseFormStateOptions = Pick<
  FormRendererProps,
  "schema" | "defaultValues" | "values" | "errors" | "onChange" | "onReset"
>;

export const useFormState = ({
  schema,
  defaultValues,
  values: controlledValues,
  errors: externalErrors,
  onChange,
  onReset,
}: UseFormStateOptions) => {
  const initialValues = useMemo(
    () => getInitialValues(schema, defaultValues),
    [schema, defaultValues],
  );

  const isControlled = controlledValues !== undefined;

  const [internalValues, setInternalValues] = useState<FormValues>(
    () => initialValues,
  );

  const [manualErrors, setManualErrors] = useState<FormErrors>({});
  const [validationErrors, setValidationErrorsState] = useState<FormErrors>({});
  const manualErrorsRef = useRef<FormErrors>({});
  const validationErrorsRef = useRef<FormErrors>({});

  const [touched, setTouchedState] = useState<FormTouched>({});

  // Resolve controlled or uncontrolled values
  const values = useMemo(
    () =>
      getInitialValues(schema, {
        ...initialValues,
        ...(isControlled ? controlledValues : internalValues),
      }),
    [schema, initialValues, isControlled, controlledValues, internalValues],
  );

  // Reference to the latest form values
  const valuesRef = useRef(values);

  // Synchronize values after rendering
  const syncValues = useCallback(() => {
    valuesRef.current = values;
  }, [values]);

  // Merge internal and external errors
  const errors = useMemo(
    () => ({
      ...validationErrors,
      ...manualErrors,
      ...externalErrors,
    }),
    [validationErrors, manualErrors, externalErrors],
  );

  const getErrors = useCallback((): FormErrors => ({
    ...validationErrorsRef.current, ...manualErrorsRef.current, ...externalErrors,
  }), [externalErrors]);

  const getBlockingErrors = useCallback((): FormErrors => ({
    ...manualErrorsRef.current, ...externalErrors,
  }), [externalErrors]);
  const getValidationErrors = useCallback((): FormErrors => ({ ...validationErrorsRef.current }), []);

  const setValidationErrors = useCallback((next: FormErrors) => {
    validationErrorsRef.current = { ...next };
    setValidationErrorsState({ ...next });
  }, []);

  const setValidationFieldError = useCallback((fieldName: string, message?: string) => {
    const next = { ...validationErrorsRef.current };
    if (message) next[fieldName] = message;
    else delete next[fieldName];
    validationErrorsRef.current = next;
    setValidationErrorsState(next);
  }, []);

  // Get all form values
  const getValues = useCallback((): FormValues => {
    return structuredClone(valuesRef.current);
  }, []);

  // Get an individual field value
  const getValue = useCallback((fieldName: string): JsonValue | undefined => {
    const hasValue = Object.prototype.hasOwnProperty.call(
      valuesRef.current,
      fieldName,
    );

    return hasValue ? structuredClone(valuesRef.current[fieldName]) : undefined;
  }, []);

  // Commit updated form values
  const commitValues = useCallback(
    (nextValues: FormValues) => {
      const normalizedValues = getInitialValues(schema, {
        ...initialValues,
        ...nextValues,
      });

      valuesRef.current = normalizedValues;

      if (!isControlled) {
        setInternalValues(normalizedValues);
      }

      onChange?.(structuredClone(normalizedValues));
    },
    [schema, initialValues, isControlled, onChange],
  );

  // Update an individual field
  const setValue = useCallback(
    (fieldName: string, value: JsonValue) => {
      const fieldExists = Object.prototype.hasOwnProperty.call(
        valuesRef.current,
        fieldName,
      );

      if (!fieldExists) {
        return;
      }

      if (Object.prototype.hasOwnProperty.call(manualErrorsRef.current, fieldName)) {
        const next = { ...manualErrorsRef.current };
        delete next[fieldName];
        manualErrorsRef.current = next;
        setManualErrors(next);
      }

      commitValues({
        ...valuesRef.current,
        [fieldName]: value,
      });
    },
    [commitValues],
  );

  // Replace form values
  const setValues = useCallback(
    (nextValues: FormValues) => {
      commitValues(nextValues);
    },
    [commitValues],
  );

  // Set or remove an individual field error
  const setError = useCallback((fieldName: string, message: string) => {
    setManualErrors((current) => {
      const next = {
        ...current,
        [fieldName]: message,
      };

      if (!message) {
        delete next[fieldName];
      }

      manualErrorsRef.current = next;
      return next;
    });
  }, []);

  const clearError = useCallback((fieldName: string) => {
    const manual = { ...manualErrorsRef.current };
    const validation = { ...validationErrorsRef.current };
    delete manual[fieldName];
    delete validation[fieldName];
    manualErrorsRef.current = manual;
    validationErrorsRef.current = validation;
    setManualErrors(manual);
    setValidationErrorsState(validation);
  }, []);

  // Clear all internal errors
  const clearErrors = useCallback(() => {
    manualErrorsRef.current = {};
    validationErrorsRef.current = {};
    setManualErrors({});
    setValidationErrorsState({});
  }, []);

  // Update field touched state
  const setTouched = useCallback((fieldName: string, value = true) => {
    setTouchedState((current) => ({
      ...current,
      [fieldName]: value,
    }));
  }, []);

  // Reset form values, errors and touched state
  const reset = useCallback(() => {
    const nextValues = structuredClone(initialValues);

    commitValues(nextValues);

    manualErrorsRef.current = {};
    validationErrorsRef.current = {};
    setManualErrors({});
    setValidationErrorsState({});

    setTouchedState({});

    onReset?.(structuredClone(nextValues));
  }, [initialValues, commitValues, onReset]);

  return {
    // State
    values,
    errors,
    manualErrors,
    validationErrors,
    touched,

    // Value methods
    getValues,
    getValue,
    setValue,
    setValues,

    // Error methods
    setError,
    clearError,
    clearErrors,
    getErrors,
    getBlockingErrors,
    getValidationErrors,
    setValidationErrors,
    setValidationFieldError,

    // Field interaction methods
    setTouched,

    // Form lifecycle methods
    reset,
    syncValues,
  };
};
