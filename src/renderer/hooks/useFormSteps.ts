"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormSchema, StepNavigationResult, StepRuntimeState } from "../../types";
import type { ResolvedFormState } from "../../core/runtime";
import { getEligibleSteps, getStepFields, getStepInfo, resolveActiveStepId, resolveStepTarget } from "../../core/steps";

interface Options {
  schema: FormSchema;
  runtime: ResolvedFormState;
  activeStepId?: string;
  defaultStepId?: string;
  onStepChange?: (stepId: string, previousStepId: string | null) => void;
  validateCurrent: (stepId: string) => boolean;
}

export const useFormSteps = ({ schema, runtime, activeStepId: controlledId, defaultStepId, onStepChange, validateCurrent }: Options) => {
  const [localId, setLocalId] = useState<string | null>(defaultStepId ?? schema.settings.multiStep?.initialStepId ?? null);
  const [visited, setVisited] = useState<string[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [isNavigating, setIsNavigating] = useState(false);
  const navigating = useRef(false);
  const reportedFallback = useRef<string | null>(null);
  const steps = useMemo(() => getStepInfo(schema), [schema]);
  const eligibleIds = useMemo(() => getEligibleSteps(schema, runtime).map((step) => step.id), [schema, runtime]);
  const currentId = schema.settings.mode === "multiStep"
    ? resolveActiveStepId(eligibleIds, controlledId ?? localId, defaultStepId ?? schema.settings.multiStep?.initialStepId)
    : null;
  useEffect(() => {
    const requested = controlledId ?? localId;
    if (!requested || !currentId || requested === currentId) { reportedFallback.current = null; return; }
    const key = `${requested}:${currentId}`;
    if (reportedFallback.current === key) return;
    reportedFallback.current = key;
    queueMicrotask(() => {
      if (controlledId === undefined) setLocalId(currentId);
      onStepChange?.(currentId, requested);
    });
  }, [controlledId, localId, currentId, onStepChange]);
  const state: StepRuntimeState = useMemo(() => ({
    activeStepId: currentId, eligibleStepIds: eligibleIds,
    visitedStepIds: Array.from(new Set([...visited, ...(currentId ? [currentId] : [])])),
    completedStepIds: completed, isNavigating, navigationError: error,
  }), [currentId, eligibleIds, visited, completed, isNavigating, error]);

  const goToStep = useCallback(async (targetId: string): Promise<StepNavigationResult> => {
    if (navigating.current) return { status: "blocked", currentStepId: currentId ?? undefined, message: "Navigation is already in progress." };
    if (schema.settings.mode !== "multiStep") return { status: "blocked", message: "This form has no steps." };
    const mode = schema.settings.multiStep?.navigationMode ?? "linear";
    const decision = resolveStepTarget(state, targetId, mode);
    if (decision.status !== "success") {
      if (decision.message) setError(decision.message);
      return decision;
    }
    navigating.current = true;
    setIsNavigating(true);
    try {
      const previous = currentId;
      const currentIndex = eligibleIds.indexOf(previous ?? "");
      const targetIndex = eligibleIds.indexOf(targetId);
      const currentStep = schema.nodes.find((node) => node.id === previous);
      const mustValidate = targetIndex > currentIndex
        ? currentStep?.props.validateOnNext !== false && schema.settings.multiStep?.validateOnNext !== false
        : schema.settings.multiStep?.validateOnPrevious === true;
      if (mustValidate && previous && !validateCurrent(previous)) {
        setError("Complete the required fields before continuing.");
        return { status: "validation_failed", currentStepId: previous, message: "Complete the required fields before continuing." };
      }
      if (controlledId === undefined) setLocalId(targetId);
      setVisited((old) => Array.from(new Set([...old, ...(previous ? [previous] : []), targetId])));
      if (previous && targetIndex > currentIndex) setCompleted((old) => Array.from(new Set([...old, previous])));
      setError(undefined);
      onStepChange?.(targetId, previous);
      return { status: "success", previousStepId: previous ?? undefined, currentStepId: targetId };
    } finally {
      navigating.current = false;
      setIsNavigating(false);
    }
  }, [schema, state, currentId, eligibleIds, validateCurrent, controlledId, onStepChange]);

  const nextStep = useCallback(async (): Promise<StepNavigationResult> => {
    const index = eligibleIds.indexOf(currentId ?? "");
    if (index < 0 || index >= eligibleIds.length - 1) return { status: "boundary", currentStepId: currentId ?? undefined };
    return goToStep(eligibleIds[index + 1]);
  }, [eligibleIds, currentId, goToStep]);
  const previousStep = useCallback(async (): Promise<StepNavigationResult> => {
    const index = eligibleIds.indexOf(currentId ?? "");
    if (index <= 0) return { status: "boundary", currentStepId: currentId ?? undefined };
    return goToStep(eligibleIds[index - 1]);
  }, [eligibleIds, currentId, goToStep]);
  const resetSteps = useCallback(() => {
    setLocalId(defaultStepId ?? schema.settings.multiStep?.initialStepId ?? null);
    setVisited([]);
    setCompleted([]);
    setError(undefined);
  }, [defaultStepId, schema.settings.multiStep?.initialStepId]);
  const findStepForField = useCallback((fieldName: string) => getEligibleSteps(schema, runtime)
    .find((step) => getStepFields(step).includes(fieldName))?.id, [schema, runtime]);
  const revealError = useCallback((stepId: string) => {
    if (!eligibleIds.includes(stepId)) return;
    if (controlledId === undefined) setLocalId(stepId);
    onStepChange?.(stepId, currentId);
  }, [eligibleIds, controlledId, onStepChange, currentId]);
  return { steps, state, nextStep, previousStep, goToStep, resetSteps, findStepForField, revealError };
};
