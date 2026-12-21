# react-form-node

A schema driven React form builder and renderer. Applications own schema storage and submission handling.

The default registry includes 49 components across basic inputs, selection, date and time, advanced fields, layouts, content, and actions. See [components](docs/components.md), [custom components](docs/custom-components.md), and [file uploads](docs/file-uploads.md).

## Development

```sh
npm install react-form-node
npm run dev
```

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