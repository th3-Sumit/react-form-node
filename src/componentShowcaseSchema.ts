import { createDefaultRegistry, createNodeFromRegistry } from "./core/registry";
import { createSchema } from "./core/schema";
import { addNode } from "./core/engine";
import type { ComponentGroup } from "./core/registry";

const registry = createDefaultRegistry();
const groups: { group: ComponentGroup; title: string }[] = [
  { group: "basic-fields", title: "Basic fields" },
  { group: "selection-fields", title: "Selection fields" },
  { group: "date-time", title: "Date and time" },
  { group: "advanced-fields", title: "Advanced fields and uploads" },
  { group: "layouts", title: "Layout examples" },
  { group: "content", title: "Content examples" },
  { group: "actions", title: "Action examples" },
];

let schema = createSchema({ name: "Component Showcase", settings: { theme: { primaryColor: "#0d9488", borderRadius: 8 } } });
for (const { group, title } of groups) {
  const section = createNodeFromRegistry(registry, "section", { props: { title } });
  schema = addNode(schema, section);
  for (const definition of registry.getAll().filter((item) => item.group === group &&
    !["section", "step", "repeater", "tabPanel", "accordionItem"].includes(item.type))) {
    const node = createNodeFromRegistry(registry, definition.type);
    schema = addNode(schema, node, { parentId: section.id });
    if (node.type === "buttonGroup") {
      schema = addNode(schema, createNodeFromRegistry(registry, "button", { props: { label: "Group button" } }), { parentId: node.id });
    }
  }
}

export default schema;
