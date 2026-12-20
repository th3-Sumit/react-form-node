import type { NodeId } from "../../types";

export interface PaletteDragItem {
  kind: "palette";
  componentType: string;
}

export interface CanvasDragItem {
  kind: "node";
  nodeId: NodeId;
}

export type DragItem = PaletteDragItem | CanvasDragItem;

export interface DropTarget {
  kind: "insertion";
  parentId: NodeId | null;
  index: number;
}

export interface DragDropEvent {
  item: DragItem;
  target: DropTarget;
}

export interface DragDropCallbacks {
  onDragStart?: (item: DragItem) => void;
  onDragEnd?: (event: DragDropEvent) => void;
  onDragCancel?: () => void;
}
