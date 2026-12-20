# Responsive design

Forms use container width to choose a device. The defaults are mobile below 768 px, tablet from 768 px, and desktop from 1024 px. Set `schema.settings.breakpoints` to change the two boundaries. Breakpoints must be finite positive numbers, with `tablet < desktop`.

The schema uses mobile first inheritance: base values apply everywhere; mobile overrides apply to all devices; tablet overrides apply to tablet and desktop; desktop overrides apply only to desktop. A value set for a later device replaces the inherited value. Remove an override to restore inheritance.

```ts
const schema = createSchema({
  settings: {
    breakpoints: { tablet: 768, desktop: 1024 },
    styles: { padding: 12 },
    responsive: {
      tablet: { styles: { padding: 20 } },
      desktop: { styles: { padding: 32 } },
    },
  },
});

const field = createNode({
  type: "text",
  category: "field",
  fieldName: "email",
  props: { label: "Email" },
  responsive: {
    mobile: { hidden: true },
    tablet: { hidden: false, props: { label: "Email address" } },
  },
});
```

`FormRenderer` observes its host element with `ResizeObserver`. A narrow host uses mobile rules even in a wide browser window. For tests and fixed previews, pass `device="tablet"` (or `"mobile"`/`"desktop"`) to force a device. Server rendering begins with mobile rules and measures the container after mount.

In the builder, the device switcher selects a preview size. The property panel has a **Base** scope for shared values and a **Device override** scope for the selected device. Device overrides can change registry properties, root/slot/state styles, visibility, and form appearance. Breakpoints are edited in the form's general settings. Responsive edits join undo and redo history; device and scope selection do not.

Hidden nodes remain in the builder so they can be selected and restored. Hidden fields keep their values in form state. Submission excludes fields hidden at the current device, including fields inside a hidden parent, unless `settings.includeHiddenFields` is true. Disabled fields remain excluded.

Responsive overrides are for presentation. Keep IDs, node type, category, field name, children, defaults, validation, and submission behavior in the base schema.

## Manual verification

1. Run `npm run dev`, then open the builder. Switch among mobile, tablet, and desktop. The sample grid should have one, two, and three columns, respectively. Form padding should be 12, 20, and 32 px.
2. Select the grid. In **Base** scope, change a style; confirm it appears on all devices unless overridden. In **Device override** scope, change the tablet gap, then switch to desktop to confirm inheritance. Reset the tablet value to restore the base value.
3. Hide a field at mobile size. Confirm it stays selectable in the builder, disappears in Preview, and reappears after resetting visibility. Check undo and redo after these edits.
4. Render `FormRenderer` in a resizable parent. Shrink and expand the parent across both breakpoints while keeping the browser window unchanged. Confirm the layout follows the parent width and an entered field value survives resizing.
5. Change the form breakpoints in General settings. Check the preview widths and undo/redo. Try an invalid ordering and confirm the editor reports an error without changing the schema.
