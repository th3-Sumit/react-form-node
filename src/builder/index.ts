export { FormBuilder } from "./FormBuilder";
export { BuilderRoot } from "./BuilderRoot";
export { useBuilderState, useBuilderActions, useBuilderSelection,
  useBuilderHistory, useBuilderRegistry } from "./headless";
export { createPropertyControlRegistry } from "./propertyControls";
export type { PropertyControlDefinition, PropertyControlRegistry, CustomPropertyControlProps } from "./propertyControls";

export type {
  FormBuilderProps,
  BuilderCustomValidator,
  BuilderCustomAction,
  BuilderState,
  BuilderMode,
  BuilderHistory,
  BuilderConfig,
  BuilderSlots,
  BuilderSlotProps,
} from "./builder.types";

export { lightEditorTheme, darkEditorTheme, resolveTheme } from "./theme";

export type {
  EditorTheme,
  EditorThemeOptions,
  EditorThemeColors,
  EditorThemeMode,
} from "./theme";
