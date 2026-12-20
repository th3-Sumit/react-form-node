import type { NodeAction } from "../../types";
import type { ActionResult, ActionSequenceResult } from "./action.types";
import { executeAction, type ExecuteActionOptions } from "./executeAction";

export interface ExecuteActionSequenceOptions extends ExecuteActionOptions {
  executionId: string;
  nodeId?: string;
  event: ActionSequenceResult["event"];
  onActionResult?: (result: ActionResult) => void;
}

export const executeActionSequence = async (actions: readonly NodeAction[], options: ExecuteActionSequenceOptions): Promise<ActionSequenceResult> => {
  const results: ActionResult[] = [];
  let status: ActionSequenceResult["status"] = "success";
  let failedActionId: string | undefined;
  for (const action of actions) {
    const result = await executeAction(action, options);
    results.push(result);
    options.onActionResult?.(result);
    if (result.status === "cancelled") { status = "cancelled"; failedActionId = action.id; break; }
    if (["failed", "validation_failed", "unsupported"].includes(result.status)) {
      status = result.status;
      failedActionId = action.id;
      if (!action.continueOnError || result.status === "validation_failed") break;
    }
  }
  if (!results.length || results.every((item) => item.status === "skipped")) status = "skipped";
  return { executionId: options.executionId, nodeId: options.nodeId, event: options.event, status, results, failedActionId };
};
