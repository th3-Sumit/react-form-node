import type {
  FormSchema,
  NodeId,
  DeviceType,
} from "../../types";

import type {
  BuilderMode,
  ResponsiveEditScope,
} from "../builder.types";
import type { ResponsiveOverride, ResponsiveFormOverride } from "../../types";
import type { ResponsiveNodeTarget, ResponsiveFormTarget } from "../../core/responsive";

export type BuilderAction =
  | {
      type: "SET_SCHEMA";

      payload: {
        schema: FormSchema;
        historyLimit: number;
      };
    }

  | {
      type: "SELECT_NODE";
      payload: NodeId | null;
    }

  | {
      type: "SET_DEVICE";
      payload: DeviceType;
    }

  | {
      type: "SET_DEVICE_AUTOMATIC";
      payload: DeviceType;
    }

  | { type: "SET_RESPONSIVE_SCOPE"; payload: ResponsiveEditScope }
  | { type: "UPDATE_RESPONSIVE_NODE"; payload: { nodeId: NodeId; device: DeviceType; patch: ResponsiveOverride; historyLimit: number } }
  | { type: "REMOVE_RESPONSIVE_NODE"; payload: { nodeId: NodeId; device: DeviceType; target: ResponsiveNodeTarget; historyLimit: number } }
  | { type: "UPDATE_RESPONSIVE_FORM"; payload: { device: DeviceType; patch: ResponsiveFormOverride; historyLimit: number } }
  | { type: "REMOVE_RESPONSIVE_FORM"; payload: { device: DeviceType; target: ResponsiveFormTarget; historyLimit: number } }
  | { type: "UPDATE_BREAKPOINTS"; payload: { breakpoints: Partial<{ tablet: number; desktop: number }>; historyLimit: number } }

  | {
      type: "SET_MODE";
      payload: BuilderMode;
    }

  | {
      type: "UNDO";
    }

  | {
      type: "REDO";
    }

  | {
      type: "RESET";
      payload?: FormSchema;
    };
