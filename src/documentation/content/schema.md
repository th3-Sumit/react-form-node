# Schema and values

A `FormSchema` describes a form. `FormValues` holds one response. The package does not store either one for you.

## Schema structure

```ts
interface FormSchema {
  id: string;
  name: string;
  description?: string;
  schemaVersion: number;
  settings: FormSettings;
  nodes: AnyFormNode[];
  events?: FormEvents;
  metadata?: JsonObject;
}
```

Call `createSchema()` to receive a schema with the current version, default breakpoints, `single` mode, and `onSubmit` validation. `validateSchema()` checks structure. `parseFormSchemaJson()` and `serializeFormSchema()` support import and export.

## Nodes

Every node has an `id`, registered `type`, `category`, and `props`. Field nodes add a unique `fieldName`, optional `defaultValue`, `validation`, `dataSource`, and calculation configuration. Layout nodes contain `children`. Conditions, events, styles, and responsive overrides are attached to nodes.

Field names are the keys in submitted values. Node IDs identify editor nodes and should remain stable when updating a saved form. The component registry maps each node `type` to its React implementation and editor metadata.

## Settings and ownership

`settings` contains mode, validation mode, breakpoints, optional form theme and styles, hidden-field behavior, and multi-step settings. The builder writes schema JSON; the renderer evaluates it and emits values. Your application stores drafts, published versions, responses, and files. Use server-side validation before accepting submitted data.
