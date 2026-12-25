# Form Renderer

`FormRenderer` runs a saved schema. It manages values, validation, conditions, actions, steps, and submission. `schema` is the only required prop.

```tsx
import { FormRenderer } from "react-form-node";
import type { FormSchema } from "react-form-node";
import "react-form-node/styles.css";

export function PublishedForm({ schema }: { schema: FormSchema }) {
  return <FormRenderer
    schema={schema}
    onSubmit={async (values) => {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("Could not save response");
    }}
    onInvalidSubmit={(result) => console.log(result.errors)}
    onSubmitError={(error) => console.error(error)}
  />;
}
```

`/api/responses` is your application endpoint. The renderer validates before calling `onSubmit`; your server must also validate and authorize the response.

## Every prop and when to use it

`schema` is required; the other 32 props are optional.

| Prop | Type | Behavior and use case |
| --- | --- | --- |
| `schema` | `FormSchema` | Required form definition. Load the saved, published schema from your API and pass it here. It is separate from a respondent's values. |
| `defaultValues` | `FormValues` | Prefills an uncontrolled form and supplies reset values. Use it when editing an existing record without controlling each change. |
| `values` | `FormValues` | Controls current values from parent React state. Pair with `onChange` and update the prop, or edits will appear to revert. |
| `onChange` | `(values: FormValues) => void` | Receives the complete updated values object. Use it for controlled state or draft autosaving. |
| `onSubmit` | `(values: FormValues) => void \| Promise<void>` | Runs after validation succeeds. Send the submitted values to your API. The renderer has no built-in database. |
| `onInvalidSubmit` | `(result: FormValidationResult) => void` | Receives `{ valid, errors, issues }` when validation or blocking errors prevent submission. Use it for an error summary. |
| `onSubmitError` | `(error: unknown) => void` | Reports a failed submit handler or blocked upload. Show an API failure message; an imperative `submit()` may also reject. |
| `onValidationChange` | `(result: FormValidationResult) => void` | Receives validation results whenever validation runs under the configured mode or on submit. Useful for a separate error panel. |
| `onReset` | `(values: FormValues) => void` | Runs after reset restores initial values and clears internal errors and touched state. Use it to clear an autosaved draft indicator. |
| `errors` | `FormErrors` | External errors keyed by field name, such as `{ email: "Already registered" }`. They take display precedence and block submission; clear them in your parent state. |
| `disabled` | `boolean` | Disables interaction and submission; defaults to `false`. Use while permissions are being checked. |
| `readOnly` | `boolean` | Makes the form non-editable and prevents submission; defaults to `false`. Use for an archived response. |
| `device` | `"desktop" \| "tablet" \| "mobile"` | Forces a responsive device. Otherwise the renderer derives it from its container width and schema breakpoints. Use it for a device preview. |
| `className` | `string` | Adds a class to the rendered `<form>`. Use it for application layout styling. |
| `style` | `CSSProperties` | Adds inline form styles after schema-resolved form styles. Use it for a host-specific margin or width. |
| `registry` | `ComponentRegistry` | Replaces the default component registry. Supply the same custom component types used when the schema was designed. |
| `extensions` | `ResolvedExtensions` | Supplies resolved, trusted components, rules, actions, and data sources. Use the same extension set as your builder. |
| `slots` | `RendererSlots` | Replaces `validationSummary`, `stepProgress`, `stepNavigation`, or `unknownComponent` UI. Use it for branded navigation and error messages. |
| `validationRegistry` | `ValidationRegistry` | Supplies validation rule definitions instead of the default rule registry. Use it to register custom rule types. |
| `validators` | `CustomValidatorMap` | Maps custom validator names in the schema to functions. Use it to run a named business rule on a published form. |
| `actionRegistry` | `ActionRegistry` | Supplies action definitions beyond the defaults. Use it when your schema has a custom action type. |
| `actions` | `CustomActionHandlers` | Maps named `custom` actions to runtime functions. Use it to verify a record or update values through your API. |
| `onActionStart` | `(state: ActionExecutionState) => void` | Called when an action sequence starts. Use it for a loading state. |
| `onActionComplete` | `(result: ActionSequenceResult) => void` | Receives the completed sequence and its per-action results. Use it for logging or status UI. |
| `onActionError` | `(result: ActionResult, state: ActionExecutionState) => void` | Receives a failed action result and execution state. Use it to report a custom API action failure. |
| `dataSources` | `DataSourceHandlers` | Maps registered names to loaders returning `FieldOption[]` or a promise. Use it for API-backed select and multi-select options. |
| `googleMapsApiKey` | `string` | Enables configured address suggestions at runtime. Pass a restricted browser key; it is not part of schema JSON. |
| `onUpload` | `FileUploadHandler` | Uploads selected files through your service and returns JSON-safe file references. Use it for résumés and images. |
| `activeStepId` | `string` | Controls the current step from parent state. Update it through `onStepChange` so navigation can move. |
| `defaultStepId` | `string` | Sets the starting step for internally managed navigation. Use it to begin at a particular step. |
| `onStepChange` | `(stepId, previousStepId, details: StepChangeDetails) => void` | Reports successful step changes with readable step keys and values scoped to the current and previous steps. Keep `stepId` for navigation or draft restoration. |
| `onEvent` | `(context: FormEventContext) => void` | Observes component events with `{ node, event, values }`. Use it for app-level interaction tracking. |
| `renderUnknownComponent` | `(node: AnyFormNode) => ReactNode` | Draws a fallback for missing component types. It takes precedence over `slots.unknownComponent`; an unregistered field can still block valid submission. |

## Prefilling versus controlling values

Use `defaultValues` for a simple edit form. The renderer then owns changes internally. Use `values` with `onChange` when your application must own every value update:

