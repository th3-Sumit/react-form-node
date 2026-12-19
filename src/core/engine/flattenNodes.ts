import type {
  AnyFormNode,
  FormSchema,
  NodeId,
} from "../../types";

import type {
  FlattenedNode,
} from "./engine.types";

export const flattenNodes = (
  schema: FormSchema
): FlattenedNode[] => {
  const result: FlattenedNode[] = [];

  const walk = (
    nodes: AnyFormNode[],
    parent: AnyFormNode | null,
    path: NodeId[]
  ) => {
    nodes.forEach((node, index) => {
      const currentPath = [...path, node.id];

      result.push({
        node,
        parent,
        parentId: parent?.id ?? null,
        index,
        depth: path.length,
        path: currentPath,
        hasChildren: Boolean(
          node.children?.length
        ),
      });

      if (node.children?.length) {
        walk(
          node.children,
          node,
          currentPath
        );
      }
    });
  };

  walk(schema.nodes, null, []);

  return result;
};