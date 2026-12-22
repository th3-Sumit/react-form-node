# Form Builder

`FormBuilder` is the visual editor. It starts with a blank form unless you pass `initialSchema`. Designers can drag components, edit properties, switch responsive devices, preview, import/export JSON, and use undo/redo.

```tsx
import { useState } from "react";
import { FormBuilder } from "react-form-node";
import type { FormSchema } from "react-form-node";
import "react-form-node/styles.css";

export function FormDesigner({ savedForm }: { savedForm?: FormSchema }) {
  const [message, setMessage] = useState("");

  return <>
    <FormBuilder
      key={savedForm?.id ?? "new-form"}
      initialSchema={savedForm}
      onChange={() => setMessage("Unsaved changes")}
      onSave={async (schema) => {
        const response = await fetch("/api/forms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(schema),
        });
        if (!response.ok) throw new Error("Could not save form");
        setMessage("Form saved");
      }}
      onError={(error) => setMessage(String(error))}
    />
    <p role="status">{message}</p>
  </>;
}
```

`/api/forms` is an endpoint your application must provide. The `key` makes React create a fresh builder when a different saved form is selected. `onChange` reports edits; `onSave` runs only when the designer clicks Save.

## Every prop and when to use it

All 23 props are optional. Props without a configured callback or service do not create a backend for you.

| Prop | Type | Behavior and use case |
| --- | --- | --- |
| `initialSchema` | `FormSchema` | Seeds editor state on mount. Omit it for a blank form; pass a saved schema to edit one. It is not a controlled prop—remount with a different React `key` when switching forms. |
| `onChange` | `(schema: FormSchema) => void` | Fires after schema edits. Use it to mark a form as unsaved or maintain a draft. It does not mean the user clicked Save. |
| `onSave` | `(schema: FormSchema) => void \| Promise<void>` | Runs when **Save Form** is clicked, with a cloned schema. Persist it through your API. Without this callback, the Save button has no persistence action. |
| `onError` | `(error: unknown) => void` | Receives editor errors, including a rejected `onSave`. Use it for a toast or error banner. |
| `registry` | `ComponentRegistry` | Replaces the default registry; it is not merged automatically. Use it for custom fields when you manage registration yourself. |
| `extensions` | `ResolvedExtensions` | Installs a resolved set of trusted components, validators, actions, data sources, templates, and other extension points. Use the same extension set in the renderer. |
| `config` | `BuilderConfig` | Limits toolbar buttons, panels, features, allowed component types, or editing. Useful for a customer-facing editor with fewer choices. |
| `slots` | `BuilderSlots` | Supplies React components for `toolbarStart`, `toolbarEnd`, `componentPanel`, `propertyPanel`, or `emptyCanvas`. Use one to replace an editor region with your UI. |
| `propertyControls` | `PropertyControlRegistry` | Renders custom editors for property control types declared by component metadata. Example: a currency-format picker. |
| `customValidators` | `BuilderCustomValidator[]` | Describes custom validator names and labels in the Validation picker. This is only the editor catalog. |
| `validators` | `CustomValidatorMap` | Supplies the actual named validation functions during preview. Pass the same functions to `FormRenderer.validators` for production use. |
| `actionRegistry` | `ActionRegistry` | Supplies action definitions and payload behavior to the editor. Use it for a new action type beyond the built-ins. |
| `actionCatalog` | `BuilderCustomAction[]` | Lists named custom handlers that designers can select for a `custom` action. It does not execute the handler. |
| `previewActions` | `CustomActionHandlers` | Executes named custom handlers in builder preview. Use a safe preview implementation; production handlers go in `FormRenderer.actions`. |
| `googleMapsApiKey` | `string` | Enables Google address suggestions in preview when address suggestions are configured. Pass the browser key at runtime; it is not serialized into the form schema. |
| `templates` | `FormTemplate[]` | Adds complete form schemas to the template picker. Useful for company-specific starting forms. |
| `includeBuiltinTemplates` | `boolean` | Defaults to `true`. Set `false` to show only the templates you pass. |
| `presets` | `ComponentPreset[]` | Accepts reusable groups of nodes. **Current limitation:** the prop is forwarded, but the current toolbar does not render the preset gallery, so no visible preset picker appears. |
| `dataSourceCatalog` | `BuilderDataSource[]` | Lists named option loaders and their parameters for designers. It does not fetch options. |
| `previewDataSources` | `DataSourceHandlers` | Supplies option loader functions to the preview renderer. Production loaders go in `FormRenderer.dataSources`. |
| `theme` | `EditorThemeOptions` | Sets editor light/dark mode, colors, radius, and typography. It does not change `schema.settings.theme` for respondents. |
| `className` | `string` | Adds a class to the builder root. Use it to size the editor inside your page. |
| `historyLimit` | `number` | Maximum undo history entries; defaults to `50`. Lower it if large schemas use too much memory. |

