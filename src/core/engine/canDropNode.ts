import type {
  FormSchema,
  NodeId,
} from "../../types";

import type {
  DropValidationResult,
  NodeDestination,
} from "./engine.types";

import {
  findNode,
  findNodeLocation,
} from "./findNode";

import {
  containsNode,
  isContainerNode,
} from "./engine.utils";

export const canDropNode = (
  schema: FormSchema,
  nodeId: NodeId,
  destination: NodeDestination = {}
): DropValidationResult => {
  const {
    parentId = null,
    index,
  } = destination;

  const location = findNodeLocation(
    schema,
    nodeId
  );

  if (!location) {
    return {
      allowed: false,
      reason: "Node was not found",
    };
  }

  if (parentId === nodeId) {
    return {
      allowed: false,
      reason: "A node cannot contain itself",
    };
  }

  const parent = parentId
    ? findNode(schema, parentId)
    : null;

  if (parentId !== null && !parent) {
    return {
      allowed: false,
      reason: "Destination parent was not found",
    };
  }

  if (parent && !isContainerNode(parent)) {
    return {
      allowed: false,
      reason: "Destination must be a layout node",
    };
  }

  if (
    parentId !== null &&
    containsNode(
      location.node.children ?? [],
      parentId
    )
  ) {
    return {
      allowed: false,
      reason:
        "A node cannot move inside its own descendant",
    };
  }

  const destinationNodes = parent
    ? parent.children ?? []
    : schema.nodes;

  const sameParent =
    location.parentId === parentId;

  const maxIndex =
    destinationNodes.length -
    (sameParent ? 1 : 0);

  if (
    index !== undefined &&
    (
      !Number.isInteger(index) ||
      index < 0 ||
      index > maxIndex
    )
  ) {
    return {
      allowed: false,
      reason: "Invalid destination index",
    };
  }

  return {
    allowed: true,
  };
};