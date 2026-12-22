# Validation and conditional logic

Use the builder's **Validation** tab on a field to add, order, disable, or edit rules. Rules supported by the field's component appear in the picker. Use **Conditions** on any component to add show, hide, enable, or disable rules; fields also support require and optional. Groups can nest with AND/OR logic. Form settings control the validation mode and whether hidden fields are validated or submitted.

## Built-in rule and condition types

The public `BuiltInValidationType` union includes `required`, `minLength`, `maxLength`, `min`, `max`, `email`, `url`, `pattern`, `length`, `integer`, `checked`, `allowedOption`, `minSelections`, `maxSelections`, `date`, `minDate`, `maxDate`, `time`, `minTime`, `maxTime`, `dateTime`, `minDateTime`, `maxDateTime`, `dateRange`, `minFiles`, `maxFiles`, `maxFileSize`, `fileTypes`, `color`, `signature`, `matchesField`, and `custom`. Each component advertises applicable rules through registry metadata. A rule stores `id`, `type`, optional `value`, optional `message`, and optional `enabled`.

Validation mode is `onSubmit`, `onBlur`, or `onChange`. Submission always validates. Hidden and disabled fields are skipped by default; `settings.validateHiddenFields` changes hidden-field validation. Custom messages override defaults for a rule.

Condition effects are `show`, `hide`, `enable`, `disable`, `require`, and `optional`. Built-in operators include `equals`, `notEquals`, `greaterThan`, `greaterThanOrEqual`, `lessThan`, `lessThanOrEqual`, `contains`, `notContains`, `in`, `notIn`, `isEmpty`, `isNotEmpty`, `startsWith`, `endsWith`, `containsAny`, and `containsAll`. A `ConditionGroup` combines conditions or nested groups using `and` or `or`.

```tsx
import { FormBuilder, FormRenderer } from "react-form-node";

const validators = {
  phoneNumber: ({ value }: { value: unknown }) =>
    typeof value === "string" && /^[0-9]{10}$/.test(value)
      ? undefined : "Enter a 10 digit phone number.",
};

<FormBuilder
  initialSchema={schema}
  validators={validators}
  customValidators={[{
    name: "phoneNumber",
    label: "Phone number",
    supportedFieldTypes: ["phone", "text"],
  }]}
/>;

<FormRenderer
  schema={schema}
  validators={validators}
  onInvalidSubmit={(result) => console.log(result.issues)}
  onSubmit={(values) => save(values)}
/>;
```

The validator function returns an error message or `undefined`. The schema stores its name, not its implementation. If a configured implementation is missing, validation reports a configuration issue and blocks submission. Applications may also pass a `validationRegistry` built with `createDefaultValidationRegistry()` and register their own rule definitions. Custom functions should be synchronous and must not mutate the supplied context.

`FormRendererRef` exposes `validate()`, `validateField(fieldName)`, `isValid()`, and `getErrors()`, alongside the existing value, error, reset, and submit methods. `validate()` returns `{ valid, errors, issues }`; configuration issues appear in `issues`. External `errors` take display precedence over validation errors and block submission until cleared by the consumer.

`validateField()` returns `{ valid, fieldName, issues }` and updates the field's displayed validation error. An existing field that is hidden or disabled produces no field issues. An unknown field name produces a configuration issue. `isValid()` computes validity from current values without changing displayed errors. `getErrors()` returns a new object with effective validation, manual, and external errors.

### Example schema rules

```ts
const age = {
  id: "age",
  type: "number",
  category: "field",
  props: { label: "Age" },
  fieldName: "age",
  validation: [
    { id: "age-required", type: "required" },
    { id: "age-min", type: "min", value: 0 },
  ],
};

const guardian = {
  id: "guardian",
  type: "text",
  category: "field",
  props: { label: "Guardian" },
  fieldName: "guardian",
  conditions: [{
    id: "minor-only",
    effect: "show",
    when: { logic: "and", conditions: [
      { field: "age", operator: "lessThan", value: 18 },
    ] },
  }],
};
```

Conditions compare typed values. A number field's `18` is a number, not text. A show rule hides its component until it matches; a hide rule wins if both match. A disable rule wins over enable. Optional wins over require. Hidden fields keep their values while their validation and submission eligibility change.

`pattern` accepts a deliberately restricted expression: one literal, character class, or `\d`, `\w`, `\s` atom, optionally anchored and quantified. Unsupported patterns produce a configuration issue. This avoids evaluating arbitrary expressions from imported schemas.

Renaming a field updates `matchesField` and condition references in one history entry. Deleting a referenced field is rejected until its dependent rules are removed. Duplicating a subtree remaps its internal references and preserves references to fields outside the subtree.
