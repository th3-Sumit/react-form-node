# Dynamic select options

`FormRenderer.dataSources` maps registered names to loader functions. A select or multi-select field can reference one of those names in its `dataSource` configuration. The builder can show names from `dataSourceCatalog` and use `previewDataSources` during preview.

## Loader contract

`DataSourceHandler` receives `{ formId, nodeId, fieldName, params, values, signal, itemId?, recordIndex? }` and returns `FieldOption[]` or a promise. Each option has `{ id, label, value, disabled? }`; values may be strings, finite numbers, or booleans. Respect the `AbortSignal` in network requests.

```tsx
import type { DataSourceHandlers } from "react-form-node";

const dataSources: DataSourceHandlers = {
  statuses: async ({ signal }) => {
    const response = await fetch("/api/statuses", { signal });
    if (!response.ok) throw new Error("Could not load statuses");
    const payload: { data: { id: number; name: string }[] } = await response.json();
    return payload.data.map((item) => ({
      id: String(item.id), label: item.name, value: item.id,
    }));
  },
};

<FormRenderer schema={schema} dataSources={dataSources} />;
```

The endpoint is supplied by your application. Put authentication in your request setup; do not put secret tokens in schema JSON.

## Field configuration

Set a field's `dataSource` to `{ type: "registered", name: "statuses" }`. Optional `params` may use a literal value or a field reference. `loadOn` accepts `mount`, `dependenciesChange`, or `manual`. `clearValueOnDependencyChange`, `debounceMs`, and `cache` control dependent loaders. Call `ref.current?.reloadDataSource(fieldName)` for a manual reload. Call `setFieldOptions` or `clearFieldOptions` to override options imperatively.

For country → state, pass the country field as a `params` field reference and set `loadOn: "dependenciesChange"`. The state loader receives the current country in `params`. Return an empty array when no country is selected; decide whether to clear the selected state with `clearValueOnDependencyChange`.

The same interface works for multi-select. The selected value is an array of option values; a single select uses one option value or `null`.
