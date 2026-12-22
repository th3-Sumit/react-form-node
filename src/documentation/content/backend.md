# Backend integration

React Form Node does not include a backend or database. Your application decides where schemas, drafts, published versions, and submitted responses live.

## Suggested workflow

1. Render `FormBuilder` for authorized form designers.
2. In `onSave`, send the `FormSchema` JSON to your API.
3. Review and publish a version under your own form ID.
4. Load the published schema and pass it to `FormRenderer`.
5. In `onSubmit`, send `FormValues` to your API with the form ID and version.
6. Validate, authorize, and store the response on the server.

## Example application model

```text
forms: id, owner_id, name, status, current_version
form_versions: form_id, version, schema_json, published_at
responses: id, form_id, version, values_json, submitted_at
```

These tables are an architectural example, not a library requirement. Store file bytes separately in secure object storage; response values may contain file references supplied by your `onUpload` handler. Your server must recheck allowed fields, validation, access control, and file ownership. A hidden input or client validation rule is not a security boundary.

For editing an existing response, pass the saved values through `defaultValues` or controlled `values`/`onChange`. Keep schema version with each response so historical values remain interpretable after designers edit a form.
