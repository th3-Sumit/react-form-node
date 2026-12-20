import type { AnyFormNode } from "../../types";
import type { ConditionDiagnostic } from "../conditions";

export interface ResolvedNodeState {
  node: AnyFormNode;
  nodeId: string;
  hidden: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  shouldValidate: boolean;
  shouldSubmit: boolean;
  diagnostics: ConditionDiagnostic[];
}

export interface ResolvedFormState {
  nodes: ReadonlyMap<string, ResolvedNodeState>;
  fields: ResolvedNodeState[];
  diagnostics: ConditionDiagnostic[];
}
