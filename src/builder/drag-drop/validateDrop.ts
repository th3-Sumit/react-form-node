import type {
  FormSchema,
  AnyFormNode,
} from "../../types";

import type {
  ComponentRegistry,
} from "../../core/registry";

import {
  findNode,
  findNodeLocation,
  canDropNode,
} from "../../core/engine";

import type {
  DropValidationResult,
} from "../../core/engine";

import type {
  DragItem,
  DropTarget,
} from "../../adapters/drag-drop";

import {
  resolveDropDestination,
} from "./resolveDropDestination";

const rejected = (
  reason: string
): DropValidationResult => ({
  allowed: false,
  reason,
});

const containsLockedNode = (
  node: AnyFormNode
): boolean => {
  return (
    Boolean(node.locked) ||
    Boolean(
      node.children?.some(containsLockedNode)
    )
  );
};

const hasLockedAncestor = (
  schema: FormSchema,
  nodeId: string
): boolean => {
  const location = findNodeLocation(
    schema,
    nodeId
  );

  return Boolean(
    location?.path.some(
      (id) => findNode(schema, id)?.locked
    )
  );
};

export const validateDrop = (
  schema: FormSchema,
  registry: ComponentRegistry,
  item: DragItem,
  target: DropTarget
): DropValidationResult => {
  const source =
    item.kind === "node"
      ? findNode(schema, item.nodeId)
      : null;

  if (item.kind === "node" && !source) {
    return rejected("Component not found.");
  }

  if (
    source &&
    (
      containsLockedNode(source) ||
      hasLockedAncestor(schema, source.id)
    )
  ) {
    return rejected("Component is locked.");
  }

  const componentType =
    item.kind === "palette"
      ? item.componentType
      : source?.type;

  if (!componentType) {
    return rejected("Invalid component.");
  }

  const definition = registry.get(componentType);

  if (!definition) {
    return rejected(
      "Component is not registered."
    );
  }
  if (schema.settings.mode === "multiStep") {
    if (target.parentId === null && componentType !== "step") return rejected("Add form content inside a step.");
    if (target.parentId !== null && componentType === "step") return rejected("Steps must be at the form root.");
  } else if (componentType === "step") return rejected("Enable multiple steps before adding a step.");

  const parent = target.parentId
    ? findNode(schema, target.parentId)
    : null;

  if (target.parentId && !parent) {
    return rejected(
      "Destination layout not found."
    );
  }

  if (parent && parent.category !== "layout") {
    return rejected(
      "Only layouts can contain components."
    );
  }

  if (
    parent &&
    hasLockedAncestor(schema, parent.id)
  ) {
    return rejected(
      "Destination layout is locked."
    );
  }

  const children = parent
    ? parent.children ?? []
    : schema.nodes;

  if (
    !Number.isInteger(target.index) ||
    target.index < 0 ||
    target.index > children.length
  ) {
    return rejected("Invalid insertion index.");
  }

  if (parent) {
    const parentDefinition = registry.get(
      parent.type
    );

    const nesting = parentDefinition?.nesting;

    if (
      nesting?.allowedCategories &&
      !nesting.allowedCategories.includes(
        definition.category
      )
    ) {
      return rejected(
        "This component category is not allowed."
      );
    }

    if (
      nesting?.allowedTypes &&
      !nesting.allowedTypes.includes(
        componentType
      )
    ) {
      return rejected(
        "This component type is not allowed."
      );
    }

    const alreadyInsideParent =
      source &&
      children.some(
        (child) => child.id === source.id
      );

    if (
      nesting?.maxChildren !== undefined &&
      !alreadyInsideParent &&
      children.length >= nesting.maxChildren
    ) {
      return rejected(
        "Maximum number of children reached."
      );
    }
  }

  if (item.kind === "node") {
    const destination =
      resolveDropDestination(
        schema,
        item,
        target
      );

    return canDropNode(
      schema,
      item.nodeId,
      destination
    );
  }

  return {
    allowed: true,
  };
};
