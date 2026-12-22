# React integration

React Form Node is a React component library. Import its CSS once and render the builder or renderer wherever your application needs them.

## Builder and renderer lifecycle

`FormBuilder` accepts `initialSchema` and reports changes with `onChange` and explicit saves with `onSave`. The builder starts empty when no initial schema is supplied. Save callbacks can be asynchronous; use `onError` to receive builder errors.

`FormRenderer` requires a `schema`. Pass `defaultValues` for an uncontrolled form, or pass `values` plus `onChange` for controlled values. `onSubmit` receives the current submission values after validation succeeds. `onInvalidSubmit` receives validation results when it fails.

```tsx
import { useState } from "react";
import { FormRenderer } from "react-form-node";
import type { FormSchema, FormValues } from "react-form-node";

export function EditRecord({ schema, savedValues }: { schema: FormSchema; savedValues: FormValues }) {
  const [values, setValues] = useState<FormValues>(savedValues);
  return <FormRenderer schema={schema} values={values} onChange={setValues}
    onSubmit={async (next) => { await fetch("/api/responses", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }); }} />;
}
```

The `/api/responses` endpoint is an application example; the package does not provide it. Handle HTTP errors and authentication in your application. See [FormRenderer API](/docs/api-reference/form-renderer).
