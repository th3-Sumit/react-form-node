# Component library

The default registry contains 49 built-in component definitions. The reference pages in this section are generated from the current registry metadata, including each type, default props, editor controls, validation metadata, events, and style slots.

## Categories

| Group | Examples |
| --- | --- |
| Basic fields | Text, email, number, password, textarea, phone, URL, search |
| Selection fields | Select, multi-select, checkbox, checkbox group, radio, switch |
| Date and time | Date, time, datetime, date range |
| Advanced fields | File, image upload, rating, range, color, signature, hidden, OTP, calculated |
| Layouts | Section, grid, container, flex, address, step, repeater, tabs, accordion |
| Content | Heading, paragraph, image, icon, link, alert, list, divider, spacer |
| Actions | Button and button group |

## Using a component

Add a component visually in the builder. When creating schemas programmatically, use `createDefaultRegistry()` and `createNodeFromRegistry()`. Field nodes need unique `fieldName` values for stable submission keys.

```ts
import { createDefaultRegistry, createNodeFromRegistry } from "react-form-node";

const registry = createDefaultRegistry();
const firstName = createNodeFromRegistry(registry, "text", { fieldName: "first_name" });
```

Select and multi-select options may be static in node props or loaded through a registered [data source](/docs/features/data-sources). File and address behavior needs application-provided runtime configuration. The editor preview is for design; use `FormRenderer` for actual user input and submission.

If a saved schema contains a custom component, pass the same custom registry or extensions to the renderer. Otherwise it displays an unknown-component fallback.
