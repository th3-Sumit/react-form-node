# Multi-step forms

Set `settings.mode` to `"multiStep"` and place Step layout nodes at the form root. Existing single-page schemas keep working. In the builder, choose **Multiple steps** under form settings. Existing root components are moved into the first step as one undoable change. Switching back flattens step children into the root.

Each step can contain fields, layouts, content, and actions. Steps can be reordered, duplicated, or removed through the builder. Use the step property panel to edit its title, description, kind, and button labels. The form property panel offers linear, visited, and free navigation and four progress displays.

The renderer keeps step navigation in memory, separate from the JSON schema. Only the active eligible step is shown. Values from other steps are retained and included in final validation and submission. Conditional step visibility uses the existing node conditions. Hidden steps are skipped. A review step (`props.kind: "review"`) displays prior eligible step values and edit links.

```tsx
const formRef = useRef<FormRendererRef>(null);

<FormRenderer
  ref={formRef}
  schema={schema}
  defaultStepId={savedDraft.stepId}
  defaultValues={savedDraft.values}
  onStepChange={(stepId) => saveDraft({ stepId, values: formRef.current?.getValues() })}
  onSubmit={saveResponse}
/>;

// The same navigation policy applies to imperative calls and buttons.
await formRef.current?.nextStep();
```

The host application owns draft storage. The package does not persist values or steps. Use `activeStepId` and `onStepChange` when the host controls navigation. `getStepState()` exposes the active, eligible, visited, and completed step IDs. `goToStep(id)` returns a structured result; it cannot reach an excluded step. Final submission checks all eligible fields, including fields on inactive steps.

Step-only settings are discarded when converting back to single-page mode; field nodes, values supplied by the host, styles, conditions, and validation rules remain intact. Avoid removing a step while an action refers to its ID; schema validation rejects broken `goToStep` references.
