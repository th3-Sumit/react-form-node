export { SCHEMA_VERSION } from "./types/schema.constants";

export { FormBuilder } from "./builder";

export type { FormBuilderProps } from "./builder";

export type * from "./types";

export { createSchema, createNode, validateSchema } from "./core/schema";

export type {
  CreateSchemaOptions,
  CreateNodeOptions,
  SchemaValidationIssue,
  SchemaValidationResult,
} from "./core/schema";

export { NODE_TYPES } from "./constants/node.constants";

export {
  findNode,
  findNodeLocation,
  getParentNode,
  getNodePath,
  flattenNodes,
  canDropNode,
  addNode,
  removeNode,
  updateNode,
  moveNode,
  duplicateNode,
  NodeEngineError,
} from "./core/engine";

export type {
  NodeLocation,
  NodeDestination,
  FlattenedNode,
  DropValidationResult,
  NodeUpdate,
  EngineErrorCode,
  DuplicateNodeResult,
} from "./core/engine";

// Component Registry
export {
  createRegistry,
  createDefaultRegistry,
  createNodeFromRegistry,
} from "./core/registry";

export type {
  ComponentDefinition,
  ComponentRegistry,
  NodeComponentProps,
  PropertyDefinition,
  PropertyControlType,
  PropertyOption,
  StyleSlotDefinition,
  NestingRules,
  RegistryNodeOptions,
} from "./core/registry";

// Form Renderer

export { FormRenderer, FormProvider, useFormContext } from "./renderer";

export type {
  FormRendererProps,
  FormRendererRef,
  FormContextValue,
  FormErrors,
  FormTouched,
  FormEventContext,
} from "./renderer";

export { lightEditorTheme, darkEditorTheme, resolveTheme } from "./builder";

export type {
  EditorTheme,
  EditorThemeOptions,
  EditorThemeColors,
  EditorThemeMode,
  BuilderState,
  BuilderMode,
  BuilderHistory,
} from "./builder";
