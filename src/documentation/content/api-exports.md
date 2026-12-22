# Public exports

The package exposes its main API from `react-form-node` and scoped entry points from `react-form-node/core`, `/builder`, `/renderer`, `/headless/builder`, and `/headless/renderer`. Only imports declared in `package.json` exports are supported consumer paths.

## Main components and hooks

`FormBuilder`, `FormRenderer`, `FormProvider`, `useFormContext`, `BuilderRoot`, `FormRoot`, `FormElement`, `useField`, `useFormRuntime`, `useFormValues`, `useFormErrors`, `useFormNavigation`, `useNodeState`, `useBuilderState`, `useBuilderActions`, `useBuilderSelection`, `useBuilderHistory`, and `useBuilderRegistry` are exported by the root entry.

## Schemas and registry

`createSchema`, `createNode`, `validateSchema`, `parseFormSchemaJson`, `serializeFormSchema`, `updateFormSchema`, `createRegistry`, `createDefaultRegistry`, `createNodeFromRegistry`, and `SCHEMA_VERSION` are public. Node engine helpers include `findNode`, `addNode`, `removeNode`, `updateNode`, `moveNode`, and `duplicateNode`.

## Extension areas

The root entry also exports types and functions from validation, conditions, runtime, actions, calculations, extensions, templates, presets, steps, theme, and responsive modules. Check the package's TypeScript declarations for the exact signature of a less common export. Component definitions for each built-in type are public for custom registries.

The docs application and its routing are not part of any library export.
