"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AnyFormNode, FormEvent, FormSchema, FormValues, JsonValue, NodeAction, NodeEvent } from "../../types";
import { createDefaultActionRegistry, executeActionSequence } from "../../core/actions";
import type { ActionExecutionState, ActionRegistry, ActionResult, ActionRuntime, ActionSequenceResult, CustomActionHandlers } from "../../core/actions";
import type { FieldOption } from "../../components/shared/fieldOptions";
import type { FormValidationResult } from "../../core/validation";
import type { StepNavigationResult } from "../../types";
import type { ConditionOperatorRegistry } from "../../core/conditions";

interface Options {
  schema: FormSchema;
  conditionOperators?: ConditionOperatorRegistry;
  registry?: ActionRegistry;
  handlers?: CustomActionHandlers;
  getValues: () => FormValues;
  getValue: (name: string) => JsonValue | undefined;
  setValue: (name: string, value: JsonValue) => void;
  patchValues: (values: Partial<FormValues>) => void;
  clearValue: (name: string) => void;
  setError: (name: string, message: string) => void;
  clearError: (name: string) => void;
  focusField: (name: string) => void;
  validate: (scope?: NodeAction["validationScope"]) => Promise<FormValidationResult>;
  submit: () => Promise<"success" | "validation_failed" | "failed">;
  reset: () => void;
  nextStep?: () => Promise<StepNavigationResult>;
  previousStep?: () => Promise<StepNavigationResult>;
  goToStep?: (stepId: string) => Promise<StepNavigationResult>;
  reloadDataSource?: (fieldName: string) => void;
  clearDataSourceOptions?: (fieldName: string) => void;
  onFieldOptionsChange?: (name: string, options?: FieldOption[]) => void;
  onStart?: (state: ActionExecutionState) => void;
  onComplete?: (result: ActionSequenceResult) => void;
  onError?: (result: ActionResult, state: ActionExecutionState) => void;
}

