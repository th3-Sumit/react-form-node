import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { addNode, createDefaultRegistry, createNodeFromRegistry, createSchema, FormRenderer, validateSchema } from "../src/index";

describe("tabs and accordions", () => {
  const registry = createDefaultRegistry();
  it("enforces panel and item nesting in imported schemas", () => {
    const tabs = createNodeFromRegistry(registry, "tabs");
    const panel = createNodeFromRegistry(registry, "tabPanel");
    const field = createNodeFromRegistry(registry, "text");
    expect(validateSchema({ ...createSchema(), nodes: [panel] }).valid).toBe(false);
    expect(validateSchema({ ...createSchema(), nodes: [{ ...tabs, children: [field] }] }).valid).toBe(false);
    const valid = addNode(addNode(addNode(createSchema(), tabs), panel,
      { parentId: tabs.id }, registry), field, { parentId: panel.id }, registry);
    expect(validateSchema(valid).valid).toBe(true);
    expect(renderToStaticMarkup(createElement(FormRenderer, { schema: valid }))).toContain('role="tablist"');
  });
  it("renders accessible accordion controls", () => {
    const accordion = createNodeFromRegistry(registry, "accordion");
    const item = createNodeFromRegistry(registry, "accordionItem");
    const schema = addNode(addNode(createSchema(), accordion), item, { parentId: accordion.id }, registry);
    const markup = renderToStaticMarkup(createElement(FormRenderer, { schema }));
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain("rfn-accordion-");
  });
});
