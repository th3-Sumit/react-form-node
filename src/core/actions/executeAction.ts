import type { FormSchema, NodeAction } from "../../types";
import { createFieldLookup, evaluateConditionGroup } from "../conditions";
import type { ConditionOperatorRegistry } from "../conditions";
import type { ActionRegistry, ActionResult, ActionRuntime } from "./action.types";

export interface ExecuteActionOptions {
  schema: FormSchema;
  registry: ActionRegistry;
  signal: AbortSignal;
  createRuntime: (action: NodeAction) => ActionRuntime;
  conditionOperators?: ConditionOperatorRegistry;
}

export const executeAction = async (action: NodeAction, options: ExecuteActionOptions): Promise<ActionResult> => {
  const output = (status: ActionResult["status"], message?: string): ActionResult => ({ actionId: action.id, status, message });
  if (options.signal.aborted) return output("cancelled");
  if (action.enabled === false) return output("skipped", "Action is disabled.");
  const definition = options.registry.get(action.type);
  if (!definition) return output("failed", `Action type "${action.type}" is not registered.`);
  if (definition.available === false) return output("unsupported", "This action requires an unavailable capability.");
  const runtime = options.createRuntime(action);
  if (action.when) {
    const checked = evaluateConditionGroup(action.when, runtime.getValues(), createFieldLookup(options.schema),
      "group", 0, { count: 0 }, new WeakSet<object>(), options.conditionOperators);
    if (checked.diagnostics.length) return output("failed", checked.diagnostics[0].message);
    if (!checked.matches) return output("skipped", "Condition did not match.");
  }
  const configError = definition.validatePayload?.(action, options.schema);
  if (configError) return output("failed", configError);
  try {
    if (action.validate && action.type !== "submit" && action.type !== "validate") {
      const checked = await runtime.validate(action.validationScope);
      if (!checked.valid) return output("validation_failed", checked.issues[0]?.message ?? "Validation failed.");
    }
    if (options.signal.aborted) return output("cancelled");
    const result = await definition.execute(runtime);
    if (options.signal.aborted) return output("cancelled");
    return result ? { ...result, actionId: action.id } : output("success");
  } catch (error) {
    if (options.signal.aborted) return output("cancelled");
    return output("failed", error instanceof Error ? error.message : "Action failed.");
  }
};
