# Extending React Form Node

Extensions are trusted application code. Register them once in the host application and pass the same resolved extension set to the builder and renderer. A saved form contains JSON configuration, not plugin code. Every application that renders that form must install the corresponding plugin.

## Register a field and a validation rule

```tsx
import { createExtensions, definePlugin, FormBuilder, FormRenderer } from "react-form-node";
import type { NodeComponentProps } from "react-form-node";

function CurrencyField({ node, value, onChange, disabled, readOnly }: NodeComponentProps) {
  return <label>
    {String(node.props.label ?? "Amount")}
    <input type="number" value={typeof value === "number" ? value : ""}
      disabled={disabled} readOnly={readOnly}
      onChange={(event) => onChange?.(event.target.value === "" ? null : Number(event.target.value))} />
  </label>;
}

const currencyPlugin = definePlugin({
  id: "example.currency",
  components: [{
    type: "example:currency",
    category: "field",
    label: "Currency",
    component: CurrencyField,
    defaultProps: { label: "Amount" },
    defaultValue: null,
    supportedValidation: ["required", "example:positive"],
  }],
  validators: [{
    type: "example:positive",
    label: "Positive amount",
    validate: ({ value }) => typeof value === "number" && value > 0
      ? undefined : "Enter a positive amount",
  }],
});

const extensions = createExtensions({ plugins: [currencyPlugin] });

// In your editor: <FormBuilder extensions={extensions} onSave={saveSchema} />
// In your app:    <FormRenderer schema={savedSchema} extensions={extensions} />
```

Use a stable `extensions` object across renders. Component `onChange` values must be JSON safe. `normalizeValue` can convert a component's value before storage; `formatValue` controls review-page text. `builderComponent` can render a different editor preview. Missing component definitions show an unknown-component fallback and block a valid submission for missing fields.

## Other extension points

`createExtensions` accepts `propertyControls`, `conditionOperators`, `calculationFunctions`, `actions`, `dataSources`, `templates`, and `presets`, either directly or inside plugins. Plugin `requires` lists other plugin IDs. Resolution orders dependencies and throws `ExtensionResolutionError` for missing dependencies, cycles, duplicate IDs, and registration conflicts. Keep extension IDs stable after forms have been saved.

Custom action and data source handlers can contact external services. Install only code you trust. Store credentials on your server; schema JSON and browser environment variables are visible to users. Extension code is not sandboxed. A form import cannot register executable functions.

## Customize the editor and renderer

`FormBuilder` accepts `config` for visible toolbar controls, panels, features, available component types, and read-only mode. `slots` can replace toolbar regions, the component panel, property panel, and empty canvas. `FormRenderer` accepts slots for the validation summary, step progress, step navigation, and unknown components. Slots are React components supplied by the host application.

For a custom editor UI, wrap it in `BuilderRoot` and use `useBuilderState`, `useBuilderActions`, `useBuilderSelection`, `useBuilderHistory`, and `useBuilderRegistry`. For a custom form UI, use `FormRoot`, optionally `FormElement`, then `useField`, `useFormRuntime`, `useFormValues`, `useFormErrors`, `useFormNavigation`, and `useNodeState`. `useField(fieldName)` returns value, error, touched, required, disabled, read-only, visibility, options, `setValue`, and `onBlur`. Repeater children use addresses such as `items[0].quantity`.

The builder and renderer keep their own state per instance. Pass one instance's saved schema to another explicitly. A headless form is responsible for rendering labels, errors, focus handling, and navigation accessibly in its own UI.
