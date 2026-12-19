import type {
  FormSchema,
  NodeId,
} from "../../types";

import { findNodeLocation } from "./findNode";

export const getNodePath = (
  schema: FormSchema,
  nodeId: NodeId
): NodeId[] | null => {
  return (
    findNodeLocation(schema, nodeId)?.path ??
    null
  );
};