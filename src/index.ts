export { SCHEMA_VERSION } from "./types/schema.constants";

export { FormBuilder } from "./builder";
export {
  BuilderRoot,
  useBuilderState,
  useBuilderActions,
  useBuilderSelection,
  useBuilderHistory,
  useBuilderRegistry,
} from "./builder";
export { createPropertyControlRegistry } from "./builder";
export type {
  PropertyControlDefinition,
  PropertyControlRegistry,
  CustomPropertyControlProps,
} from "./builder";

export type {
  FormBuilderProps,
  BuilderCustomAction,
  BuilderCustomValidator,
  BuilderConfig,
  BuilderSlots,
  BuilderSlotProps,
} from "./builder";

export type * from "./types";
export { updateFormSchema } from "./core/schema";

export { createSchema, createNode, validateSchema } from "./core/schema";
export { parseFormSchemaJson, serializeFormSchema } from "./core/schema";

export type {
  CreateSchemaOptions,
  CreateNodeOptions,
  SchemaValidationIssue,
  SchemaValidationResult,
  FormSchemaUpdate,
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
  renameFieldReferences,
  assertNoDeletedFieldReferences,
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
  ComponentGroup,
} from "./core/registry";

export type {
  OptionValue,
  FieldOption,
} from "./components/shared/fieldOptions";
export type {
  UploadedFileReference,
  FileUploadContext,
  FileUploadHandler,
} from "./adapters/upload";
export type {
  SignaturePoint,
  SignatureStroke,
  SignatureValue,
} from "./components/fields/SignatureField";

export { textFieldDefinition } from "./components/fields/TextField";
export { emailFieldDefinition } from "./components/fields/EmailField";
export { numberFieldDefinition } from "./components/fields/NumberField";
export { passwordFieldDefinition } from "./components/fields/PasswordField";
export { textareaFieldDefinition } from "./components/fields/TextareaField";
export { phoneFieldDefinition } from "./components/fields/PhoneField";
export { urlFieldDefinition } from "./components/fields/UrlField";
export { searchFieldDefinition } from "./components/fields/SearchField";
export { selectFieldDefinition } from "./components/fields/SelectField";
export { multiSelectFieldDefinition } from "./components/fields/MultiSelectField";
export { tagsFieldDefinition, TagsField } from "./components/fields/TagsField";
export { checkboxFieldDefinition } from "./components/fields/CheckboxField";
export { checkboxGroupFieldDefinition } from "./components/fields/CheckboxGroupField";
export { radioFieldDefinition } from "./components/fields/RadioField";
export { switchFieldDefinition } from "./components/fields/SwitchField";
export { dateFieldDefinition } from "./components/fields/DateField";
export { timeFieldDefinition } from "./components/fields/TimeField";
export { datetimeFieldDefinition } from "./components/fields/DateTimeField";
export { dateRangeFieldDefinition } from "./components/fields/DateRangeField";
export { fileFieldDefinition } from "./components/fields/FileField";
export { imageUploadFieldDefinition } from "./components/fields/ImageUploadField";
export { ratingFieldDefinition } from "./components/fields/RatingField";
export { rangeFieldDefinition } from "./components/fields/RangeField";
export { colorFieldDefinition } from "./components/fields/ColorField";
export { signatureFieldDefinition } from "./components/fields/SignatureField";
export { hiddenFieldDefinition } from "./components/fields/HiddenField";
export { otpFieldDefinition } from "./components/fields/OTPField";
export { sectionDefinition } from "./components/layouts/Section";
export { addressDefinition } from "./components/layouts/Address";
export { stepDefinition } from "./components/layouts/Step";
export { repeaterDefinition } from "./components/layouts/Repeater";
export { calculatedFieldDefinition } from "./components/fields/CalculatedField";
export { tabsDefinition, tabPanelDefinition } from "./components/layouts/Tabs";
export {
  accordionDefinition,
  accordionItemDefinition,
} from "./components/layouts/Accordion";
export * from "./core/calculations";
export * from "./core/extensions";
export * from "./core/templates";
export * from "./core/presets";
export {
  resolveDataSourceParams,
  validateDataSourceOptions,
} from "./renderer/hooks/useDataSources";
export * from "./core/steps";
export { gridDefinition } from "./components/layouts/Grid";
export { containerDefinition } from "./components/layouts/Container";
export { flexDefinition } from "./components/layouts/Flex";
export { buttonGroupDefinition } from "./components/layouts/ButtonGroup";
export { headingDefinition } from "./components/content/Heading";
export { paragraphDefinition } from "./components/content/Paragraph";
export { dividerDefinition } from "./components/content/Divider";
export { spacerDefinition } from "./components/content/Spacer";
export { imageDefinition } from "./components/content/Image";
export { iconDefinition } from "./components/content/Icon";
export { linkDefinition } from "./components/content/Link";
export { alertDefinition } from "./components/content/Alert";
export { listDefinition } from "./components/content/List";
export { buttonDefinition } from "./components/actions/Button";

// Form Renderer

export { FormRenderer, FormProvider, useFormContext } from "./renderer";
export {
  FormRoot,
  FormElement,
  useField,
  useFormRuntime,
  useFormValues,
  useFormErrors,
  useFormNavigation,
  useNodeState,
} from "./renderer";

export type {
  FormRendererProps,
  FormRendererRef,
  FormContextValue,
  FormErrors,
  FormTouched,
  FormEventContext,
  RendererSlots,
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

export * from "./core/theme";
export * from "./core/responsive";
export * from "./core/validation";
export * from "./core/conditions";
export * from "./core/runtime";
export * from "./core/actions";

// export type {
//   FormSchemaUpdate,
// } from "./core/schema";
