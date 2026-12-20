import type {
  FormSchema,
  NodeId,
} from "../../types";

import type {
  NodeDestination,
} from "./engine.types";
import type { ComponentRegistry } from "../registry/registry.types";

import { NodeEngineError } from "./engine.types";

import { findNodeLocation } from "./findNode";
import { canDropNode } from "./canDropNode";
import { removeNode } from "./removeNode";
import { addNode } from "./addNode";

export const moveNode = (
  schema: FormSchema,
  nodeId: NodeId,
  destination: NodeDestination = {},
  registry?: ComponentRegistry,
): FormSchema => {
  const location = findNodeLocation(
    schema,
    nodeId
  );

  if (!location) {
    throw new NodeEngineError(
      "NODE_NOT_FOUND",
      `Node "${nodeId}" was not found`
    );
  }

  const validation = canDropNode(
    schema,
    nodeId,
    destination
  );

  if (!validation.allowed) {
    throw new NodeEngineError(
      "INVALID_MOVE",
      validation.reason ?? "Invalid node movement"
    );
  }

  const {
    parentId = null,
    index,
  } = destination;

  if (
    location.parentId === parentId &&
    location.index === index
  ) {
    return schema;
  }

  const schemaWithoutNode = removeNode(
    schema,
    nodeId
  );

  return addNode(
    schemaWithoutNode,
    location.node,
    {
      parentId,
      index,
    },
    registry,
  );
};
