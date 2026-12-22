# Next.js integration

`FormBuilder` and `FormRenderer` use client-side React state and browser APIs. Put them in a client component, and import the package stylesheet from your app's global CSS entry point or root layout.

```tsx
"use client";

import { FormBuilder } from "react-form-node";
import type { FormSchema } from "react-form-node";

export default function Editor() {
  const save = async (schema: FormSchema) => {
    await fetch("/api/forms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(schema) });
  };
  return <FormBuilder onSave={save} />;
}
```

## Runtime configuration

Keep server secrets on the server. A Google Maps browser key may be passed as `googleMapsApiKey` to builder preview and renderer, but it is visible to browsers and must be restricted in Google Cloud. Do not save it inside schema JSON.

If your deployment does not support browser APIs during server rendering, load the client component dynamically with SSR disabled. The package's component files carry `"use client"`, but your app's own entry point still needs to respect Next.js client boundaries.