## Configuration

`config.toolbar` has `showSave`, `showUndo`, `showRedo`, `showPreview`, `showDeviceSwitcher`, `showImport`, and `showExport`. `config.panels` has `showComponents`, `showLayers`, and `showProperties`. `config.features` has `templates`, `presets`, `multiStep`, `calculations`, `conditions`, and `actions`. `config.components` accepts `include` and `exclude` arrays of registered type strings; `config.readOnly` blocks editing. An omitted switch normally leaves its UI available. `features.presets` is declared but has no visible effect with the current toolbar.

```tsx
<FormBuilder
  config={{
    toolbar: { showImport: false, showExport: true },
    panels: { showLayers: true },
    features: { multiStep: false },
    components: { exclude: ["signature"] },
  }}
  onSave={saveSchema}
/>
```

The snippet assumes `saveSchema` is your own function. It hides schema import, keeps export available, excludes Signature from new additions, and hides multi-step creation controls. The application can still decide which saved schemas designers may open.

## Preview services versus real services

Design-time catalogs tell the editor **what a designer may configure**. Preview handlers make that configuration interactive inside the editor. The production renderer needs its own runtime handlers:

| Builder prop | Renderer prop | Example |
| --- | --- | --- |
| `customValidators` plus `validators` | `validators` | Display a named phone rule and run its function |
| `actionCatalog` plus `previewActions` | `actions` | Offer a “Verify student” action and call your real API on the published form |
| `dataSourceCatalog` plus `previewDataSources` | `dataSources` | Configure and load options for a course select |
| `googleMapsApiKey` | `googleMapsApiKey` | Test suggestions in preview and enable them for respondents |

```tsx
import type { CustomValidatorMap, DataSourceHandlers } from "react-form-node";

const validators: CustomValidatorMap = {
  tenDigitPhone: ({ value }) =>
    typeof value === "string" && /^\d{10}$/.test(value)
      ? undefined : "Enter a 10-digit phone number",
};

const previewDataSources: DataSourceHandlers = {
  courses: () => [{ id: "math", label: "Mathematics", value: "math" }],
};

<FormBuilder
  customValidators={[{ name: "tenDigitPhone", label: "10-digit phone" }]}
  validators={validators}
  dataSourceCatalog={[{ name: "courses", label: "Courses" }]}
  previewDataSources={previewDataSources}
/>
```

This example registers a validator name and a data-source name for the editor. The preview functions are local examples; pass appropriate handlers to the renderer when deploying the saved schema. See [validation](/docs/features/validation) and [dynamic options](/docs/features/data-sources).

## Extensions and theme

Use either `extensions` or separate `registry`, `propertyControls`, and `actionRegistry` props. The builder also rejects combining extension data sources with direct data-source props. `extensions.templates` and `templates` are combined; presets are combined in the same way, subject to the visible-picker limitation above.

`theme` controls the editor only. For example, `<FormBuilder theme={{ mode: "dark", colors: { primary: "#0d9488" }, borderRadius: "8px" }} />` changes the designer UI. To change the respondent form, edit `schema.settings.theme` instead. See [styling and themes](/docs/styling/builder-theme).

## Slots and headless editor

`slots` can replace `toolbarStart`, `toolbarEnd`, `componentPanel`, `propertyPanel`, and `emptyCanvas`. Each slot is a React component receiving `{ schema, selectedNodeId }`. For example, a `toolbarEnd` slot can show a company help link or a draft status. For a completely custom editor UI, use `BuilderRoot` with the public builder hooks. The editor's schema is the artifact to persist; it does not automatically save to a database.
