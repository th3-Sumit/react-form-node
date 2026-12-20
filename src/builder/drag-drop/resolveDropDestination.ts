import type { FormSchema } from "../../types";

import type {
  DragItem,
  DropTarget,
} from "../../adapters/drag-drop";

import {
  findNodeLocation,
} from "../../core/engine";

import type {
  NodeDestination,
} from "../../core/engine";

export const resolveDropDestination = (
  schema: FormSchema,
  item: DragItem,
  target: DropTarget
): NodeDestination => {
  let index = target.index;

  if (item.kind === "node") {
    const location = findNodeLocation(
      schema,
      item.nodeId
    );

    if (
      location &&
      location.parentId === target.parentId &&
      location.index < index
    ) {
      index -= 1;
    }
  }

  return {
    parentId: target.parentId,
    index,
  };
};