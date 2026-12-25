# FormRenderer API reference

`FormRendererProps` and `FormRendererRef` are exported from `react-form-node` and `react-form-node/renderer`. The [renderer guide](/docs/renderer/overview) lists every prop.

## Required and controlled inputs

`schema: FormSchema` is required. `defaultValues?: FormValues` seeds internal values. To control values externally, pass `values?: FormValues` with `onChange?: (values: FormValues) => void`. `errors?: FormErrors` supplies external errors. `device?: DeviceType` overrides responsive detection.

## Submission and validation

`onSubmit` receives `FormValues` after validation and can return a promise. `onInvalidSubmit` receives `FormValidationResult`. `onSubmitError` receives an error from the submit handler. `onValidationChange`, `onReset`, and `onEvent` observe runtime changes. The ref methods `validate()` and `validateField(fieldName)` return result objects; `isValid()` returns a boolean; `submit()` returns `Promise<void>`.

## Runtime services

Pass `dataSources` for registered option loaders, `onUpload` for file storage, `googleMapsApiKey` for address suggestions, `actions` and `actionRegistry` for custom actions, and `validators` or `validationRegistry` for custom validation. `registry` and `extensions` must include custom component types used by the schema.

## Imperative ref

The ref offers `getValues()`, `getValue(name)`, `getStepValues(stepIdOrKey)`, `setValue(name, value)`, `setValues(values)`, `setError(name, message)`, `clearErrors()`, `getErrors()`, `reset()`, `validate()`, `validateField(name)`, `isValid()`, `submit()`, `executeActions(actions, event?)`, `getActionState()`, `setFieldOptions(name, options)`, `clearFieldOptions(name)`, `reloadDataSource(fieldName)`, `getSteps()`, `getCurrentStep()`, `getStepState()`, `nextStep()`, `previousStep()`, and `goToStep(stepId)`.

Step methods return promises with `StepNavigationResult`. Action execution returns an `ActionSequenceResult`. The ref instance is available after the renderer mounts.

The [every-prop guide](/docs/renderer/overview#every-prop-and-when-to-use-it) explains each prop with a use case. It includes complete examples for [controlled values](/docs/renderer/overview#prefilling-versus-controlling-values), [runtime handlers](/docs/renderer/overview#dynamic-options-actions-and-uploads), and an [external submit button](/docs/renderer/overview#ref-methods).
