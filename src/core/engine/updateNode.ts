import type {
  FormSchema,
  NodeId,
  AnyFormNode,
} from "../../types";

import type {
  NodeUpdate,
} from "./engine.types";

import { NodeEngineError } from "./engine.types";
import { findNode } from "./findNode";

import {
  mapNodeTree,
  assertValidSchema,
} from "./engine.utils";

export const updateNode = (
  schema: FormSchema,
  nodeId: NodeId,
  updates: NodeUpdate
): FormSchema => {
  const node = findNode(schema, nodeId);

  if (!node) {
    throw new NodeEngineError(
      "NODE_NOT_FOUND",
      `Node "${nodeId}" was not found`
    );
  }

  const protectedKeys = [
    "id",
    "type",
    "category",
    "children",
  ];

  for (const key of protectedKeys) {
    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        key
      )
    ) {
      throw new NodeEngineError(
        "INVALID_UPDATE",
        `Property "${key}" cannot be updated`
      );
    }
  }

  const fieldKeys = [
    "fieldName",
    "defaultValue",
    "validation",
  ];

  if (
    node.category !== "field" &&
    fieldKeys.some((key) =>
      Object.prototype.hasOwnProperty.call(
        updates,
        key
      )
    )
  ) {
    throw new NodeEngineError(
      "INVALID_UPDATE",
      "Field properties require a field node"
    );
  }

  const nodes = mapNodeTree(
    schema.nodes,
    nodeId,
    (current): AnyFormNode => {
      return {
        ...current,
        ...updates,

        props: {
          ...current.props,
          ...updates.props,
        },
      };
    }
  );

  return assertValidSchema({
    ...schema,
    nodes,
  });
};