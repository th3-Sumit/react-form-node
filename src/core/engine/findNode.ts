import type {
  AnyFormNode,
  FormSchema,
  NodeId,
} from "../../types";

import type { NodeLocation } from "./engine.types";

export const findNodeLocation = (
  schema: FormSchema,
  nodeId: NodeId
): NodeLocation | null => {
  const search = (
    nodes: AnyFormNode[],
    parent: AnyFormNode | null,
    path: NodeId[]
  ): NodeLocation | null => {
    for (let index = 0; index < nodes.length; index++) {
      const node = nodes[index];

      const currentPath = [...path, node.id];

      if (node.id === nodeId) {
        return {
          node,
          parent,
          parentId: parent?.id ?? null,
          index,
          depth: path.length,
          path: currentPath,
        };
      }

      if (node.children?.length) {
        const result = search(
          node.children,
          node,
          currentPath
        );

        if (result) {
          return result;
        }
      }
    }

    return null;
  };

  return search(schema.nodes, null, []);
};

export const findNode = (
  schema: FormSchema,
  nodeId: NodeId
): AnyFormNode | null => {
  return findNodeLocation(schema, nodeId)?.node ?? null;
};