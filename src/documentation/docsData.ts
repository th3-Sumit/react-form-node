import { createDefaultRegistry } from "../core/registry/createDefaultRegistry";
import { createBuiltinTemplates } from "../core/templates";
import type { ComponentDefinition } from "../core/registry/registry.types";
import type { FormTemplate } from "../core/templates";
import type { AnyFormNode, FieldNode } from "../types";

export interface DocsPage {
  path: string;
  title: string;
  description: string;
  source?: string;
  component?: ComponentDefinition;
  template?: FormTemplate;
  keywords?: string;
}

export interface DocsGroup { title: string; pages: DocsPage[] }

const page = (path: string, title: string, description: string, source: string, keywords?: string): DocsPage =>
  ({ path: `/docs${path}`, title, description, source, keywords });

const baseGroups: DocsGroup[] = [
  { title: "Start here", pages: [
    page("", "Introduction", "Build and render schema-driven React forms.", "introduction"),
    page("/installation", "Installation", "Install the package and stylesheet.", "installation"),
    page("/quick-start", "Quick start", "Create, save, and render a form.", "quick-start"),
    page("/getting-started/react", "React integration", "Use the builder and renderer in React.", "react"),
    page("/getting-started/nextjs", "Next.js integration", "Client components and stylesheet setup.", "nextjs"),
  ]},
  { title: "Concepts", pages: [
    page("/concepts/schema", "Schema and values", "The schema, nodes, settings, and submitted values.", "schema"),
    page("/builder/overview", "Form Builder", "Builder props, save callbacks, and editor features.", "builder"),
    page("/renderer/overview", "Form Renderer", "Runtime props, refs, validation, and submission.", "renderer"),
  ]},
  { title: "Guides", pages: [
    page("/components/overview", "Component library", "Built-in field, layout, content, and action types.", "components"),
    page("/styling/builder-theme", "Styling and themes", "Editor theme, form theme, and responsive styling.", "styling"),
    page("/features/validation", "Validation and conditions", "Rules, visibility, and required state.", "validation-and-conditions"),
    page("/features/actions", "Actions and events", "Built-in actions and custom handlers.", "actions"),
    page("/features/data-sources", "Dynamic options", "Load select options from application handlers.", "data-sources"),
    page("/integrations/google-maps", "Address and Google Maps", "Address entry and optional suggestions.", "address"),
    page("/integrations/uploads", "File uploads", "Upload handlers and saved file references.", "file-uploads"),
    page("/features/multi-step", "Multi-step forms", "Step navigation and review pages.", "multi-step-forms"),
    page("/features/advanced", "Advanced forms", "Repeaters, calculations, tabs, and accordions.", "advanced-forms"),
    page("/features/responsive", "Responsive design", "Breakpoints and device-specific overrides.", "responsive-design"),
    page("/extensibility/plugins", "Plugins and custom components", "Extensions, headless hooks, and registries.", "extensibility"),
    page("/integrations/backend", "Backend integration", "Store schemas and responses in your application.", "backend"),
    page("/examples", "Examples", "Practical form examples and built-in templates.", "examples"),
  ]},
  { title: "Reference", pages: [
    page("/api-reference/form-builder", "FormBuilder API", "Every public builder prop.", "api-builder"),
    page("/api-reference/form-renderer", "FormRenderer API", "Runtime props and ref methods.", "api-renderer"),
    page("/api-reference/types", "Schema and extension types", "Public schema, registry, validation, action, and integration types.", "api-types"),
    page("/api-reference/public-exports", "Public exports", "Package entry points and major exports.", "api-exports"),
    page("/troubleshooting", "Troubleshooting", "Common setup and runtime problems.", "troubleshooting"),
  ]},
];

