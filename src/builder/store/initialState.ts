import type { FormSchema } from "../../types";

import type {
  BuilderState,
} from "../builder.types";

import {
  createSchema,
} from "../../core/schema";

export const createInitialBuilderState = (
  initialSchema?: FormSchema
): BuilderState => {
  return {
    schema: initialSchema
      ? structuredClone(initialSchema)
      : createSchema(),

    selectedNodeId: null,

    device: "desktop",
    deviceSelection: "auto",
    responsiveScope: "base",

    mode: "design",

    history: {
      past: [],
      future: [],
    },
  };
};
