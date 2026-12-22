# Styling and themes

The documentation site, editor, renderer, and schema are separate styling layers. The docs theme only changes this site. The editor uses `FormBuilder.theme`; rendered forms use `schema.settings.theme`, node styles, and responsive overrides.

## Editor theme

Pass `theme` to `FormBuilder`. The type `EditorThemeOptions` accepts a mode and optional color, radius, and typography overrides. Changing this prop updates the editor without changing the saved form's appearance.

```tsx
const [mode, setMode] = useState<"light" | "dark">("light");
<FormBuilder theme={{ mode, colors: { primary: "#0d9488" } }} onSave={saveSchema} />;
```

The editor theme code defines its own `--rfn-editor-*` variables. The built package stylesheet uses the Tailwind prefix `rfn:`. Import `react-form-node/styles.css` once in the application.

## Form appearance

`FormSchema.settings.theme` supports `primaryColor`, `backgroundColor`, `textColor`, `errorColor`, `borderColor`, `borderRadius`, `fontFamily`, and `fontSize`. `settings.styles` applies root styles. Nodes have `styles.root` and optional named slots from registry metadata. Device-specific overrides live in `responsive` configuration.

```ts
const themedSchema = {
  ...schema,
  settings: { ...schema.settings, theme: { ...schema.settings.theme,
    primaryColor: "#0d9488", borderRadius: 8 } },
};
```

Keep schema updates immutable in your application. The builder can edit form appearance and component style slots; the renderer resolves them at runtime. See [responsive design](/docs/features/responsive) for breakpoints and override precedence.
