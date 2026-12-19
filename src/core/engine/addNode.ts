import type {
  FormSchema,
  AnyFormNode,
} from "../../types";

import type {
  NodeDestination,
} from "./engine.types";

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
  destination: NodeDestination = {}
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