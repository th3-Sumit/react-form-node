# Components

The default registry contains 50 built-in components. `createDefaultRegistry()` returns a new registry for each form. Use `createNodeFromRegistry(registry, type)` to create a node with an independent copy of its defaults.

| Sidebar group | Node types |
| --- | --- |
| Basic Fields | `text`, `email`, `number`, `password`, `textarea`, `phone`, `url`, `search`, `tags` |
| Selection Fields | `select`, `multiSelect`, `checkbox`, `checkboxGroup`, `radio`, `switch` |
| Date & Time | `date`, `time`, `datetime`, `dateRange` |
| Advanced Fields | `file`, `imageUpload`, `rating`, `range`, `color`, `signature`, `hidden`, `otp`, `calculated`, `address` |
| Layouts | `section`, `grid`, `container`, `flex`, `step`, `repeater`, `tabs`, `tabPanel`, `accordion`, `accordionItem`, `divider`, `spacer` |
| Content | `heading`, `paragraph`, `image`, `icon`, `link`, `alert`, `list` |
| Actions | `button`, `buttonGroup` |

`divider` and `spacer` are leaf content nodes. `buttonGroup` is a layout node and accepts button children. Other layouts accept nested registered components. The builder uses registry metadata to enforce nesting when adding and moving nodes. When calling the core `addNode`, `moveNode`, or `duplicateNode` functions directly, pass the registry as the final optional argument to enforce those rules there too.

## Field values

| Types | Value |
| --- | --- |
| `text`, `email`, `password`, `textarea`, `phone`, `url`, `search`, `date`, `time`, `datetime`, `otp` | String, default `""` |
| `number`, `rating` | Number or `null` |
| `range` | Number, default `50` |
| `color` | Hex string, default `"#000000"` |
| `select`, `radio` | Typed option value or `null` |
| `multiSelect`, `checkboxGroup` | Array of typed option values |
| `tags` | Array of strings, default `[]`; press Enter to add a tag |
| `checkbox`, `switch` | Boolean, default `false` |
| `dateRange` | `{ "start": "", "end": "" }` |
| `file`, `imageUpload` | Uploaded file reference or an array of references when multiple |
| `signature` | Normalized strokes and/or a typed name, or `null` |
| `hidden` | Any JSON value, default `null` |

Option values are strings, finite numbers, or booleans. The editor keeps stable option IDs and distinguishes `1` from `"1"`. Changing or removing an option reconciles schema defaults. Runtime values are not deleted when the schema changes.

The editor exposes each component's properties and style slots from its registry definition. Root styles work on every component. Some components have label, input, help text, error, option, preview, or content slots. Responsive editing exposes presentation properties marked in metadata; option values and field names remain base settings. Validation rules run in the renderer according to form settings.

The builder renders controls as previews: it does not submit, navigate, upload, or edit runtime values. `FormRenderer` enables the runtime interactions. A `hidden` field renders no visible control but submits its value unless its node or ancestor is hidden and `includeHiddenFields` is false. Hidden values are not secure secrets.

Date values are local date or time strings. The library does not convert them to UTC. `phone` and `otp` remain strings so leading zeros are retained. Consumer applications must validate submitted values.

Known limitations: the signature field captures data but does not verify identity; upload progress is shown only as pending because the handler API does not report bytes. Responsive property metadata covers layout and presentation controls that have been marked; additional field-specific responsive properties can be added without changing the schema format.
