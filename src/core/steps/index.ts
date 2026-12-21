import type { AnyFormNode, FormSchema, LayoutNode, StepInfo, StepNavigationResult, StepRuntimeState } from "../../types";
import type { ResolvedFormState } from "../runtime";
import { generateId } from "../../generateId";

export const isStep = (node: AnyFormNode): node is LayoutNode => node.category === "layout" && node.type === "step";

export const createStep = (title = "New step", children: AnyFormNode[] = []): LayoutNode => ({
  id: generateId("step"), type: "step", category: "layout", name: title,
  props: { title, description: "", kind: "standard", showTitle: true, validateOnNext: true }, children,
});

export const getSteps = (schema: FormSchema): LayoutNode[] => schema.nodes.filter(isStep);

export const getStepInfo = (schema: FormSchema): StepInfo[] => getSteps(schema).map((step, index) => ({
  id: step.id, index, title: String(step.props.title ?? step.name ?? `Step ${index + 1}`),
  description: String(step.props.description ?? ""),
  kind: step.props.kind === "review" ? "review" : "standard",
}));

export const getStepFields = (step: LayoutNode): string[] => {
  const names: string[] = [];
  const walk = (nodes: AnyFormNode[]) => {
    for (const node of nodes) {
      if (node.type === "repeater" && node.category === "layout") {
        names.push(String(node.props.fieldName ?? "items"));
        continue;
      }
      if (node.category === "field") names.push(node.fieldName);
      if (node.children) walk(node.children);
    }
  };
  walk(step.children);
  return names;
};

export const getEligibleSteps = (schema: FormSchema, runtime: ResolvedFormState): LayoutNode[] =>
  getSteps(schema).filter((step) => !runtime.nodes.get(step.id)?.hidden);

export const convertFormMode = (schema: FormSchema, mode: "single" | "multiStep"): FormSchema => {
  if (schema.settings.mode === mode) return schema;
  if (mode === "multiStep") {
    return { ...schema, settings: { ...schema.settings, mode }, nodes: [createStep("Step 1", schema.nodes)] };
  }
  return { ...schema, settings: { ...schema.settings, mode },
    nodes: schema.nodes.flatMap((node) => isStep(node) ? node.children : [node]) };
};

export const resolveActiveStepId = (eligibleIds: string[], requested: string | null, initialId?: string): string | null => {
  if (requested && eligibleIds.includes(requested)) return requested;
  if (initialId && eligibleIds.includes(initialId)) return initialId;
  return eligibleIds[0] ?? null;
};

export const resolveStepTarget = (state: StepRuntimeState, targetId: string, mode: "linear" | "visited" | "free"):
  StepNavigationResult => {
  const currentStepId = state.activeStepId ?? undefined;
  const currentIndex = state.eligibleStepIds.indexOf(state.activeStepId ?? "");
  const targetIndex = state.eligibleStepIds.indexOf(targetId);
  if (targetIndex < 0) return { status: "not_found", currentStepId };
  if (targetId === state.activeStepId) return { status: "boundary", currentStepId };
  if (mode === "free" || targetIndex < currentIndex || state.visitedStepIds.includes(targetId))
    return { status: "success", previousStepId: currentStepId, currentStepId: targetId };
  if (targetIndex === currentIndex + 1) return { status: "success", previousStepId: currentStepId, currentStepId: targetId };
  return { status: "blocked", currentStepId, message: "Reach this step using Next first." };
};
