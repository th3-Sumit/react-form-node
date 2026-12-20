import type {
  FormSchema,
  AnyFormNode,
} from "../../types";

import type {
  NodeDestination,
} from "./engine.types";
import type { ComponentRegistry } from "../registry/registry.types";

import { NodeEngineError } from "./engine.types";

import { findNode } from "./findNode";

import {
  insertAt,
  mapNodeTree,
  isContainerNode,
  assertValidSchema,
} from "./engine.utils";

export const addNode = (
  schema: FormSchema,
  node: AnyFormNode,
  destination: NodeDestination = {},
  registry?: ComponentRegistry,
): FormSchema => {
  const {
    parentId = null,
    index,
  } = destination;

  // Insert at root level
  if (parentId === null) {
    return assertValidSchema({
      ...schema,

      nodes: insertAt(
        schema.nodes,
        node,
        index
      ),
    });
  }

  const parent = findNode(schema, parentId);

  if (!parent) {
    throw new NodeEngineError(
      "PARENT_NOT_FOUND",
      `Parent "${parentId}" was not found`
    );
  }

  if (!isContainerNode(parent)) {
    throw new NodeEngineError(
      "INVALID_PARENT",
      "Only layout nodes can contain children"
    );
  }

  const rules = registry?.get(parent.type)?.nesting;
  if (rules?.allowedCategories && !rules.allowedCategories.includes(node.category) ||
    rules?.allowedTypes && !rules.allowedTypes.includes(node.type) ||
    rules?.maxChildren !== undefined && (parent.children?.length ?? 0) >= rules.maxChildren) {
    throw new NodeEngineError("INVALID_PARENT", `Component "${node.type}" is not allowed inside "${parent.type}"`);
  }

  const nodes = mapNodeTree(
    schema.nodes,
    parentId,
    (current) => ({
      ...current,

      children: insertAt(
        current.children ?? [],
        node,
        index
      ),
    })
  );

  return assertValidSchema({
    ...schema,
    nodes,
  });
};
