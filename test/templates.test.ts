import { describe, expect, it } from "vitest";
import { createBuiltinTemplates, createTemplateRegistry, instantiateTemplate } from "../src/core/templates";
import { flattenNodes } from "../src/core/engine";
import { validateSchema } from "../src/core/schema";

describe("form templates", () => {
  it("provides independent built-in schemas", () => {
    const templates = createBuiltinTemplates();
    expect(templates).toHaveLength(11);
    for (const template of templates) {
      expect(validateSchema(template.schema).valid).toBe(true);
      const copy = instantiateTemplate(template);
      expect(copy.id).not.toBe(template.schema.id);
      if (template.schema.nodes.length) expect(flattenNodes(copy).map(({ node }) => node.id))
        .not.toEqual(flattenNodes(template.schema).map(({ node }) => node.id));
      expect(flattenNodes(copy).filter(({ node }) => node.category === "field").map(({ node }) => node.category === "field" ? node.fieldName : ""))
        .toEqual(flattenNodes(template.schema).filter(({ node }) => node.category === "field").map(({ node }) => node.category === "field" ? node.fieldName : ""));
    }
  });
  it("keeps consumer templates isolated from registry mutations", () => {
    const source = createBuiltinTemplates()[1];
    const registry = createTemplateRegistry([source]);
    const retrieved = registry.get(source.id)!;
    retrieved.name = "Changed";
    expect(registry.get(source.id)?.name).toBe(source.name);
    expect(registry.getByCategory("Form").length).toBe(1);
    expect(registry.unregister(source.id)).toBe(true);
    expect(registry.getAll()).toHaveLength(0);
  });
});
