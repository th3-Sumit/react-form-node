# react-form-node

A schema driven React form builder and renderer for React 18 and 19. Applications own schema storage, submission handling, and backend integration. Current package version: `0.1.0-beta.0` (MIT).

## Install

```sh
npm install react-form-node react react-dom
```

Import `react-form-node/styles.css` once in your application. Public entry points are `react-form-node`, `/core`, `/builder`, `/renderer`, `/headless/builder`, and `/headless/renderer`.

## Basic usage

```tsx
import { useState } from "react";
import { FormBuilder, FormRenderer } from "react-form-node";
import type { FormSchema, FormValues } from "react-form-node";
import "react-form-node/styles.css";

function Forms() {
  const [schema, setSchema] = useState<FormSchema | null>(null);
  const [response, setResponse] = useState<FormValues | null>(null);
  return <>
    <FormBuilder onSave={setSchema} />
    {schema && <FormRenderer schema={schema} onSubmit={setResponse} />}
    {response && <pre>{JSON.stringify(response, null, 2)}</pre>}
  </>;
}
```

`onSave` receives a form schema. `onSubmit` receives values keyed by field name. Your application saves both. Pass a saved schema as `initialSchema` to the builder or `schema` to the renderer.

The default registry includes 50 components across basic inputs, selection, date and time, advanced fields, layouts, content, and actions. See [components](docs/components.md), [custom components](docs/custom-components.md), and [file uploads](docs/file-uploads.md).

## Development

```sh
npm install
npm run dev
```

Open `/` for the existing playground and `/docs` for the documentation website. `npm run build:website` creates `website-dist/`; `npm run preview:website` previews it. Deploy the website with SPA fallback to `index.html` so nested `/docs/*` URLs refresh correctly. The published library is built separately with `npm run build` into `dist/`. Run `npm run test`, `npm run typecheck`, and `npm run lint` for checks.

Website Markdown lives in `src/documentation/content/`, and navigation is configured in `src/documentation/docsData.ts`. The website also reuses selected guides in `docs/`, which remain in the npm package. The website module is excluded from library declarations and package files.

`npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build` verify the package. The build emits ESM, CommonJS, CSS, and TypeScript declarations in `dist/`.

The demo starts with an empty editor. Use **Import form** to load a saved schema JSON file, edit it, then **Save Form** to download the updated JSON. Applications can provide an `initialSchema` and handle `onSave` themselves.

The Address group adds six editable fields and can optionally fill them from Google Places. See [Address setup](docs/address.md) for API key configuration and fallback behavior.

Multi-step forms, repeaters, calculations, registered option loaders, tabs, accordions, templates, presets, and JSON export are available. See [multi-step forms](docs/multi-step-forms.md) and [advanced forms](docs/advanced-forms.md).

Applications can register trusted plugins, custom fields and rules, or build their own editor and form UI with headless hooks. See [extending React Form Node](docs/extensibility.md). Package entry points include `react-form-node/core`, `/builder`, `/renderer`, `/headless/builder`, and `/headless/renderer`.

## Responsive forms

Forms use their container width. Default breakpoints are 768 px for tablet and 1024 px for desktop. The builder supports base and device specific edits, responsive visibility, form appearance, and custom breakpoints. See [responsive design](docs/responsive-design.md) for schema examples, inheritance rules, and verification steps.

The builder layout also follows its own container width. Wide hosts show the component list, canvas, and properties together. Narrow hosts show one pane at a time with navigation above the canvas. The preview device follows the host width until an editor user selects a device explicitly.

When embedding the published package, import its stylesheet once in the consumer app:

```ts
import "react-form-node/styles.css";
```

## Validation and conditions

The builder’s **Validation** tab configures rules for fields. **Conditions** controls visibility, enabled state, and required state from other field values. Form behavior settings choose validation on submit, blur, or change. Hidden fields are excluded from validation and submission by default. See [validation and conditions](docs/validation-and-conditions.md) for examples and the renderer API.
## Action and event engine

Configure ordered component and form actions in the builder's **Actions** tab. See [the action guide](docs/actions.md) for the JSON format, custom handlers, preview, and renderer APIs.

MIT License
