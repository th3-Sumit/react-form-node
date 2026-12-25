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
import { useFormSteps } from "../hooks/useFormSteps";
import { useDataSources } from "../hooks/useDataSources";
import { getSteps, getStepFields, getStepChangeDetails, getStepValues as pickStepValues } from "../../core/steps";
import { flattenNodes } from "../../core/engine";
import { evaluateCalculations } from "../../core/calculations";
import type { ActionValidationScope } from "../../types";
import { createDefaultValidationRegistry, validateForm } from "../../core/validation";
import { validateRepeaters } from "../../core/validation/validateRepeaters";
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
  extensions,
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
  actionRegistry: customActionRegistry,
  actions,
  googleMapsApiKey,
  dataSources: customDataSources,
  activeStepId,
  defaultStepId,
  onStepChange,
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

  if (extensions && customRegistry) throw new Error("Pass either extensions or registry to FormRenderer, not both.");
  if (extensions && customValidationRegistry) throw new Error("Pass either extensions or validationRegistry to FormRenderer, not both.");
  if (extensions && customActionRegistry) throw new Error("Pass either extensions or actionRegistry to FormRenderer, not both.");
  const registry = customRegistry ?? extensions?.components ?? defaultRegistry;
  const defaultValidationRegistry = useMemo(() => createDefaultValidationRegistry(), []);
  const validationRegistry = customValidationRegistry ?? extensions?.validators ?? defaultValidationRegistry;
  const actionRegistry = customActionRegistry ?? extensions?.actions;
  const dataSources = useMemo(() => ({ ...extensions?.dataSources, ...customDataSources }), [extensions, customDataSources]);

  const form = useFormState({
    schema,
    calculationFunctions: extensions?.calculationFunctions,
    defaultValues,
    values,
    errors,
    onChange,
    onReset,
  });
  const dynamicSources = useDataSources(schema, form.values, dataSources, form.setValue);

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
  const formEventRef = useRef<(event: "mount" | "submit" | "submitSuccess" | "submitError" | "reset" | "stepLeave" | "stepEnter" | "stepChange",
    eventData?: Record<string, JsonValue>) => Promise<unknown>>(async () => undefined);
  const resetEventRef = useRef(false);
  const resetOptionsRef = useRef<() => void>(() => undefined);
  const cancelActionsRef = useRef<() => void>(() => undefined);
  const suppressFocusRef = useRef(false);
  const submitOutcomeRef = useRef<"success" | "validation_failed" | "failed">("success");
  const submittedRef = useRef(false);
  const uploadStatuses = useRef(new Map<string, "pending" | "error">());
  const fieldOptionsRef = useRef<Record<string, import("../../components/shared/fieldOptions").FieldOption[]>>({});
  const runtime = useMemo(() => resolveFormState(schema, form.values,
    { device, disabled, readOnly, components: registry, conditionOperators: extensions?.conditionOperators }),
    [schema, form.values, device, disabled, readOnly, registry, extensions]);
  const snapshot = useCallback(() => {
    const currentValues = getValues();
    const currentRuntime = resolveFormState(schema, currentValues,
      { device, disabled, readOnly, components: registry, conditionOperators: extensions?.conditionOperators });
    return { currentValues, currentRuntime };
  }, [getValues, schema, device, disabled, readOnly, registry, extensions]);
  const calculate = useCallback(() => {
    const { currentValues, currentRuntime } = snapshot();
    const normal = validateForm(schema, currentValues, validationRegistry,
      { runtime: currentRuntime, validators, components: registry,
        fieldOptions: { ...dynamicSources.options, ...fieldOptionsRef.current } });
    const repeated = validateRepeaters(schema, currentValues, validationRegistry,
      { runtime: currentRuntime, device, components: registry, validators,
        conditionOperators: extensions?.conditionOperators });
    const calculations = evaluateCalculations(schema, currentValues, extensions?.calculationFunctions);
    const missingIssues = flattenNodes(schema).filter(({ node }) => node.category === "field" &&
      (!registry.get(node.type) || registry.get(node.type)?.category !== "field"))
      .map(({ node }) => ({ nodeId: node.id, fieldName: node.category === "field" ? node.fieldName : "",
        ruleId: "unregistered-component", ruleType: "component", kind: "configuration" as const,
        message: `Component "${node.type}" is not registered.` }));
    const calculationIssues = Object.entries(calculations.errors).map(([fieldName, message]) => ({
      nodeId: currentRuntime.fields.find((item) => item.node.category === "field" && item.node.fieldName === fieldName)?.node.id ?? "",
      fieldName, ruleId: "calculation", ruleType: "calculation", kind: "configuration" as const, message,
    }));
    return { valid: normal.valid && repeated.valid && calculationIssues.length === 0 && missingIssues.length === 0,
      issues: [...normal.issues, ...repeated.issues, ...calculationIssues, ...missingIssues],
      errors: { ...normal.errors, ...repeated.errors, ...calculations.errors,
        ...Object.fromEntries(missingIssues.map((issue) => [issue.fieldName, issue.message])) } };
  }, [snapshot, schema, validationRegistry, validators, registry, device, dynamicSources.options,
    extensions?.calculationFunctions, extensions?.conditionOperators]);
  const applyValidation = useCallback((result: FormValidationResult) => {
    setValidationErrors(result.errors);
    onValidationChange?.(result);
    return result;
  }, [setValidationErrors, onValidationChange]);
  const validate = useCallback(() => applyValidation(calculate()), [applyValidation, calculate]);
  const validateField = useCallback((fieldName: string) => {
    const addressed = /^([^[]+)\[(\d+)\]\.([^.[\]]+)$/.exec(fieldName);
    const exists = addressed ? flattenNodes(schema).some(({ node }) => node.type === "repeater" &&
      node.category === "layout" && node.props.fieldName === addressed[1] &&
      Array.isArray(getValues()[addressed[1]]) && Number(addressed[2]) < (getValues()[addressed[1]] as unknown[]).length &&
      flattenNodes({ ...schema, nodes: node.children }).some(({ node: child }) => child.category === "field" && child.fieldName === addressed[3]))
      : snapshot().currentRuntime.fields.some((state) => state.node.category === "field" && state.node.fieldName === fieldName);
    if (!exists) return { valid: false, fieldName, issues: [{ nodeId: "", fieldName, ruleId: "", ruleType: "field",
      message: `Field "${fieldName}" was not found.`, kind: "configuration" as const }] };
    const result = calculate();
    setValidationFieldError(fieldName, result.errors[fieldName]);
    onValidationChange?.(result);
    const issues = result.issues.filter((issue) => issue.fieldName === fieldName);
    return { valid: issues.length === 0, fieldName, issues };
  }, [calculate, snapshot, setValidationFieldError, onValidationChange, schema, getValues]);
  const validateCurrent = useCallback((stepId: string) => {
    const step = getSteps(schema).find((item) => item.id === stepId);
    if (!step) return false;
    const uploading = flattenNodes({ ...schema, nodes: step.children }).some(({ node }) =>
      [...uploadStatuses.current.keys()].some((key) => key === node.id || key.startsWith(`${node.id}:`)));
    if (uploading) {
      setValidationSummary("Wait for this step's uploads to finish or resolve upload errors.");
      return false;
    }
    const names = new Set(getStepFields(step));
    const inStep = (name: string) => names.has(name) || [...names].some((collection) => name.startsWith(`${collection}[`));
    const checked = calculate();
    const issues = checked.issues.filter((issue) => issue.fieldName && inStep(issue.fieldName));
    const next = getValidationErrors();
    for (const name of new Set([...names, ...Object.keys(checked.errors).filter(inStep)])) {
      if (checked.errors[name]) { next[name] = checked.errors[name]; setTouched(name); }
      else delete next[name];
    }
    setValidationErrors(next);
    const result = { ...checked, valid: issues.length === 0, issues,
      errors: Object.fromEntries(Object.entries(checked.errors).filter(([name]) => inStep(name))) };
    onValidationChange?.(result);
    return result.valid;
  }, [schema, calculate, getValidationErrors, setValidationErrors, setTouched, onValidationChange]);
  const getStepValues = useCallback((stepIdOrKey: string) => pickStepValues(schema, getValues(), stepIdOrKey),
    [schema, getValues]);
  const steps = useFormSteps({ schema, runtime, activeStepId, defaultStepId, validateCurrent,
    onStepChange: (next, previous) => {
      const details = getStepChangeDetails(schema, getValues(), next, previous);
      if (details) onStepChange?.(next, previous, details);
      const all = getSteps(schema).map((step) => step.id);
      const direction = previous === null ? "initial" : all.indexOf(next) > all.indexOf(previous) ? "forward" : "backward";
      const metadata = { previousStepId: previous, currentStepId: next, direction };
      void (async () => {
        if (previous) await formEventRef.current("stepLeave", metadata);
        await formEventRef.current("stepEnter", metadata);
        await formEventRef.current("stepChange", metadata);
      })();
    } });
  const isValid = useCallback(() => calculate().valid && Object.keys(getBlockingErrors()).length === 0,
    [calculate, getBlockingErrors]);
  const focusFirstError = useCallback((result: FormValidationResult) => {
    const first = result.issues.find((issue) => issue.fieldName);
    if (!first) return;
    const controls = formRootRef.current?.querySelectorAll<HTMLElement>("input[name], select[name], textarea[name]");
    const target = Array.from(controls ?? []).find((control) => control.getAttribute("name") === first.fieldName);
    const reveal = (control: HTMLElement) => {
      const containers: HTMLElement[] = [];
      for (let parent = control.parentElement; parent; parent = parent.parentElement) {
        if (parent.hasAttribute("data-rfn-panel-id")) containers.unshift(parent);
      }
      for (const container of containers) formRootRef.current?.dispatchEvent(
        new CustomEvent("rfn:reveal-container", { detail: container.getAttribute("data-rfn-panel-id") }));
      requestAnimationFrame(() => control.focus());
    };
    if (target) {
      const host = target.closest<HTMLElement>("[data-rfn-step-host]");
      const stepId = host?.getAttribute("data-rfn-step-host");
      if (stepId && stepId !== steps.state.activeStepId) {
        steps.revealError(stepId);
        requestAnimationFrame(() => reveal(target));
      } else reveal(target);
    }
    else if (schema.settings.mode === "multiStep") {
      const stepId = steps.findStepForField(first.fieldName);
      if (stepId) {
        steps.revealError(stepId);
        requestAnimationFrame(() => {
          const controls = formRootRef.current?.querySelectorAll<HTMLElement>("input[name], select[name], textarea[name]");
          const found = Array.from(controls ?? []).find((control) => control.getAttribute("name") === first.fieldName);
          if (found) reveal(found);
        });
      }
    }
  }, [schema.settings.mode, steps]);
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
    if (fieldName.includes("[")) {
      if (result.errors[fieldName]) next[fieldName] = result.errors[fieldName];
      else delete next[fieldName];
      setValidationErrors(next);
      onValidationChange?.(result);
      return;
    }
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
    const recordPrefix = `${fieldName}[`;
    if (Object.keys(result.errors).some((name) => name.startsWith(recordPrefix)) ||
      Object.keys(next).some((name) => name.startsWith(recordPrefix))) {
      for (const name of Object.keys(next)) if (name.startsWith(recordPrefix)) delete next[name];
      for (const [name, message] of Object.entries(result.errors)) if (name.startsWith(recordPrefix)) next[name] = message;
      if (result.errors[fieldName]) next[fieldName] = result.errors[fieldName];
      else delete next[fieldName];
    }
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
    const addressed = /^([^[]+)\[(\d+)\]\.([^.[\]]+)$/.exec(fieldName);
    if (addressed) {
      const collection = addressed[1];
      const index = Number(addressed[2]);
      const records = getValues()[collection];
      if (!Array.isArray(records) || index >= records.length || !records[index] ||
        typeof records[index] !== "object" || Array.isArray(records[index])) return;
      const next = records.map((item, position) => position === index
        ? { ...(item as Record<string, JsonValue>), [addressed[3]]: value } : item);
      setStateValue(collection, next);
      handleFieldChange(collection);
    } else {
      setStateValue(fieldName, value);
      handleFieldChange(fieldName);
    }
  }, [setStateValue, handleFieldChange, getValues]);
  const getValue = useCallback((fieldName: string): JsonValue | undefined => {
    const addressed = /^([^[]+)\[(\d+)\]\.([^.[\]]+)$/.exec(fieldName);
    if (!addressed) return form.getValue(fieldName);
    const records = getValues()[addressed[1]];
    const record = Array.isArray(records) ? records[Number(addressed[2])] : undefined;
    return record && typeof record === "object" && !Array.isArray(record)
      ? structuredClone(record[addressed[3]]) : undefined;
  }, [form, getValues]);
  const setValues = useCallback((nextValues: FormValues) => {
    setStateValues(nextValues);
    if (submittedRef.current || schema.settings.validationMode === "onChange") {
      const result = validate();
      if (submittedRef.current) setValidationSummary(result.issues[0]?.message ?? Object.values(getBlockingErrors())[0] ?? null);
    }
  }, [setStateValues, schema.settings.validationMode, validate, getBlockingErrors]);

  const submittingRef = useRef(false);
  const [resetVersion, setResetVersion] = useState(0);
  const setUploadStatus = useCallback((nodeId: string, status: "idle" | "pending" | "error") => {
    if (status === "idle") uploadStatuses.current.delete(nodeId);
    else uploadStatuses.current.set(nodeId, status);
  }, []);

  const resetForm = useCallback((fromAction = false) => {
    if (!fromAction) cancelActionsRef.current();
    resetOptionsRef.current();
    dynamicSources.reset();
    uploadStatuses.current.clear();
    setResetVersion((current) => current + 1);
    resetState();
    steps.resetSteps();
    submittedRef.current = false;
    setValidationSummary(null);
    if (!resetEventRef.current) {
      resetEventRef.current = true;
      void formEventRef.current("reset").finally(() => { resetEventRef.current = false; });
    }
  }, [resetState, steps, dynamicSources]);

  const submit = useCallback(async () => {
    if (
      disabled ||
      readOnly ||
      submittingRef.current
    ) {
      submitOutcomeRef.current = "failed";
      return;
    }
    if (schema.settings.mode === "multiStep") {
      const eligible = steps.state.eligibleStepIds;
      if (!eligible.length || steps.state.activeStepId !== eligible[eligible.length - 1]) {
        submitOutcomeRef.current = "failed";
        setValidationSummary("Complete the steps before submitting.");
        return;
      }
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
      const submissionValues = getSubmissionValues(schema, currentValues, currentRuntime, device,
        extensions?.conditionOperators);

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
    device,
    extensions,
    disabled,
    readOnly,
    validate,
    getBlockingErrors,
    onInvalidSubmit,
    focusFirstError,
    snapshot,
    onSubmit,
    onSubmitError,
    steps,
  ]);

  const validateScope = useCallback(async (scope?: ActionValidationScope): Promise<FormValidationResult> => {
    if (!scope || scope.type === "form") return validate();
    if (scope.type === "currentStep") {
      const current = steps.state.activeStepId;
      if (!current) throw new Error("No active step is available.");
      const valid = validateCurrent(current);
      const names = new Set(getStepFields(getSteps(schema).find((step) => step.id === current)!));
      const inStep = (name: string) => names.has(name) || [...names].some((collection) => name.startsWith(`${collection}[`));
      const checked = calculate();
      return { ...checked, valid, issues: checked.issues.filter((issue) => issue.fieldName && inStep(issue.fieldName)),
        errors: Object.fromEntries(Object.entries(checked.errors).filter(([name]) => inStep(name))) };
    }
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
  }, [validate, calculate, getValidationErrors, setValidationErrors, onValidationChange, steps, schema, validateCurrent]);
  const focusField = useCallback((name: string) => {
    const controls = formRootRef.current?.querySelectorAll<HTMLElement>("input[name], select[name], textarea[name], [data-rfn-field-name]");
    const match = Array.from(controls ?? []).find((control) => control.getAttribute("name") === name || control.getAttribute("data-rfn-field-name") === name);
    if (match && document.activeElement !== match) {
      suppressFocusRef.current = true;
      try { match.focus(); } finally { suppressFocusRef.current = false; }
    }
  }, []);
  const clearValue = useCallback((name: string) => {
    const addressed = /^([^[]+)\[(\d+)\]\.([^.[\]]+)$/.exec(name);
    const state = addressed ? snapshot().currentRuntime.fields.find((entry) => entry.node.category === "field" &&
      entry.node.fieldName === addressed[3]) : snapshot().currentRuntime.fields.find((entry) => entry.node.category === "field" && entry.node.fieldName === name);
    if (!state) throw new Error(`Field "${name}" was not found.`);
    const type = state.node.type;
    const empty: JsonValue = ["multiSelect", "checkboxGroup", "tags"].includes(type) ||
      (["file", "imageUpload"].includes(type) && state.node.props.multiple === true) ? [] :
      ["checkbox", "switch"].includes(type) ? false : type === "dateRange" ? { start: "", end: "" } :
      ["number", "rating", "range", "file", "imageUpload", "signature"].includes(type) ? null : "";
    setValue(name, empty);
  }, [snapshot, setValue]);
  const actionRuntime = useActionRuntime({
    schema, registry: actionRegistry, conditionOperators: extensions?.conditionOperators,
    handlers: actions, getValues, getValue,
    setValue, patchValues: (patch) => setValues({ ...getValues(), ...patch } as FormValues), clearValue, setError: form.setError, clearError: form.clearError,
    focusField, validate: validateScope,
    submit: async () => { try { await submit(); } catch { return "failed"; } return submitOutcomeRef.current; },
    nextStep: steps.nextStep, previousStep: steps.previousStep, goToStep: steps.goToStep,
    reloadDataSource: dynamicSources.reload, clearDataSourceOptions: dynamicSources.clear,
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
    getValue,
    getStepValues,
    setValue,
    setValues,
    reset: resetForm,
    validate,
    validateField,
    isValid,
    runtime,
    formRootRef,
    setFormRoot: (element: HTMLFormElement | null) => { formRootRef.current = element; },
    handleFieldBlur,
    handleFieldChange,
    validationSummary,

    schema,
    device,
    effectiveSettings: resolveResponsiveFormSettings(schema.settings, device),
    registry,
    conditionOperators: extensions?.conditionOperators,
    disabled,
    readOnly,
    isSubmitting,
    googleMapsApiKey,
    onUpload,
    setUploadStatus,
    resetVersion,
    fieldOptions: { ...dynamicSources.options, ...actionRuntime.fieldOptions },
    manualFieldOptions: actionRuntime.fieldOptions,
    dataSourceStatuses: dynamicSources.statuses,
    dataSources,
    reloadDataSource: dynamicSources.reload,
    setFieldOptions: setRuntimeFieldOptions,
    clearFieldOptions: clearRuntimeFieldOptions,
    actionState: { active: actionRuntime.active, recent: actionRuntime.recent },
    getActionState: () => ({ active: actionRuntime.active, recent: actionRuntime.recent }),
    executeActions: (items, event = "imperative") => actionRuntime.executeActions(items, event),
    dispatchNodeEvent: actionRuntime.dispatchNodeEvent,
    isActionFocus: () => suppressFocusRef.current,

    submit,
    getSteps: () => steps.steps,
    getCurrentStep: () => steps.steps.find((item) => item.id === steps.state.activeStepId) ?? null,
    getStepState: () => steps.state,
    nextStep: steps.nextStep,
    previousStep: steps.previousStep,
    goToStep: steps.goToStep,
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
