# FormBuilder API reference

`FormBuilderProps` is exported from `react-form-node` and `react-form-node/builder`. All properties are optional. See the [builder guide](/docs/builder/overview) for the complete prop table and examples.

## Schema callbacks

`initialSchema?: FormSchema` seeds the editor. `onChange?: (schema: FormSchema) => void` runs after edits. `onSave?: (schema: FormSchema) => void | Promise<void>` runs when the user saves. `onError?: (error: unknown) => void` receives editor errors. The editor does not persist schemas automatically.

## Configuration and theme

`config?: BuilderConfig` controls toolbar items, panels, features, component inclusion or exclusion, and read-only mode. `theme?: EditorThemeOptions` has optional `mode`, `colors`, `borderRadius`, `fontFamily`, and `fontSize`. `slots?: BuilderSlots` receives React components for `toolbarStart`, `toolbarEnd`, `componentPanel`, `propertyPanel`, or `emptyCanvas`; each receives `{ schema, selectedNodeId }`.

## Catalogs and runtime preview

`templates`, `includeBuiltinTemplates`, `presets`, `dataSourceCatalog`, `previewDataSources`, `customValidators`, `validators`, `actionCatalog`, `actionRegistry`, and `previewActions` configure available design choices and preview behavior. `googleMapsApiKey` enables address suggestions in preview. `registry`, `extensions`, and `propertyControls` extend the editor. `historyLimit` caps undo history; `className` adds a root class.

The current toolbar does not render its preset gallery, so `presets` and `config.features.presets` do not currently expose a visible picker. See the [every-prop guide](/docs/builder/overview#every-prop-and-when-to-use-it) for practical use cases and the [preview-service mapping](/docs/builder/overview#preview-services-versus-real-services) for the corresponding renderer props.

The API is uncontrolled around `initialSchema`; there is no `schema` prop for fully controlled editing. To load a different saved form, remount the builder with a different `key`.
