import type {
  BuilderState,
} from "../builder.types";

import type {
  BuilderAction,
} from "./builderActions";

import {
  createInitialBuilderState,
} from "./initialState";

import {
  findNode,
} from "../../core/engine";

import type {
  FormSchema,
  NodeId,
} from "../../types";

const resolveSelection = (
  schema: FormSchema,
  selectedNodeId: NodeId | null
): NodeId | null => {
  if (!selectedNodeId) {
    return null;
  }

  return findNode(schema, selectedNodeId)
    ? selectedNodeId
    : null;
};

export const builderReducer = (
  state: BuilderState,
  action: BuilderAction
): BuilderState => {
  switch (action.type) {
    case "SET_SCHEMA": {
      const {
        schema,
        historyLimit,
      } = action.payload;

      if (schema === state.schema) {
        return state;
      }

      const limit = Number.isFinite(historyLimit)
        ? Math.max(0, Math.floor(historyLimit))
        : 50;

      const past =
        limit === 0
          ? []
          : [
              ...state.history.past,
              state.schema,
            ].slice(-limit);

      return {
        ...state,

        schema,

        selectedNodeId: resolveSelection(
          schema,
          state.selectedNodeId
        ),

        history: {
          past,
          future: [],
        },
      };
    }

    case "SELECT_NODE": {
      return {
        ...state,

        selectedNodeId: resolveSelection(
          state.schema,
          action.payload
        ),
      };
    }

    case "SET_DEVICE": {
      return {
        ...state,

        device: action.payload,
      };
    }

    case "SET_MODE": {
      return {
        ...state,

        mode: action.payload,
      };
    }

    case "UNDO": {
      const { past, future } = state.history;

      const previousSchema =
        past[past.length - 1];

      if (!previousSchema) {
        return state;
      }

      return {
        ...state,

        schema: previousSchema,

        selectedNodeId: resolveSelection(
          previousSchema,
          state.selectedNodeId
        ),

        history: {
          past: past.slice(0, -1),

          future: [
            state.schema,
            ...future,
          ],
        },
      };
    }

    case "REDO": {
      const { past, future } = state.history;

      const nextSchema = future[0];

      if (!nextSchema) {
        return state;
      }

      return {
        ...state,

        schema: nextSchema,

        selectedNodeId: resolveSelection(
          nextSchema,
          state.selectedNodeId
        ),

        history: {
          past: [
            ...past,
            state.schema,
          ],

          future: future.slice(1),
        },
      };
    }

    case "RESET": {
      return createInitialBuilderState(
        action.payload
      );
    }

    default:
      return state;
  }
};