export const componentSlug = (type: string) => type.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
export const registryDefinitions = createDefaultRegistry().getAll();
const componentPages = registryDefinitions.map((component): DocsPage => ({
  path: `/docs/components/${componentSlug(component.type)}`,
  title: component.label,
  description: component.description ?? `${component.category} component`,
  component,
  keywords: `${component.type} ${component.group ?? ""} ${(component.keywords ?? []).join(" ")}`,
}));
const componentGroup: DocsGroup = { title: "Components", pages: componentPages };
export const builtInTemplates = createBuiltinTemplates();
const templateGroup: DocsGroup = { title: "Template examples", pages: builtInTemplates.map((template): DocsPage => ({
  path: `/docs/examples/${template.id}`, title: template.name,
  description: template.description ?? `Built-in ${template.name} template`, template,
})) };
export const docsGroups = [...baseGroups.slice(0, 3), componentGroup, templateGroup, baseGroups[3]];
export const docsPages = docsGroups.flatMap((group) => group.pages);
export const findDocsPage = (path: string) => docsPages.find((candidate) => candidate.path === path.replace(/\/$/, ""));

const rawMarkdown = import.meta.glob<string>(["./content/*.md", "../../docs/*.md"], { query: "?raw", import: "default" });
const sourcePaths: Record<string, string> = {
  "validation-and-conditions": "../../docs/validation-and-conditions.md",
  actions: "../../docs/actions.md", address: "../../docs/address.md",
  "file-uploads": "../../docs/file-uploads.md", "multi-step-forms": "../../docs/multi-step-forms.md",
  "advanced-forms": "../../docs/advanced-forms.md", "responsive-design": "../../docs/responsive-design.md",
  extensibility: "../../docs/extensibility.md",
};

export async function loadPageMarkdown(pageToLoad: DocsPage): Promise<string> {
  if (pageToLoad.component) return componentMarkdown(pageToLoad.component);
  if (pageToLoad.template) return templateMarkdown(pageToLoad.template);
  const path = sourcePaths[pageToLoad.source ?? ""] ?? `./content/${pageToLoad.source}.md`;
  const loader = rawMarkdown[path];
  if (!loader) throw new Error(`Documentation source missing: ${path}`);
  return loader();
}

function templateMarkdown(template: FormTemplate): string {
  const fields: FieldNode[] = [];
  const visit = (nodes: AnyFormNode[]) => { for (const node of nodes) { if (node.category === "field") fields.push(node); if (node.category === "layout") visit(node.children); } };
  visit(template.schema.nodes);
  const fieldRows = fields.map((node) => `| \`${node.fieldName}\` | \`${node.type}\` | ${code(node.defaultValue ?? null)} |`).join("\n");
  return `# ${template.name}

${template.description ?? "Built-in form template."}

This example comes directly from \`createBuiltinTemplates()\`. Open it in the [playground](/) to edit and export the schema. Your application supplies storage, submission handlers, and any required integrations.

## Fields and initial values

| Field name | Type | Default |
| --- | --- | --- |
${fieldRows || "| — | No fields | — |"}

The renderer submits \`FormValues\` keyed by field names after validation. Multi-step, repeater, condition, and calculation rules in the schema may change which values are present or how they are nested.

## Render this template

\`\`\`tsx
import { createBuiltinTemplates, FormRenderer } from "react-form-node";
import "react-form-node/styles.css";

const template = createBuiltinTemplates().find((item) => item.id === "${template.id}");
if (!template) throw new Error("Template missing");

<FormRenderer schema={template.schema} onSubmit={(values) => {
  // Send values to your application's API.
  console.log(values);
}} />;
\`\`\`

## Full schema

\`\`\`json
${JSON.stringify(template.schema, null, 2)}
\`\`\`

Schema IDs are generated for each new template instance, so your saved copy will have different IDs. Review field names, rules, and integrations before publishing a template for real users.
`;
}