```tsx
import { useState } from "react";
import { FormRenderer } from "react-form-node";
import type { FormSchema, FormValues } from "react-form-node";

export function EditResponse({ schema, initialValues }: {
  schema: FormSchema;
  initialValues: FormValues;
}) {
  const [values, setValues] = useState<FormValues>(initialValues);

  return <FormRenderer
    schema={schema}
    values={values}
    onChange={setValues}
    onSubmit={(submittedValues) => {
      console.log("Save these values in your application:", submittedValues);
    }}
  />;
}
```

`onChange` receives the entire current values object. In controlled mode, the parent must pass the updated object back through `values`. Field `defaultValue` entries in the schema fill missing initial values. `onSubmit` receives submission values after the renderer applies visibility and validation rules; these may differ from the complete current values.

If your server returns field errors, pass them through `errors={{ email: "Already registered" }}` and remove them from that prop when corrected. Calling the ref's `clearErrors()` only clears internal errors, not errors still supplied by your parent.

## Dynamic options, actions, and uploads

The saved schema stores **names and configuration**, not JavaScript functions. The application rendering that schema supplies the matching handlers:

```tsx
import { FormRenderer } from "react-form-node";
import type {
  CustomActionHandlers,
  DataSourceHandlers,
  FileUploadHandler,
  FormSchema,
  UploadedFileReference,
} from "react-form-node";

const dataSources: DataSourceHandlers = {
  statuses: async ({ signal }) => {
    const response = await fetch("/api/statuses", { signal });
    if (!response.ok) throw new Error("Could not load statuses");
    const rows: Array<{ id: number; name: string }> = await response.json();
    return rows.map((row) => ({
      id: String(row.id), label: row.name, value: row.id,
    }));
  },
};

const actions: CustomActionHandlers = {
  verifyStudent: async ({ getValue, setValue, signal }) => {
    const id = String(getValue("student_id") ?? "");
    const response = await fetch(`/api/students/${encodeURIComponent(id)}`, { signal });
    if (!response.ok) throw new Error("Student verification failed");
    const student: { status: string } = await response.json();
    setValue("student_status", student.status);
  },
};

const onUpload: FileUploadHandler = async ({ files, signal }) => {
  const body = new FormData();
  files.forEach((file) => body.append("files", file));
  const response = await fetch("/api/uploads", { method: "POST", body, signal });
  if (!response.ok) throw new Error("Upload failed");
  const references: UploadedFileReference[] = await response.json();
  return references;
};

export function ApplicationForm({ schema }: { schema: FormSchema }) {
  return <FormRenderer schema={schema} dataSources={dataSources}
    actions={actions} onUpload={onUpload}
    onSubmit={(values) => console.log(values)} />;
}
```

The example assumes your application implements `/api/statuses`, `/api/students/:id`, and `/api/uploads`. The schema must reference the names `statuses` and `verifyStudent` for those handlers to run. Use `signal` to cancel in-flight requests. Return uploaded file references, not raw `File` objects. See [dynamic options](/docs/features/data-sources), [actions](/docs/features/actions), and [uploads](/docs/integrations/uploads).

## Steps, callbacks, and UI slots

For a multi-step schema, omit `activeStepId` to let the renderer navigate internally. Use `defaultStepId` to choose its initial step. When you control `activeStepId`, update your parent state in `onStepChange`; moving forward can be blocked by validation. The callback's third argument contains `step.key`, `previousStep?.key`, `stepValues`, and `previousStepValues`. `getStepValues(stepIdOrKey)` on the ref returns one step's values, while `getValues()` returns the whole form. Step keys are derived from titles and editable in the builder; IDs remain stable for navigation. Customize progress and button colors in **Form settings → Style → Step progress and buttons**. `slots.stepProgress` and `slots.stepNavigation` can replace the default wizard UI.

`onActionStart`, `onActionComplete`, and `onActionError` observe configured action execution. `onEvent` observes a component event, such as a field change or button click, with the current values. `onInvalidSubmit` reports validation or blocking errors; `onSubmitError` reports failures in the submit handler or uploads. These callbacks have different purposes and can be used together.

Supply either `extensions` or separate `registry`, `validationRegistry`, and `actionRegistry` props; combining those pairs throws. Direct `dataSources` are merged with extension data sources. `renderUnknownComponent` or `slots.unknownComponent` changes the missing-component display, but you still need to register the missing field type for valid submission.

## Ref methods

A `FormRendererRef` provides `getValues`, `getValue`, `getStepValues`, `setValue`, `setValues`, `getErrors`, `setError`, `clearErrors`, `validate`, `validateField`, `isValid`, `reset`, and async `submit`. It also exposes `executeActions`, `getActionState`, `setFieldOptions`, `clearFieldOptions`, `reloadDataSource`, `getSteps`, `getCurrentStep`, `getStepState`, `nextStep`, `previousStep`, and `goToStep`.

```tsx
import { useRef } from "react";
import { FormRenderer } from "react-form-node";
import type { FormRendererRef, FormSchema } from "react-form-node";

export function FormWithExternalButton({ schema }: { schema: FormSchema }) {
  const formRef = useRef<FormRendererRef>(null);

  return <>
    <FormRenderer ref={formRef} schema={schema}
      onSubmit={(values) => console.log(values)} />
    <button type="button" onClick={() => {
      void formRef.current?.submit();
    }}>Submit form</button>
  </>;
}
```

The ref is available after the renderer mounts. `submit()` validates and then calls `onSubmit`; it returns a promise. The example discards that promise because `onSubmit` only logs values. In an application, handle a rejected promise and show a useful error.

`validate()` returns a form validation result; step navigation methods return promises with navigation results. See [validation](/docs/features/validation), [actions](/docs/features/actions), and [dynamic options](/docs/features/data-sources).