export const useActionRuntime = (options: Options) => {
  const current = useRef(options);
  useLayoutEffect(() => { current.current = options; });
  const defaultRegistry = useMemo(() => createDefaultActionRegistry(), []);
  const controllers = useRef(new Map<string, AbortController>());
  const mounted = useRef(true);
  const activeKeys = useRef(new Map<string, string>());
  const [active, setActive] = useState<ActionExecutionState[]>([]);
  const [recent, setRecent] = useState<ActionExecutionState[]>([]);
  const [fieldOptions, setFieldOptionsState] = useState<Record<string, FieldOption[]>>({});
  const previousSchema = useRef(options.schema);

  const cancelActions = useCallback(() => {
    controllers.current.forEach((controller) => controller.abort());
    controllers.current.clear();
    activeKeys.current.clear();
    setActive([]);
  }, []);
  useEffect(() => {
    mounted.current = true;
    const activeControllers = controllers.current;
    return () => {
      mounted.current = false;
      activeControllers.forEach((controller) => controller.abort());
      activeControllers.clear();
    };
  }, []);
  useLayoutEffect(() => {
    if (previousSchema.current === options.schema) return;
    previousSchema.current = options.schema;
    controllers.current.forEach((controller) => controller.abort());
    controllers.current.clear();
    activeKeys.current.clear();
    queueMicrotask(() => { setActive([]); setFieldOptionsState({}); });
  }, [options.schema, cancelActions]);

  const setFieldOptions = useCallback((name: string, value: FieldOption[]) => {
    current.current.onFieldOptionsChange?.(name, value);
    setFieldOptionsState((previous) => ({ ...previous, [name]: value.map((option) => ({ ...option })) }));
  }, []);
  const clearFieldOptions = useCallback((name: string) => {
    current.current.onFieldOptionsChange?.(name);
    setFieldOptionsState((previous) => {
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }, []);
  const resetOptions = useCallback(() => setFieldOptionsState({}), []);

  const executeActions = useCallback(async (
    actions: readonly NodeAction[], event: NodeEvent | FormEvent | "imperative", node?: AnyFormNode,
    eventData?: Record<string, JsonValue>,
  ): Promise<ActionSequenceResult> => {
    const executionId = crypto.randomUUID();
    const key = `${node?.id ?? "form"}:${eventData?.itemId ?? ""}:${event}`;
    if (event === "click" && activeKeys.current.has(key)) {
      return { executionId, nodeId: node?.id, event, status: "skipped", results: [] };
    }
    if (event === "change") {
      const previousId = activeKeys.current.get(key);
      if (previousId) controllers.current.get(previousId)?.abort();
    }
    const controller = new AbortController();
    controllers.current.set(executionId, controller);
    activeKeys.current.set(key, executionId);
    const state: ActionExecutionState = { executionId, nodeId: node?.id, event, status: "running", startedAt: Date.now() };
    setActive((previous) => [...previous.filter((item) => item.executionId !== executionId), state]);
    current.current.onStart?.(state);
    let result: ActionSequenceResult;
    try {
      const api = current.current;
      const collectionName = typeof eventData?.collectionName === "string" ? eventData.collectionName : null;
      const recordIndex = typeof eventData?.recordIndex === "number" ? eventData.recordIndex : null;
      const walk = (items: AnyFormNode[]): AnyFormNode[] =>
        items.flatMap((item) => [item, ...walk(item.children ?? [])]);
      const repeater = collectionName ? walk(api.schema.nodes)
        .find((item) => item.type === "repeater" && item.props.fieldName === collectionName) : undefined;
      const localFields = new Set<string>();
      const collectLocal = (items: AnyFormNode[]) => items.forEach((item) => {
        if (item.category === "field") localFields.add(item.fieldName);
        if (item.children) collectLocal(item.children);
      });
      if (repeater) collectLocal(repeater.children ?? []);
      const scopeName = (name: string) => collectionName && recordIndex !== null && localFields.has(name)
        ? `${collectionName}[${recordIndex}].${name}` : name;
      const scopedValues = (): FormValues => {
        const all = api.getValues();
        const records = collectionName ? all[collectionName] : undefined;
        const record = Array.isArray(records) && recordIndex !== null ? records[recordIndex] : undefined;
        return record && typeof record === "object" && !Array.isArray(record) ? { ...all, ...record } : all;
      };
      result = await executeActionSequence(actions, {
        executionId, event, nodeId: node?.id, schema: api.schema,
        registry: api.registry ?? defaultRegistry, signal: controller.signal,
        conditionOperators: api.conditionOperators,
        createRuntime: (action): ActionRuntime => ({
          action, payload: action.payload ?? {}, formId: api.schema.id, nodeId: node?.id, node,
          fieldName: node?.category === "field" ? node.fieldName : undefined,
          event, eventData, signal: controller.signal, values: scopedValues(),
          getValues: scopedValues, getValue: (name) => api.getValue(scopeName(name)),
          setValue: (name, value) => { if (!controller.signal.aborted) api.setValue(scopeName(name), value); },
          patchValues: (values) => { if (!controller.signal.aborted) for (const [name, value] of Object.entries(values)) {
            if (value !== undefined) api.setValue(scopeName(name), value);
          } },
          clearValue: (name) => { if (!controller.signal.aborted) api.clearValue(scopeName(name)); },
          setError: (name, message) => { if (!controller.signal.aborted) api.setError(scopeName(name), message); },
          clearError: (name) => { if (!controller.signal.aborted) api.clearError(scopeName(name)); },
          setFieldOptions: (name, value) => { if (!controller.signal.aborted) setFieldOptions(scopeName(name), value); },
          clearFieldOptions: (name) => { if (!controller.signal.aborted) clearFieldOptions(scopeName(name)); },
          reloadDataSource: (name) => { if (!controller.signal.aborted) api.reloadDataSource?.(name); },
          clearDataSourceOptions: (name) => { if (!controller.signal.aborted) api.clearDataSourceOptions?.(name); },
          focusField: (name) => { if (!controller.signal.aborted) api.focusField(scopeName(name)); },
          validate: (scope) => api.validate(scope?.type === "fields" ? {
            type: "fields", fields: scope.fields.map(scopeName) } : scope),
          nextStep: ["stepLeave", "stepEnter", "stepChange"].includes(event) ? undefined : api.nextStep,
          previousStep: ["stepLeave", "stepEnter", "stepChange"].includes(event) ? undefined : api.previousStep,
          goToStep: ["stepLeave", "stepEnter", "stepChange"].includes(event) ? undefined : api.goToStep,
          submit: api.submit, reset: () => {
            controllers.current.forEach((activeController, id) => { if (id !== executionId) activeController.abort(); });
            api.reset();
          },
          getField: (name) => {
            const visit = (nodes: AnyFormNode[]): AnyFormNode | undefined => {
              for (const candidate of nodes) {
                if (candidate.category === "field" && candidate.fieldName === name) return candidate;
                const child = visit(candidate.children ?? []);
                if (child) return child;
              }
            };
            return visit(api.schema.nodes);
          },
          runCustom: async (name, context) => {
            const handler = api.handlers?.[name];
            if (!handler) throw new Error(`Custom action handler "${name}" is not registered.`);
            return handler(context);
          },
        }),
        onActionResult: (item) => {
          if (["failed", "validation_failed", "unsupported"].includes(item.status)) current.current.onError?.(item, state);
        },
      });
    } finally {
      controllers.current.delete(executionId);
      if (activeKeys.current.get(key) === executionId) activeKeys.current.delete(key);
    }
    const completed: ActionExecutionState = { ...state, status: result.status === "skipped" ? "success" : result.status,
      actionId: result.failedActionId, error: result.results.find((item) => item.actionId === result.failedActionId)?.message,
      completedAt: Date.now() };
    if (mounted.current) {
      setActive((previous) => previous.filter((item) => item.executionId !== executionId));
      setRecent((previous) => [completed, ...previous].slice(0, 20));
      current.current.onComplete?.(result);
    }
    return result;
  }, [defaultRegistry, setFieldOptions, clearFieldOptions]);

  const dispatchNodeEvent = useCallback((node: AnyFormNode, event: NodeEvent,
    eventData?: Record<string, JsonValue>) => {
    let actions = node.events?.[event] ?? [];
    if (node.type === "button" && event === "click" && actions.length === 0) {
      const buttonType = node.props.buttonType;
      if (buttonType === "submit" || buttonType === "reset") actions = [{ id: `${node.id}:legacy:${buttonType}`, type: buttonType }];
    }
    return executeActions(actions, event, node, eventData);
  }, [executeActions]);
  const dispatchFormEvent = useCallback((event: FormEvent, eventData?: Record<string, JsonValue>) =>
    executeActions(current.current.schema.events?.[event] ?? [], event, undefined, eventData), [executeActions]);

  return { executeActions, dispatchNodeEvent, dispatchFormEvent, cancelActions, active, recent,
    fieldOptions, setFieldOptions, clearFieldOptions, resetOptions };
};
