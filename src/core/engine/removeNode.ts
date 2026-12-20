import type {
  FormSchema,
  AnyFormNode,
  NodeId,
} from "../../types";

import { findNode } from "./findNode";
import { NodeEngineError } from "./engine.types";
import { assertNoDeletedFieldReferences } from "./fieldReferences";

export const removeNode = (
  schema: FormSchema,
  nodeId: NodeId
): FormSchema => {
  if (!findNode(schema, nodeId)) {
    throw new NodeEngineError(
      "NODE_NOT_FOUND",
      `Node "${nodeId}" was not found`
    );
  }
  assertNoDeletedFieldReferences(schema, nodeId);

  const remove = (
    nodes: AnyFormNode[]
  ): AnyFormNode[] => {
    let changed = false;

    const result: AnyFormNode[] = [];

    for (const node of nodes) {
      if (node.id === nodeId) {
        changed = true;
        continue;
      }

      if (node.children?.length) {
        const children = remove(
          node.children
        );

        if (children !== node.children) {
          changed = true;

          result.push({
            ...node,
            children,
          });

          continue;
        }
      }

      result.push(node);
    }

    return changed ? result : nodes;
  };

  return {
    ...schema,
    nodes: remove(schema.nodes),
  };
};
