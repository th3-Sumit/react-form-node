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
  JsonValue,
  FormValues,
} from "../../types";
import { resolveResponsiveFormSettings } from "../../core/responsive";
import { resolveFormState } from "../../core/runtime";
import { getConditionDependencies } from "../../core/conditions";
import { useActionRuntime } from "../hooks/useActionRuntime";
import type { ActionValidationScope } from "../../types";
import { createDefaultValidationRegistry, validateForm } from "../../core/validation";
import type { FormValidationResult } from "../../core/validation";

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
  device = "mobile",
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
  onInvalidSubmit,
  onValidationChange,
  validationRegistry: customValidationRegistry,
  validators,
  actionRegistry,
  actions,
  onActionStart,
  onActionComplete,
  onActionError,
  onUpload,
  renderUnknownComponent,
  children,
}: FormProviderProps) => {
  const defaultRegistry = useMemo(
    () => createDefaultRegistry(),
    []
  );

  const registry =
    customRegistry ?? defaultRegistry;
  const defaultValidationRegistry = useMemo(() => createDefaultValidationRegistry(), []);
  const validationRegistry = customValidationRegistry ?? defaultValidationRegistry;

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
    setValidationErrors,
    setValidationFieldError,
    getBlockingErrors,
    getValidationErrors,
    setTouched,
    reset: resetState,
    setValue: setStateValue,
    setValues: setStateValues,
  } = form;

  useLayoutEffect(() => {
    syncValues();
  }, [syncValues]);

  const [isSubmitting, setIsSubmitting] =
    useState(false);
  const [validationSummary, setValidationSummary] = useState<string | null>(null);
  const formRootRef = useRef<HTMLFormElement>(null);
  const formEventRef = useRef<(event: "mount" | "submit" | "submitSuccess" | "submitError" | "reset") => Promise<unknown>>(async () => undefined);
  const resetEventRef = useRef(false);
  const resetOptionsRef = useRef<() => void>(() => undefined);
  const cancelActionsRef = useRef<() => void>(() => undefined);
  const suppressFocusRef = useRef(false);
  const submitOutcomeRef = useRef<"success" | "validation_failed" | "failed">("success");
  const submittedRef = useRef(false);
  const fieldOptionsRef = useRef<Record<string, import("../../components/shared/fieldOptions").FieldOption[]>>({});
  const runtime = useMemo(() => resolveFormState(schema, form.values,
    { device, disabled, readOnly, components: registry }),
    [schema, form.values, device, disabled, readOnly, registry]);
  const snapshot = useCallback(() => {
    const currentValues = getValues();
    const currentRuntime = resolveFormState(schema, currentValues,
      { device, disabled, readOnly, components: registry });
    return { currentValues, currentRuntime };
  }, [getValues, schema, device, disabled, readOnly, registry]);
  const calculate = useCallback(() => {
    const { currentValues, currentRuntime } = snapshot();
    return validateForm(schema, currentValues, validationRegistry,
      { runtime: currentRuntime, validators, components: registry, fieldOptions: fieldOptionsRef.current });
  }, [snapshot, schema, validationRegistry, validators, registry]);
  const applyValidation = useCallback((result: FormValidationResult) => {
    setValidationErrors(result.errors);
    onValidationChange?.(result);
    return result;
  }, [setValidationErrors, onValidationChange]);
  const validate = useCallback(() => applyValidation(calculate()), [applyValidation, calculate]);
  const validateField = useCallback((fieldName: string) => {
    const exists = snapshot().currentRuntime.fields.some((state) => state.node.category === "field" && state.node.fieldName === fieldName);
    if (!exists) return { valid: false, fieldName, issues: [{ nodeId: "", fieldName, ruleId: "", ruleType: "field",
      message: `Field "${fieldName}" was not found.`, kind: "configuration" as const }] };
    const result = calculate();
    setValidationFieldError(fieldName, result.errors[fieldName]);
    onValidationChange?.(result);
    const issues = result.issues.filter((issue) => issue.fieldName === fieldName);
    return { valid: issues.length === 0, fieldName, issues };
  }, [calculate, snapshot, setValidationFieldError, onValidationChange]);
  const isValid = useCallback(() => calculate().valid && Object.keys(getBlockingErrors()).length === 0,
    [calculate, getBlockingErrors]);
  const focusFirstError = useCallback((result: FormValidationResult) => {
    const first = result.issues.find((issue) => issue.fieldName);
    if (!first) return;
    const controls = formRootRef.current?.querySelectorAll<HTMLElement>("input[name], select[name], textarea[name]");
    const target = Array.from(controls ?? []).find((control) => control.getAttribute("name") === first.fieldName);
    target?.focus();
  }, []);
  const affectedFields = useCallback((fieldName: string) => {
    const affected = new Set([fieldName]);
    const walk = (nodes: AnyFormNode[], parentAffected: boolean) => {
      for (const node of nodes) {
        const conditional = Boolean(node.conditions?.some((rule) => rule.enabled !== false &&
          getConditionDependencies(rule.when).includes(fieldName)));
        const inherited = parentAffected || conditional;
        if (node.category === "field" && (inherited || node.validation?.some((rule) =>
          rule.enabled !== false && (rule.type === "matchesField" && rule.value === fieldName || rule.type === "custom"))))
          affected.add(node.fieldName);
        if (node.children) walk(node.children, inherited);
      }
    };
    walk(schema.nodes, false);
    return affected;
  }, [schema.nodes]);
  const handleFieldBlur = useCallback((fieldName: string) => {
    setTouched(fieldName);
    if (submittedRef.current) {
      const result = validate();
      setValidationSummary(result.issues[0]?.message ?? Object.values(getBlockingErrors())[0] ?? null);
      return;
    }
    if (schema.settings.validationMode !== "onBlur") return;
    const result = calculate();
    const next = getValidationErrors();
    const affected = affectedFields(fieldName);
    const { currentRuntime } = snapshot();
    for (const state of currentRuntime.fields) {
      if (state.node.category !== "field") continue;
      const name = state.node.fieldName;
      if (!state.shouldValidate || name === fieldName || affected.has(name) && form.touched[name]) {
        if (result.errors[name] && state.shouldValidate) next[name] = result.errors[name];
        else delete next[name];
      }
    }
    setValidationErrors(next);
    onValidationChange?.(result);
  }, [setTouched, validate, getBlockingErrors, schema.settings.validationMode, calculate, getValidationErrors, affectedFields, snapshot, form.touched, setValidationErrors, onValidationChange]);
  const handleFieldChange = useCallback((fieldName: string) => {
    if (submittedRef.current) {
      const result = validate();
      setValidationSummary(result.issues[0]?.message ?? Object.values(getBlockingErrors())[0] ?? null);
      return;
    }
    if (schema.settings.validationMode !== "onChange") return;
    const result = calculate();
    const next = getValidationErrors();
    const affected = affectedFields(fieldName);
    const { currentRuntime } = snapshot();
    for (const state of currentRuntime.fields) {
      if (state.node.category !== "field") continue;
      const name = state.node.fieldName;
      if (!state.shouldValidate || affected.has(name)) {
        if (result.errors[name] && state.shouldValidate) next[name] = result.errors[name];
        else delete next[name];
      }
    }
    setValidationErrors(next);
    onValidationChange?.(result);
  }, [schema.settings.validationMode, validate, getBlockingErrors, calculate, getValidationErrors, affectedFields, snapshot, setValidationErrors, onValidationChange]);
  const setValue = useCallback((fieldName: string, value: JsonValue) => {
    setStateValue(fieldName, value);
    handleFieldChange(fieldName);
  }, [setStateValue, handleFieldChange]);
  const setValues = useCallback((nextValues: FormValues) => {
    setStateValues(nextValues);
    if (submittedRef.current || schema.settings.validationMode === "onChange") {
      const result = validate();
      if (submittedRef.current) setValidationSummary(result.issues[0]?.message ?? Object.values(getBlockingErrors())[0] ?? null);
    }
  }, [setStateValues, schema.settings.validationMode, validate, getBlockingErrors]);

  const submittingRef = useRef(false);
  const uploadStatuses = useRef(new Map<string, "pending" | "error">());
  const [resetVersion, setResetVersion] = useState(0);
  const setUploadStatus = useCallback((nodeId: string, status: "idle" | "pending" | "error") => {
    if (status === "idle") uploadStatuses.current.delete(nodeId);
    else uploadStatuses.current.set(nodeId, status);
  }, []);

  const resetForm = useCallback((fromAction = false) => {
    if (!fromAction) cancelActionsRef.current();
    resetOptionsRef.current();
    uploadStatuses.current.clear();
    setResetVersion((current) => current + 1);
    resetState();
    submittedRef.current = false;
    setValidationSummary(null);
    if (!resetEventRef.current) {
      resetEventRef.current = true;
      void formEventRef.current("reset").finally(() => { resetEventRef.current = false; });
    }
  }, [resetState]);

  const submit = useCallback(async () => {
    if (
      disabled ||
      readOnly ||
      submittingRef.current
    ) {
      submitOutcomeRef.current = "failed";
      return;
    }

    submittingRef.current = true;
    await formEventRef.current("submit");

    const result = validate();
    const blockingErrors = getBlockingErrors();
    if (!result.valid || Object.keys(blockingErrors).length > 0) {
      submittedRef.current = true;
      const invalid = { ...result, valid: false, errors: { ...result.errors, ...blockingErrors } };
      setValidationSummary(result.issues[0]?.message ?? Object.values(blockingErrors)[0] ?? "Please correct the form errors.");
      onInvalidSubmit?.(invalid);
      focusFirstError(result);
      submitOutcomeRef.current = "validation_failed";
      submittingRef.current = false;
      return;
    }
    setValidationSummary(null);
    if (uploadStatuses.current.size > 0) {
      const error = new Error("Wait for uploads to finish or resolve upload errors before submitting.");
      onSubmitError?.(error);
      submitOutcomeRef.current = "failed";
      void formEventRef.current("submitError");
      submittingRef.current = false;
      throw error;
    }

    setIsSubmitting(true);

    try {
      const { currentValues, currentRuntime } = snapshot();
      const submissionValues = getSubmissionValues(schema, currentValues, currentRuntime);

      await onSubmit?.(submissionValues);
      submitOutcomeRef.current = "success";
      void formEventRef.current("submitSuccess");
    } catch (error) {
      onSubmitError?.(error);
      submitOutcomeRef.current = "failed";
      void formEventRef.current("submitError");

      throw error;
    } finally {
      submittingRef.current = false;

      setIsSubmitting(false);
    }
  }, [
    schema,
    disabled,
    readOnly,
    validate,
    getBlockingErrors,
    onInvalidSubmit,
    focusFirstError,
    snapshot,
    onSubmit,
    onSubmitError,
  ]);

  const validateScope = useCallback(async (scope?: ActionValidationScope): Promise<FormValidationResult> => {
    if (!scope || scope.type === "form") return validate();
    if (scope.type === "currentStep") throw new Error("Current-step validation is unavailable.");
    const checked = calculate();
    const names = new Set(scope.fields);
    const issues = checked.issues.filter((issue) => issue.fieldName && names.has(issue.fieldName));
    const scopedErrors = Object.fromEntries(Object.entries(checked.errors).filter(([name]) => names.has(name)));
    const next = getValidationErrors();
    for (const name of names) {
      if (scopedErrors[name]) next[name] = scopedErrors[name];
      else delete next[name];
    }
    setValidationErrors(next);
    const result = { ...checked, valid: issues.length === 0, issues, errors: scopedErrors };
    onValidationChange?.(result);
    return result;
  }, [validate, calculate, getValidationErrors, setValidationErrors, onValidationChange]);
  const focusField = useCallback((name: string) => {
    const controls = formRootRef.current?.querySelectorAll<HTMLElement>("input[name], select[name], textarea[name], [data-rfn-field-name]");
    const match = Array.from(controls ?? []).find((control) => control.getAttribute("name") === name || control.getAttribute("data-rfn-field-name") === name);
    if (match && document.activeElement !== match) {
      suppressFocusRef.current = true;
      try { match.focus(); } finally { suppressFocusRef.current = false; }
    }
  }, []);
  const clearValue = useCallback((name: string) => {
    const state = snapshot().currentRuntime.fields.find((entry) => entry.node.category === "field" && entry.node.fieldName === name);
    if (!state) throw new Error(`Field "${name}" was not found.`);
    const type = state.node.type;
    const empty: JsonValue = ["multiSelect", "checkboxGroup"].includes(type) ||
      (["file", "imageUpload"].includes(type) && state.node.props.multiple === true) ? [] :
      ["checkbox", "switch"].includes(type) ? false : type === "dateRange" ? { start: "", end: "" } :
      ["number", "rating", "range", "file", "imageUpload", "signature"].includes(type) ? null : "";
    setValue(name, empty);
  }, [snapshot, setValue]);
  const actionRuntime = useActionRuntime({
    schema, registry: actionRegistry, handlers: actions, getValues, getValue: form.getValue,
    setValue, patchValues: (patch) => setValues(patch as FormValues), clearValue, setError: form.setError, clearError: form.clearError,
    focusField, validate: validateScope,
    submit: async () => { try { await submit(); } catch { return "failed"; } return submitOutcomeRef.current; },
    reset: () => resetForm(true), onStart: onActionStart, onComplete: onActionComplete, onError: onActionError,
    onFieldOptionsChange: (name, options) => {
      const next = { ...fieldOptionsRef.current };
      if (options) next[name] = options;
      else delete next[name];
      fieldOptionsRef.current = next;
    },
  });
  const { resetOptions, fieldOptions, dispatchFormEvent, cancelActions } = actionRuntime;
  const setRuntimeFieldOptions = (name: string, options: import("../../components/shared/fieldOptions").FieldOption[]) => {
    fieldOptionsRef.current = { ...fieldOptionsRef.current, [name]: options };
    actionRuntime.setFieldOptions(name, options);
  };
  const clearRuntimeFieldOptions = (name: string) => {
    const next = { ...fieldOptionsRef.current };
    delete next[name];
    fieldOptionsRef.current = next;
    actionRuntime.clearFieldOptions(name);
  };
  useLayoutEffect(() => {
    resetOptionsRef.current = () => { fieldOptionsRef.current = {}; resetOptions(); };
    fieldOptionsRef.current = fieldOptions;
    formEventRef.current = dispatchFormEvent;
    cancelActionsRef.current = cancelActions;
  }, [resetOptions, fieldOptions, dispatchFormEvent, cancelActions]);
  useLayoutEffect(() => {
    void dispatchFormEvent("mount");
  }, [schema, dispatchFormEvent]);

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
    setValue,
    setValues,
    reset: resetForm,
    validate,
    validateField,
    isValid,
    runtime,
    formRootRef,
    handleFieldBlur,
    handleFieldChange,
    validationSummary,

    schema,
    device,
    effectiveSettings: resolveResponsiveFormSettings(schema.settings, device),
    registry,
    disabled,
    readOnly,
    isSubmitting,
    onUpload,
    setUploadStatus,
    resetVersion,
    fieldOptions: actionRuntime.fieldOptions,
    setFieldOptions: setRuntimeFieldOptions,
    clearFieldOptions: clearRuntimeFieldOptions,
    actionState: { active: actionRuntime.active, recent: actionRuntime.recent },
    getActionState: () => ({ active: actionRuntime.active, recent: actionRuntime.recent }),
    executeActions: (items, event = "imperative") => actionRuntime.executeActions(items, event),
    dispatchNodeEvent: actionRuntime.dispatchNodeEvent,
    isActionFocus: () => suppressFocusRef.current,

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
