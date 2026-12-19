"use client";

import { useReducer, useState, useMemo, useEffect, useRef } from "react";

import type { ReactNode } from "react";

import type { FormBuilderProps, BuilderMode } from "../builder.types";

import type { FormSchema, NodeId, DeviceType } from "../../types";

import type { NodeDestination, NodeUpdate } from "../../core/engine";

import {
  addNode,
  removeNode,
  updateNode,
  moveNode,
  duplicateNode,
  findNode,
} from "../../core/engine";

import {
  createDefaultRegistry,
  createNodeFromRegistry,
} from "../../core/registry";

import { BuilderContext } from "./BuilderContext";

import { builderReducer } from "../store/builderReducer";

import { createInitialBuilderState } from "../store/initialState";

interface BuilderProviderProps extends FormBuilderProps {
  children: ReactNode;
}

export const BuilderProvider = ({
  initialSchema,
  registry: customRegistry,
  historyLimit = 50,
  onChange,
  onSave,
  onError,
  children,
}: BuilderProviderProps) => {
  const [state, dispatch] = useReducer(
    builderReducer,
    initialSchema,
    createInitialBuilderState,
  );

  const [defaultRegistry] = useState(createDefaultRegistry);

  const registry = customRegistry ?? defaultRegistry;

  const [isSaving, setIsSaving] = useState(false);

  const savingRef = useRef(false);

  const previousSchemaRef = useRef(state.schema);

  const selectedNode = useMemo(() => {
    if (!state.selectedNodeId) {
      return null;
    }

    return findNode(state.schema, state.selectedNodeId);
  }, [state.schema, state.selectedNodeId]);

  useEffect(() => {
    if (previousSchemaRef.current === state.schema) {
      return;
    }

    previousSchemaRef.current = state.schema;

    onChange?.(state.schema);
  }, [state.schema, onChange]);

  const reportError = (error: unknown) => {
    if (onError) {
      onError(error);
    } else {
      console.error("[react-form-node]", error);
    }
  };

  const commitSchema = (schema: FormSchema) => {
    dispatch({
      type: "SET_SCHEMA",

      payload: {
        schema,
        historyLimit,
      },
    });
  };

  const addComponent = (type: string, destination: NodeDestination = {}) => {
    try {
      const node = createNodeFromRegistry(registry, type);

      const schema = addNode(state.schema, node, destination);

      commitSchema(schema);

      dispatch({
        type: "SELECT_NODE",
        payload: node.id,
      });
    } catch (error) {
      reportError(error);
    }
  };

  const updateComponent = (nodeId: NodeId, updates: NodeUpdate) => {
    try {
      const schema = updateNode(state.schema, nodeId, updates);

      commitSchema(schema);
    } catch (error) {
      reportError(error);
    }
  };

  const removeComponent = (nodeId: NodeId) => {
    try {
      const schema = removeNode(state.schema, nodeId);

      commitSchema(schema);
    } catch (error) {
      reportError(error);
    }
  };

  const moveComponent = (nodeId: NodeId, destination: NodeDestination) => {
    try {
      const schema = moveNode(state.schema, nodeId, destination);

      commitSchema(schema);
    } catch (error) {
      reportError(error);
    }
  };

  const duplicateComponent = (nodeId: NodeId) => {
    try {
      const result = duplicateNode(state.schema, nodeId);

      commitSchema(result.schema);

      dispatch({
        type: "SELECT_NODE",
        payload: result.node.id,
      });
    } catch (error) {
      reportError(error);
    }
  };

  const selectNode = (nodeId: NodeId | null) => {
    dispatch({
      type: "SELECT_NODE",
      payload: nodeId,
    });
  };

  const setDevice = (device: DeviceType) => {
    dispatch({
      type: "SET_DEVICE",
      payload: device,
    });
  };

  const setMode = (mode: BuilderMode) => {
    dispatch({
      type: "SET_MODE",
      payload: mode,
    });
  };

  const undo = () => {
    dispatch({
      type: "UNDO",
    });
  };

  const redo = () => {
    dispatch({
      type: "REDO",
    });
  };

  const reset = (schema?: FormSchema) => {
    dispatch({
      type: "RESET",
      payload: schema,
    });
  };

  const save = async () => {
    if (savingRef.current || !onSave) {
      return;
    }

    savingRef.current = true;

    setIsSaving(true);

    try {
      await onSave(structuredClone(state.schema));
    } catch (error) {
      reportError(error);
    } finally {
      savingRef.current = false;

      setIsSaving(false);
    }
  };

  return (
    <BuilderContext.Provider
      value={{
        state,
        registry,
        selectedNode,

        canUndo: state.history.past.length > 0,

        canRedo: state.history.future.length > 0,

        isSaving,

        addComponent,
        updateComponent,
        removeComponent,
        moveComponent,
        duplicateComponent,

        selectNode,
        setDevice,
        setMode,

        undo,
        redo,
        reset,
        save,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
};
