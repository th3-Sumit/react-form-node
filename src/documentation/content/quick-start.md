# Quick start

Use the builder to produce a schema, then pass that schema to the renderer. This example keeps the schema in React state; replace the callbacks with your API or database calls.

```tsx
import { useState } from "react";
import { FormBuilder, FormRenderer } from "react-form-node";
import type { FormSchema, FormValues } from "react-form-node";
import "react-form-node/styles.css";

export function FormWorkspace() {
  const [schema, setSchema] = useState<FormSchema | null>(null);
  const [response, setResponse] = useState<FormValues | null>(null);

  return <>
    <FormBuilder onSave={setSchema} />
    {schema && <FormRenderer schema={schema} onSubmit={setResponse} />}
    {response && <pre>{JSON.stringify(response, null, 2)}</pre>}
  </>;
}
```

## Save and reload

`onSave` receives a `FormSchema`. Serialize that JSON and store it under your own form ID. Later, load and validate it in your application, then pass it as `initialSchema` to the builder or `schema` to the renderer. The builder's initial schema is read when its instance is created; remount the builder when switching to another saved form.

The renderer's `onSubmit` receives `FormValues`, keyed by each field's `fieldName`. This is response data, separate from the form schema. Store and protect it according to your application's requirements.

For a form without the visual editor, create a schema with `createSchema()` and nodes with `createNodeFromRegistry()`. See [schema and values](/docs/concepts/schema).
