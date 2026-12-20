import { createContext, useContext } from "react";
import type { DragItem } from "../../adapters/drag-drop";

interface BuilderDragContextValue {
  activeItem: DragItem | null;
  isDragging: boolean;
}

export const BuilderDragContext = createContext<BuilderDragContextValue>({
  activeItem: null,
  isDragging: false,
});

export const useBuilderDrag = () => useContext(BuilderDragContext);