const code = (value: unknown) => `\`${JSON.stringify(value)}\``;
const valueShapes: Record<string, string> = {
  text: "string", email: "string", password: "string", textarea: "string", phone: "string", url: "string", search: "string", otp: "string",
  date: "local date string", time: "local time string", datetime: "local date-time string",
  number: "number or null", rating: "number or null", range: "number", color: "hex color string",
  select: "selected option value or null", radio: "selected option value or null",
  multiSelect: "array of option values", checkboxGroup: "array of option values", tags: "array of strings",
  checkbox: "boolean", switch: "boolean", dateRange: "object with start and end strings",
  file: "uploaded file reference, or an array when multiple", imageUpload: "uploaded file reference, or an array when multiple",
  signature: "signature strokes or typed name, or null", hidden: "JSON value", calculated: "calculated JSON value",
};
const componentNotes: Record<string, string> = {
  file: "Pass `onUpload` to FormRenderer to store files and return references. The package does not provide file storage or byte-level progress.",
  imageUpload: "Pass `onUpload` to FormRenderer. Store images in your own service; the schema does not contain image bytes.",
  address: "The address layout creates editable child fields. Pass `googleMapsApiKey` for optional Google suggestions in Address line 1; manual entry works without a key.",
  select: "Options may be stored in `props.options` or supplied by a registered `dataSource`. The renderer offers searchable options.",
  multiSelect: "Options may be static or supplied by a registered `dataSource`. The submitted value is an array.",
  tags: "People type a value and press Enter to add a tag. The submitted value is an array of strings without automatic # prefixes.",
  signature: "A captured signature is form data, not identity verification.",
  calculated: "The renderer computes this field from its calculation expression; review the calculation guide before configuring it.",
  step: "Use step nodes with `settings.mode: \"multiStep\"`; navigation is handled by FormRenderer.",
  repeater: "Repeated records have scoped field addresses. See the advanced forms guide for calculations and submission shape.",
};
function componentMarkdown(definition: ComponentDefinition): string {
  const properties = definition.properties ?? [];
  const rows = properties.map((property) =>
    `| \`${property.key}\` | ${property.label} | \`${property.type}\` | ${code(definition.defaultProps[property.key] ?? property.defaultValue ?? "—")} | ${property.responsive ? "Yes" : "No"} |`).join("\n");
  const slots = definition.styleSlots?.map((slot) => `\`${slot.key}\``).join(", ") || "No named slots";
  const nodeExample: Record<string, unknown> = { id: "node_example", type: definition.type, category: definition.category,
    name: definition.label, props: definition.defaultProps };
  if (definition.category === "field") { nodeExample.fieldName = "my_field"; nodeExample.defaultValue = definition.defaultValue ?? null; }
  if (definition.category === "layout") nodeExample.children = [];
  const fieldLine = definition.category === "field" ? `A field node has a unique \`fieldName\`. Its value shape is ${valueShapes[definition.type] ?? "JSON value"}, with registry default ${code(definition.defaultValue ?? null)}. The submitted response uses the field name as its key.` :
    definition.category === "layout" ? "A layout node contains child nodes. It does not submit a value under its own node ID." :
    "This node does not submit a field value under its own node ID.";
  return `# ${definition.label}

${definition.description ?? `Built-in ${definition.category} component.`}

## Registry identity

- Type: \`${definition.type}\`
- Category: \`${definition.category}\`
- Sidebar group: \`${definition.group ?? "none"}\`

${fieldLine}

## Schema node example

\`\`\`json
${JSON.stringify(nodeExample, null, 2)}
\`\`\`

This is one node inside a \`FormSchema.nodes\` array. Use \`createNodeFromRegistry\` to receive a generated ID and the current registry defaults.

## Editor properties

| Key | Label | Control | Default | Responsive |
| --- | --- | --- | --- | --- |
${rows || "| — | No component-specific controls | — | — | — |"}

## Behavior and styling

- Supported validation rules: ${definition.supportedValidation?.map((rule) => `\`${rule}\``).join(", ") || "None declared in registry metadata"}.
- Supported events: ${definition.supportedEvents?.map((event) => `\`${event}\``).join(", ") || "None declared in registry metadata"}.
- Style slots: ${slots}. Root styles and conditions are supported by the node model.
- Responsive editor controls are marked in the table. The schema can also store device-specific node overrides.
${componentNotes[definition.type] ? `\n${componentNotes[definition.type]}\n` : ""}
## Practical use

\`\`\`ts
import { createDefaultRegistry, createNodeFromRegistry } from "react-form-node";

const registry = createDefaultRegistry();
const node = createNodeFromRegistry(registry, "${definition.type}"${definition.category === "field" ? ', { fieldName: "my_field" }' : ""});
\`\`\`

Add \`node\` to a compatible parent in the form schema, or add this component through the builder. When rendering a saved schema, the renderer must have a registry that contains \`${definition.type}\`.
`;
}
