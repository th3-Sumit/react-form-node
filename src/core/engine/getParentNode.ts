import type {
  FormSchema,
  NodeId,
  AnyFormNode,
} from "../../types";

import { findNodeLocation } from "./findNode";

export const getParentNode = (
  schema: FormSchema,
  nodeId: NodeId
): AnyFormNode | null => {
  return (
    findNodeLocation(schema, nodeId)?.parent ??
    null
  );
};