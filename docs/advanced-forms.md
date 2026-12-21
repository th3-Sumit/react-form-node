# Advanced forms

## Repeatable groups

Add a **Repeatable Group** layout, then add fields inside its item template. Its `fieldName` is the collection name. Submitted values have this shape:

```json
{ "education": [{ "degree": "BSc" }, { "degree": "MSc" }] }
```

The builder creates a unique collection name for each group. Configure minimum, maximum and initial records in Properties. Record errors use paths such as `education[0].degree`. The renderer ref accepts those paths in `getValue`, `setValue` and `validateField`. Nested repeaters are currently rejected during schema validation.

## Calculated fields

Add a **Calculated Field** and edit its expression in Properties. Expressions are JSON trees of numeric literals, root or current-record fields, arithmetic operators, numeric functions, and collection aggregates. They never execute JavaScript source. Empty numeric values count as zero; nonnumeric values, division by zero, unsupported expressions and cycles produce errors. A failed calculation clears its result and blocks submission.

```ts
total.calculation = { expression: {
  type: "aggregate", name: "sum", collection: "items", fieldName: "price"
} };
```

The displayed precision, prefix and suffix affect formatting only. The submitted value remains a number.

For invoice line items, place a calculated `subtotal` inside the repeater and multiply `quantity` by `unit_price` using `scope: "record"` references. A root calculated `total_amount` can then sum `items.subtotal`. The built-in **Invoice Form** template demonstrates this. The renderer recalculates record values before root aggregates, including after adding, removing or reordering records.

## Registered data sources

The application supplies loaders; the schema stores only a registered name and parameter bindings. A loader receives an `AbortSignal` and current form values. It returns options with unique IDs and string, number or boolean values.

```tsx
<FormRenderer schema={schema} dataSources={{
  states: async ({ params, signal }) => {
    const response = await fetch(`/api/states?country=${encodeURIComponent(String(params.country))}`, { signal });
    return response.json();
  },
}} />
```

Configure a selection field with a `dataSourceCatalog` in the builder. For preview, pass `previewDataSources` explicitly. Source results are kept per renderer instance. An action or renderer ref can reload a source with `reloadDataSource(fieldName)`. Manual `setFieldOptions` overrides source options until cleared. Data source handlers should authenticate requests in the host application; do not put credentials in schema JSON.

## Tabs and accordions

Add **Tabs** with **Tab Panel** children, or **Accordion** with **Accordion Item** children. Put fields and nested layouts inside panels or items. Inactive content stays mounted, so its values and uploads remain in the form. Conditional visibility still applies. Keyboard users can use left and right arrows, Home and End on tabs; accordion buttons expose their expanded state.

## Templates, presets and JSON

The builder toolbar offers **Templates**, **Presets**, **Import form** and **Export form**. Templates replace the form and can be undone. Presets insert components into the selected layout. Applications may supply `templates` and `presets` to `FormBuilder`; `includeBuiltinTemplates={false}` removes the built-in templates. JSON imports validate schema structure and reject oversized files or unsafe object keys. Applications remain responsible for saving schema JSON and submission values.

The public helpers `createTemplateRegistry`, `instantiateTemplate`, `createPresetRegistry`, `applyPreset`, `parseFormSchemaJson` and `serializeFormSchema` support host-managed workflows.

The development playground's **View** selector includes student admission, institute onboarding, course enrollment, invoice, and advanced layout examples. Their institute and course options come from local mock loaders in `src/App.tsx`; the invoice demonstrates current-record subtotals and a root aggregate. Host applications must register their own loaders and upload handlers when rendering exported schemas.
