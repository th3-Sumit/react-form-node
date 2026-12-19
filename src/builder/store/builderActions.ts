import type {
  FormSchema,
  NodeId,
  DeviceType,
} from "../../types";

import type {
  BuilderMode,
} from "../builder.types";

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