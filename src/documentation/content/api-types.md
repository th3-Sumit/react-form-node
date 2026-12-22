# Schema and extension types

These names are exported from `react-form-node`. Import them with `import type`. The package's declaration files are the final source for optional members and method signatures.

## Schema and nodes

| Type | Purpose |
| --- | --- |
| `FormSchema` | Form ID, name, version, settings, nodes, optional events and metadata |
| `FormSettings` | Single or multi-step mode, validation mode, breakpoints, optional theme, styles and hidden-field behavior |
| `FormNode` | Base node identity, type, category, props, styles, conditions, events and responsive overrides |
| `FieldNode` | Field name, default value, validation, optional calculation and data source |
| `LayoutNode` | Node with child nodes |
| `ContentNode`, `ActionNode` | Non-field content and action nodes |
| `AnyFormNode` | Union of field, layout, content and action nodes |
| `FormValues` | JSON-safe response values keyed by field name |

`SCHEMA_VERSION` and `createSchema()` keep new schemas on the current version. `createNodeFromRegistry()` copies defaults from a registered definition. Use `validateSchema()` before accepting imported JSON.

## Registry and styling

| Type | Purpose |
| --- | --- |
| `ComponentDefinition` | Type, category, React component, default props, optional value, controls, slots, validation and nesting metadata |
| `ComponentRegistry` | Register, unregister, get, list and clone component definitions |
| `NodeComponentProps` | Runtime/builder props provided to a component implementation |
| `PropertyDefinition`, `StyleSlotDefinition` | Editor controls and named style targets |
| `EditorThemeOptions` | Editor mode, partial colors, radius, font family and size |
| `FormTheme` | Saved form colors, radius and typography |
| `NodeStyles`, `ResponsiveConfig`, `Breakpoints` | Node presentation and device overrides |

## Rules, events, and calculations

| Type | Purpose |
| --- | --- |
| `ValidationRule`, `ValidationMode` | Field rules and `onSubmit` / `onBlur` / `onChange` behavior |
| `ConditionalRule`, `ConditionGroup`, `Condition` | Conditional effects and nested Boolean groups |
| `NodeAction`, `NodeEvents`, `FormEvents` | Ordered JSON action configuration |
| `DataSourceHandlers`, `FieldDataSource` | Registered async option loaders and field configuration |
| `CalculationConfig` | Expression configuration for calculated fields |

See [validation and conditions](/docs/features/validation), [actions and events](/docs/features/actions), and [dynamic options](/docs/features/data-sources) for supported values and examples.

## Integrations and extensions

| Type | Purpose |
| --- | --- |
| `FileUploadHandler`, `FileUploadContext`, `UploadedFileReference` | Consumer-managed file uploads and JSON-safe references |
| `FormTemplate`, `ComponentPreset` | Reusable schema and node starting points |
| `BuilderConfig`, `BuilderSlots`, `RendererSlots` | Embedding and UI customization |
| `ResolvedExtensions` | Trusted resolved components, rules, actions, templates and data sources |

Runtime API keys and handler functions are passed as props. They are not serialized into a saved schema. For custom components, the builder and renderer need the same registry or extensions.
