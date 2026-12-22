# Troubleshooting

## Styles are missing

Import `react-form-node/styles.css` once in your application. Check that your bundler permits CSS imports from packages. The library uses prefixed `rfn:` Tailwind utilities; do not copy its source Tailwind file into your app.

## Next.js reports browser API or hydration errors

Use a client component for the builder or renderer. If your app renders that route on the server, load the interactive component dynamically without SSR where necessary. Keep the stylesheet import in a location supported by your Next.js version.

## Unknown component appears

The saved schema contains a `type` not found in the renderer's registry. Pass the same custom registry or `extensions` used by the builder. Verify the type is spelled exactly as registered.

## Dynamic options do not load

Check that the field's `dataSource.name` matches a key in `FormRenderer.dataSources`. Ensure the loader returns `{ id, label, value }` objects and handles errors. For dependent options, inspect the `params` field references and `loadOn` setting. Use `reloadDataSource(fieldName)` for manual loads.

## Submit does not run

`onSubmit` runs after validation succeeds. Handle `onInvalidSubmit` to inspect validation failures. Hidden fields are excluded from validation and submission by default; `settings.validateHiddenFields` and `settings.includeHiddenFields` change these choices.

## Upload fails

Provide `onUpload` to the renderer and return the supported uploaded file reference. The library does not upload files automatically. Inspect your API response, authentication, file size and type limits, and server logs.

## Address suggestions are absent

Manual entry remains available. Pass `googleMapsApiKey` to the renderer and to the builder if you need suggestions in preview. Configure the required Google APIs and browser key restrictions. See the [address guide](/docs/integrations/google-maps).

## Responsive layout looks wrong

Check the host container width and the schema's breakpoints. Base edits apply everywhere unless overridden on a device. See [responsive design](/docs/features/responsive).

## TypeScript cannot resolve an import

Use the paths declared in package exports. Import types with `import type`, and ensure the package's peer React versions are compatible with your application.
