import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, addNode, validateSchema, FormRenderer } from "../src/index";
import { optionKey, readFieldOptions } from "../src/components/shared/fieldOptions";
import { safeUrl } from "../src/components/shared/contentUtils";
import { matchesAcceptedFile } from "../src/adapters/upload/upload.utils";
import showcaseSchema from "../src/componentShowcaseSchema";
import { flattenNodes } from "../src/core/engine";
import { resolveNodeStyles } from "../src/core/theme";

describe("complete component catalogue", () => {
  const registry = createDefaultRegistry();

  it("registers 50 unique, renderable components", () => {
    const definitions = registry.getAll();
    expect(definitions).toHaveLength(50);
    expect(new Set(definitions.map((definition) => definition.type)).size).toBe(50);
    for (const definition of definitions) {
      const node = createNodeFromRegistry(registry, definition.type);
      const markup = renderToStaticMarkup(createElement(definition.component, {
        node, mode: "renderer", styles: definition.defaultStyles ?? {},
        value: node.category === "field" ? node.defaultValue : undefined,
      }));
      expect(typeof markup).toBe("string");
      const schema = node.type === "step" ? { ...createSchema(), settings: { ...createSchema().settings, mode: "multiStep" as const }, nodes: [node] }
        : node.type === "tabPanel" || node.type === "accordionItem"
          ? { ...createSchema(), nodes: [{ ...createNodeFromRegistry(registry, node.type === "tabPanel" ? "tabs" : "accordion"),
            children: [node] }] } : addNode(createSchema(), node);
      expect(validateSchema(schema).valid).toBe(true);
    }
  });

  it("clones array and object field defaults independently", () => {
    for (const type of ["multiSelect", "checkboxGroup", "tags", "dateRange"]) {
      const first = createNodeFromRegistry(registry, type);
      const second = createNodeFromRegistry(registry, type);
      if (first.category !== "field" || second.category !== "field") throw new Error("Expected field nodes");
      expect(first.defaultValue).toEqual(second.defaultValue);
      expect(first.defaultValue).not.toBe(second.defaultValue);
    }
  });

  it("renders tag values as removable chips without adding a hash prefix", () => {
    const definition = registry.get("tags")!;
    const node = createNodeFromRegistry(registry, "tags", { fieldName: "skills" });
    const html = renderToStaticMarkup(createElement(definition.component, {
      node, mode: "renderer", styles: {}, value: ["React", "TypeScript"],
    }));
    expect(html).toContain("React");
    expect(html).toContain("Remove React");
    expect(html).not.toContain("#React");
  });

  it("preserves typed option values and rejects executable URLs", () => {
    expect(optionKey(1)).not.toBe(optionKey("1"));
    expect(readFieldOptions([{ id: "a", label: "One", value: 1 }, { id: "b", label: "Yes", value: true }]))
      .toMatchObject([{ value: 1 }, { value: true }]);
    expect(safeUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeUrl("https://example.com")).toBe("https://example.com");
  });

  it("restricts button group children to buttons in registry metadata", () => {
    expect(registry.get("buttonGroup")?.nesting?.allowedTypes).toEqual(["button"]);
    expect(registry.get("divider")?.category).toBe("content");
    expect(registry.get("spacer")?.category).toBe("content");
    const group = createNodeFromRegistry(registry, "buttonGroup");
    const schema = addNode(createSchema(), group);
    expect(() => addNode(schema, createNodeFromRegistry(registry, "text"), { parentId: group.id }, registry)).toThrow();
    expect(() => addNode(schema, createNodeFromRegistry(registry, "button"), { parentId: group.id }, registry)).not.toThrow();
  });

  it("matches uploaded file types without storing browser File values", () => {
    expect(matchesAcceptedFile({ name: "photo.PNG", type: "image/png" }, "image/*")).toBe(true);
    expect(matchesAcceptedFile({ name: "photo.PNG", type: "image/png" }, ".png,.jpg")).toBe(true);
    expect(matchesAcceptedFile({ name: "photo.PNG", type: "image/png" }, "application/pdf")).toBe(false);
  });

  it("includes every built-in type in the standalone showcase", () => {
    expect(validateSchema(showcaseSchema).valid).toBe(true);
    const types = new Set(flattenNodes(showcaseSchema).map(({ node }) => node.type));
    for (const definition of registry.getAll().filter((item) => !["step", "repeater", "tabPanel", "accordionItem"].includes(item.type))) expect(types.has(definition.type)).toBe(true);
    const markup = renderToStaticMarkup(createElement(FormRenderer, { schema: showcaseSchema }));
    expect(markup).toContain("Basic fields");
    expect(markup).toContain("Date Range");
    expect(markup).not.toContain("Unknown component");
  });

  it("applies form theme before component style overrides on new fields", () => {
    const node = createNodeFromRegistry(registry, "rating");
    const definition = registry.get("rating");
    expect(resolveNodeStyles(node, definition, { primaryColor: "#123456" }).slots?.activeIcon?.color).toBe("#123456");
    const custom = { ...node, styles: { slots: { activeIcon: { color: "#abcdef" } } } };
    expect(resolveNodeStyles(custom, definition, { primaryColor: "#123456" }).slots?.activeIcon?.color).toBe("#abcdef");
  });
});
