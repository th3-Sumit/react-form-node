# Actions and events

The library runs ordered actions on component and form events. A saved form contains JSON configuration only. The application supplies custom handlers, upload handlers, and submission callbacks when it renders the form.

## Configure a form

Select a component in `FormBuilder`, open **Actions**, choose an event, then add and order actions. Select the form background to edit form events. The panel supports payload JSON, conditions, validation scope, enabled state, and continue on error. Preview runs built-in actions locally and shows an action log. Pass `previewActions` to test a custom handler in Preview; the production handlers are separate.

```tsx
import { FormBuilder } from "react-form-node";

<FormBuilder
  actionCatalog={[{ name: "lookupCustomer", label: "Look up customer" }]}
  previewActions={{ lookupCustomer: async ({ setValue }) => setValue("status", "Preview customer") }}
  onSave={(schema) => localStorage.setItem("form", JSON.stringify(schema))}
/>
```

The builder never serializes the handler function. In the application that displays the saved schema:

```tsx
import { FormRenderer } from "react-form-node";

<FormRenderer
  schema={savedSchema}
  actions={{
    lookupCustomer: async ({ getValue, setValue, setError, signal }) => {
      const response = await fetch(`/api/customers/${encodeURIComponent(String(getValue("customerId") ?? ""))}`, { signal });
      if (!response.ok) { setError("customerId", "Customer not found"); return; }
      const customer = await response.json();
      setValue("status", customer.name);
    },
  }}
  onSubmit={async (values) => { await saveResponse(values); }}
  onActionError={(result) => console.error(result.message)}
/>
```

## JSON shape

Each event contains an ordered action array. Form events use `schema.events`; component events use `node.events`.

```json
{
  "events": {
    "submitSuccess": [{ "id": "after-save", "type": "custom", "handler": "showSuccess" }]
  },
  "nodes": [{
    "id": "save-button",
    "type": "button",
    "category": "action",
    "props": { "label": "Save" },
    "events": {
      "click": [
        { "id": "check", "type": "validate", "validationScope": { "type": "form" } },
        { "id": "save", "type": "submit" }
      ]
    }
  }]
}
```

Built-in actions: `submit`, `reset`, `validate`, `setValue`, `setValues`, `clearValue`, `setError`, `clearError`, `focusField`, `setFieldOptions`, `reloadDataSource`, `clearDataSourceOptions`, `nextStep`, `previousStep`, and `goToStep`. `custom` calls a named application handler. Step actions navigate multi-step forms. `setFieldOptions` overrides choice options for the current renderer instance; reset clears the override. For example, its payload can be `{ "fieldName": "city", "options": [{ "id": "ny", "label": "New York", "value": "NY" }] }`.

Actions run in order. A failed action stops the sequence unless `continueOnError` is true. Validation failure always stops the sequence. `when` uses the same condition group format as conditional visibility. Programmatic value changes do not fire component change events. Existing buttons with `buttonType: "submit"` or `"reset"` continue to work when no click actions are configured.

The renderer ref exposes `executeActions`, `getActionState`, `setFieldOptions`, and `clearFieldOptions`, alongside the existing form methods. `onActionStart`, `onActionComplete`, and `onActionError` provide execution results. Custom handlers receive the current values, a cancellation signal, and safe form methods. Long-running handlers should pass `signal` to network requests and check it before using external side effects.

Form events are `mount`, `submit`, `submitSuccess`, `submitError`, `reset`, `stepLeave`, `stepEnter`, and `stepChange`. Component events are `click`, `change`, `blur`, `focus`, `uploadSuccess`, `uploadError`, and `fileRemove` (depending on component support).
