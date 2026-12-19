import type {
  AnyFormNode,
  FormSchema,
  NodeId,
} from "../../types";

import { validateSchema } from "../schema/validateSchema";
import { NodeEngineError } from "./engine.types";

export const isContainerNode = (
  node: AnyFormNode
): boolean => {
  return node.category === "layout";
};

export const containsNode = (
  nodes: AnyFormNode[],
  nodeId: NodeId
): boolean => {
  return nodes.some((node) => {
    if (node.id === nodeId) {
      return true;
    }

    return containsNode(
      node.children ?? [],
      nodeId
    );
  });
};

export const insertAt = <T>(
  items: T[],
  item: T,
  index: number = items.length
): T[] => {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index > items.length
  ) {
    throw new NodeEngineError(
      "INVALID_INDEX",
      `Invalid insertion index: ${index}`
    );
  }

  return [
    ...items.slice(0, index),
    item,
    ...items.slice(index),
  ];
};

export const mapNodeTree = (
  nodes: AnyFormNode[],
  nodeId: NodeId,
  updater: (node: AnyFormNode) => AnyFormNode
): AnyFormNode[] => {
  let changed = false;

  const result = nodes.map((node) => {
    if (node.id === nodeId) {
      const updated = updater(node);

      if (updated !== node) {
        changed = true;
      }

      return updated;
    }

    if (!node.children?.length) {
      return node;
    }

    const children = mapNodeTree(
      node.children,
      nodeId,
      updater
    );

    if (children === node.children) {
      return node;
    }

    changed = true;

    return {
      ...node,
      children,
    };
  });

  return changed ? result : nodes;
};

export const assertValidSchema = (
  schema: FormSchema
): FormSchema => {
  const result = validateSchema(schema);

  if (!result.valid) {
    throw new NodeEngineError(
      "INVALID_SCHEMA",
      result.errors
        .map(
          ({ path, message }) =>
            `${path}: ${message}`
        )
        .join("; ")
    );
  }

  return schema;
};