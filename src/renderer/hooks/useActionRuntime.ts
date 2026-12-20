"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AnyFormNode, FormEvent, FormSchema, FormValues, JsonValue, NodeAction, NodeEvent } from "../../types";
import { createDefaultActionRegistry, executeActionSequence } from "../../core/actions";
import type { ActionExecutionState, ActionRegistry, ActionResult, ActionRuntime, ActionSequenceResult, CustomActionHandlers } from "../../core/actions";
import type { FieldOption } from "../../components/shared/fieldOptions";
import type { FormValidationResult } from "../../core/validation";

interface Options {
  schema: FormSchema;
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
    const key = `${node?.id ?? "form"}:${event}`;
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
      result = await executeActionSequence(actions, {
        executionId, event, nodeId: node?.id, schema: api.schema,
        registry: api.registry ?? defaultRegistry, signal: controller.signal,
        createRuntime: (action): ActionRuntime => ({
          action, payload: action.payload ?? {}, formId: api.schema.id, nodeId: node?.id, node,
          fieldName: node?.category === "field" ? node.fieldName : undefined,
          event, eventData, signal: controller.signal, values: api.getValues(),
          getValues: api.getValues, getValue: api.getValue,
          setValue: (name, value) => { if (!controller.signal.aborted) api.setValue(name, value); },
          patchValues: (values) => { if (!controller.signal.aborted) api.patchValues(values); },
          clearValue: (name) => { if (!controller.signal.aborted) api.clearValue(name); },
          setError: (name, message) => { if (!controller.signal.aborted) api.setError(name, message); },
          clearError: (name) => { if (!controller.signal.aborted) api.clearError(name); },
          setFieldOptions: (name, value) => { if (!controller.signal.aborted) setFieldOptions(name, value); },
          clearFieldOptions: (name) => { if (!controller.signal.aborted) clearFieldOptions(name); },
          focusField: (name) => { if (!controller.signal.aborted) api.focusField(name); },
          validate: api.validate, submit: api.submit, reset: () => {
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

  const dispatchNodeEvent = useCallback((node: AnyFormNode, event: NodeEvent) => {
    let actions = node.events?.[event] ?? [];
    if (node.type === "button" && event === "click" && actions.length === 0) {
      const buttonType = node.props.buttonType;
      if (buttonType === "submit" || buttonType === "reset") actions = [{ id: `${node.id}:legacy:${buttonType}`, type: buttonType }];
    }
    return executeActions(actions, event, node);
  }, [executeActions]);
  const dispatchFormEvent = useCallback((event: FormEvent) => executeActions(current.current.schema.events?.[event] ?? [], event), [executeActions]);

  return { executeActions, dispatchNodeEvent, dispatchFormEvent, cancelActions, active, recent,
    fieldOptions, setFieldOptions, clearFieldOptions, resetOptions };
};
