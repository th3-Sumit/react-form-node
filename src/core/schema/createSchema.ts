import { SCHEMA_VERSION, DEFAULT_BREAKPOINTS } from "@/types/schema.constants";
import type {
  FormSchema,
  FormSettings,
  Breakpoints,
} from "../../types";
import { generateId } from "@/generateId";

export interface CreateSchemaOptions {
  id?: string;

  name?: string;

  description?: string;

  settings?: Partial<
    Omit<FormSettings, "breakpoints">
  > & {
    breakpoints?: Partial<Breakpoints>;
  };
}

export const createSchema = (
  options: CreateSchemaOptions = {}
): FormSchema => {
  return {
    id: options.id ?? generateId("form"),

    name: options.name ?? "Untitled Form",

    description: options.description ?? "",

    schemaVersion: SCHEMA_VERSION,

    settings: {
      mode: "single",

      validationMode: "onSubmit",

      submitOnEnter: true,

      validateHiddenFields: false,

      includeHiddenFields: false,

      ...options.settings,

      breakpoints: {
        ...DEFAULT_BREAKPOINTS,
        ...options.settings?.breakpoints,
      },
    },

    nodes: [],
  };
};