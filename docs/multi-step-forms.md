# Multi-step forms

Set `settings.mode` to `"multiStep"` and place Step layout nodes at the form root. Existing single-page schemas keep working. In the builder, choose **Multiple steps** under form settings. Existing root components are moved into the first step as one undoable change. Switching back flattens step children into the root.

Each step can contain fields, layouts, content, and actions. Steps can be reordered, duplicated, or removed through the builder. Use the step property panel to edit its title, readable step key, description, kind, and button labels. The form property panel offers linear, visited, and free navigation and four progress displays. Under **Form settings → Style → Step progress and buttons**, set the progress fill and track, Next/Submit button, and other step/Previous button colors. These colors are saved in the schema and used by the preview and renderer.

The renderer keeps step navigation in memory, separate from the JSON schema. Only the active eligible step is shown. Values from other steps are retained and included in final validation and submission. Conditional step visibility uses the existing node conditions. Hidden steps are skipped. A review step (`props.kind: "review"`) displays prior eligible step values and edit links.

```tsx
const formRef = useRef<FormRendererRef>(null);

<FormRenderer
  ref={formRef}
  schema={schema}
  defaultStepId={savedDraft.stepId}
  defaultValues={savedDraft.values}
  onStepChange={(stepId, previousStepId, details) => {
    console.log(details.step.key);                // "applicant_details"
    console.log(details.stepValues);              // values in the newly active step
    console.log(details.previousStepValues);      // values in the step being left
    saveDraft({ stepId, values: formRef.current?.getValues() });
  }}
  onSubmit={saveResponse}
/>;

// The same navigation policy applies to imperative calls and buttons.
await formRef.current?.nextStep();
const current = formRef.current?.getCurrentStep();
const currentValues = current ? formRef.current?.getStepValues(current.key) : {};
```

The host application owns draft storage. The package does not persist values or steps. Use `activeStepId` and `onStepChange` when the host controls navigation. The first two callback arguments remain stable internal IDs for navigation and draft restoration. The third argument includes readable `step.key` and `previousStep.key` values, along with values scoped to each step. Keys are generated from titles (for example, **Applicant Details** becomes `applicant_details`), made unique with numeric suffixes, and can be edited in the step's General properties. Internal IDs remain unchanged. `getStepValues(idOrKey)` returns only the values belonging to that step, including a repeatable group's collection under its collection key; `getValues()` still returns the whole form. `getStepState()` exposes the active, eligible, visited, and completed step IDs. `goToStep(id)` returns a structured result; it cannot reach an excluded step. Final submission checks all eligible fields, including fields on inactive steps.

Step-only settings are discarded when converting back to single-page mode; field nodes, values supplied by the host, styles, conditions, and validation rules remain intact. Avoid removing a step while an action refers to its ID; schema validation rejects broken `goToStep` references.
