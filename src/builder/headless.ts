import { useMemo } from "react";
import { useBuilder } from "./hooks/useBuilder";

export const useBuilderState = () => {
  const { state } = useBuilder();
  const schema = useMemo(() => structuredClone(state.schema), [state.schema]);
  return { schema, selectedNodeId: state.selectedNodeId, device: state.device,
    mode: state.mode, responsiveScope: state.responsiveScope };
};

export const useBuilderActions = () => {
  const { addComponent, updateComponent, removeComponent, moveComponent, duplicateComponent,
    updateForm, importSchema, save, reset } = useBuilder();
  return { addComponent, updateComponent, removeComponent, moveComponent, duplicateComponent,
    updateForm, importSchema, save, reset };
};

export const useBuilderSelection = () => {
  const { state, selectedNode, selectNode } = useBuilder();
  const node = useMemo(() => selectedNode ? structuredClone(selectedNode) : null, [selectedNode]);
  return { selectedNodeId: state.selectedNodeId, selectedNode: node, selectNode };
};

export const useBuilderHistory = () => {
  const { canUndo, canRedo, undo, redo } = useBuilder();
  return { canUndo, canRedo, undo, redo };
};

export const useBuilderRegistry = () => useBuilder().registry;
