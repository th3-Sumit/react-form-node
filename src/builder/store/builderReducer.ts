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
  findNodeLocation,
  updateNode,
} from "../../core/engine";
import {
  updateResponsiveOverride, removeResponsiveOverride,
  updateResponsiveFormOverride, removeResponsiveFormOverride, updateBreakpoints,
} from "../../core/responsive";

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

const resolveActiveStep = (schema: FormSchema, selectedNodeId: NodeId | null, previousStepId: NodeId | null): NodeId | null => {
  const steps = schema.nodes.filter((node) => node.type === "step");
  const path = selectedNodeId ? findNodeLocation(schema, selectedNodeId)?.path : undefined;
  return steps.find((step) => path?.includes(step.id))?.id ??
    steps.find((step) => step.id === previousStepId)?.id ?? steps[0]?.id ?? null;
};

export const builderReducer = (
  state: BuilderState,
  action: BuilderAction
): BuilderState => {
  switch (action.type) {
    case "SET_RESPONSIVE_SCOPE":
      return { ...state, responsiveScope: action.payload };

    case "UPDATE_RESPONSIVE_NODE": {
      const { nodeId, device, patch, historyLimit } = action.payload;
      const node = findNode(state.schema, nodeId);
      if (!node) return state;
      const next = updateResponsiveOverride(node, device, patch);
      if (next === node) return state;
      const schema = updateNode(state.schema, nodeId, { responsive: next.responsive });
      return builderReducer(state, { type: "SET_SCHEMA", payload: { schema, historyLimit } });
    }
    case "REMOVE_RESPONSIVE_NODE": {
      const { nodeId, device, target, historyLimit } = action.payload;
      const node = findNode(state.schema, nodeId);
      if (!node) return state;
      const next = removeResponsiveOverride(node, device, target);
      if (next === node) return state;
      const schema = updateNode(state.schema, nodeId, { responsive: next.responsive });
      return builderReducer(state, { type: "SET_SCHEMA", payload: { schema, historyLimit } });
    }
    case "UPDATE_RESPONSIVE_FORM": {
      const { device, patch, historyLimit } = action.payload;
      const schema = updateResponsiveFormOverride(state.schema, device, patch);
      return builderReducer(state, { type: "SET_SCHEMA", payload: { schema, historyLimit } });
    }
    case "REMOVE_RESPONSIVE_FORM": {
      const { device, target, historyLimit } = action.payload;
      const schema = removeResponsiveFormOverride(state.schema, device, target);
      if (schema === state.schema) return state;
      return builderReducer(state, { type: "SET_SCHEMA", payload: { schema, historyLimit } });
    }
    case "UPDATE_BREAKPOINTS": {
      const { breakpoints, historyLimit } = action.payload;
      const schema = updateBreakpoints(state.schema, breakpoints);
      return builderReducer(state, { type: "SET_SCHEMA", payload: { schema, historyLimit } });
    }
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
        activeStepId: resolveActiveStep(schema, resolveSelection(schema, state.selectedNodeId), state.activeStepId),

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
        activeStepId: resolveActiveStep(state.schema, action.payload, state.activeStepId),
      };
    }

    case "SET_DEVICE": {
      return {
        ...state,

        device: action.payload,
        deviceSelection: "manual",
      };
    }

    case "SET_DEVICE_AUTOMATIC": {
      if (state.deviceSelection === "manual" || state.device === action.payload) return state;
      return { ...state, device: action.payload };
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
        activeStepId: resolveActiveStep(previousSchema, resolveSelection(previousSchema, state.selectedNodeId), state.activeStepId),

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
        activeStepId: resolveActiveStep(nextSchema, resolveSelection(nextSchema, state.selectedNodeId), state.activeStepId),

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
