# Custom components

Create a registry, register a `ComponentDefinition`, and pass it to both the builder and renderer. Custom definitions without a `group` use their node category for sidebar placement.

```tsx
import { createDefaultRegistry, FormBuilder, FormRenderer } from "react-form-node";
import type { ComponentDefinition } from "react-form-node";

const registry = createDefaultRegistry();
const definition: ComponentDefinition = {
  type: "my-note",
  category: "content",
  group: "content",
  label: "My Note",
  component: ({ node, styles }) => <aside style={styles.root as React.CSSProperties}>{String(node.props.text ?? "")}</aside>,
  defaultProps: { text: "Note" },
  properties: [{ key: "text", label: "Text", type: "text" }],
};
registry.register(definition);

// <FormBuilder registry={registry} />
// <FormRenderer schema={schema} registry={registry} />
```

Definitions provide defaults, properties, style slots, supported events, and nesting rules. Components receive resolved props and styles through `NodeComponentProps`. Field components should use `value` and `onChange`, and keep form values JSON serializable. Never read builder state from a reusable component.

The exported individual built-in definitions can be registered in a custom selection with `createRegistry([textFieldDefinition, sectionDefinition])`.
