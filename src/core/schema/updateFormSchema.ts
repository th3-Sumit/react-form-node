import type {
  FormSchema,
  FormSettings,
  FormEvents,
} from "../../types";

export interface FormSchemaUpdate {
  name?: string;
  description?: string;
  events?: FormEvents;

  settings?: Partial<
    Omit<FormSettings, "theme" | "styles" | "breakpoints">
  > & {
    theme?: FormSettings["theme"];
    styles?: FormSettings["styles"];
    breakpoints?: Partial<FormSettings["breakpoints"]>;
  };
}

export const updateFormSchema = (
  schema: FormSchema,
  updates: FormSchemaUpdate
): FormSchema => {
  const { settings, ...schemaUpdates } = updates;

  return {
    ...schema,
    ...schemaUpdates,

    settings: {
      ...schema.settings,
      ...settings,

      theme: {
        ...schema.settings.theme,
        ...settings?.theme,
      },

      styles: {
        ...schema.settings.styles,
        ...settings?.styles,
      },

      breakpoints: {
        ...schema.settings.breakpoints,
        ...settings?.breakpoints,
      },
    },
  };
};
