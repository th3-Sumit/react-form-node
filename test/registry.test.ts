import { describe, it, expect } from "vitest";

import {
  createRegistry,
  createDefaultRegistry,
  createNodeFromRegistry,
  createSchema,
  addNode,
  validateSchema,
} from "../src/index";

import type { ComponentDefinition } from "../src/index";

const customDefinition: ComponentDefinition = {
  type: "custom-rating",

  category: "field",

  label: "Custom Rating",

  component: () => null,

  defaultProps: {
    label: "Rating",
    maxRating: 5,
  },

  defaultValue: 0,
};

describe("Component Registry", () => {
  it("creates an empty registry", () => {
    const registry = createRegistry();

    expect(registry.getAll()).toHaveLength(0);
  });

  it("registers built-in components", () => {
    const registry = createDefaultRegistry();

    expect(registry.has("text")).toBe(true);

    expect(registry.has("grid")).toBe(true);

    expect(registry.has("paragraph")).toBe(true);

    expect(registry.getAll()).toHaveLength(49);
    expect(new Set(registry.getAll().map((definition) => definition.type)).size).toBe(49);
    for (const definition of registry.getAll()) {
      expect(typeof definition.component).toBe("function");
      const node = createNodeFromRegistry(registry, definition.type);
      expect(node.type).toBe(definition.type);
      expect(node.category).toBe(definition.category);
    }
  });

  it("resolves components by type", () => {
    const registry = createDefaultRegistry();

    const definition = registry.get("text");

    expect(definition?.category).toBe("field");

    expect(definition?.defaultProps.label).toBe("Text Field");
  });

  it("filters components by category", () => {
    const registry = createDefaultRegistry();

    expect(registry.getByCategory("field")).toHaveLength(27);

    expect(registry.getByCategory("layout")).toHaveLength(12);
  });

  it("registers custom components", () => {
    const registry = createRegistry();

    registry.register(customDefinition);

    expect(registry.has("custom-rating")).toBe(true);
  });

  it("rejects duplicate component types", () => {
    const registry = createRegistry();

    registry.register(customDefinition);

    expect(() => registry.register(customDefinition)).toThrow();
  });

  it("unregisters components", () => {
    const registry = createDefaultRegistry();

    expect(registry.unregister("text")).toBe(true);

    expect(registry.has("text")).toBe(false);
  });

  it("keeps registry instances independent", () => {
    const first = createDefaultRegistry();

    const second = createDefaultRegistry();

    first.unregister("text");

    expect(first.has("text")).toBe(false);

    expect(second.has("text")).toBe(true);
  });

  it("clones registry registrations", () => {
    const registry = createDefaultRegistry();

    const cloned = registry.clone();

    cloned.unregister("email");

    expect(registry.has("email")).toBe(true);

    expect(cloned.has("email")).toBe(false);
  });

  it("creates nodes with default properties", () => {
    const registry = createDefaultRegistry();

    const node = createNodeFromRegistry(registry, "text");

    expect(node.category).toBe("field");

    expect(node.props.label).toBe("Text Field");
  });

  it("creates unique node identities", () => {
    const registry = createDefaultRegistry();

    const first = createNodeFromRegistry(registry, "text");

    const second = createNodeFromRegistry(registry, "text");

    expect(first.id).not.toBe(second.id);

    if (first.category === "field" && second.category === "field") {
      expect(first.fieldName).not.toBe(second.fieldName);
    }
  });

  it("supports overriding default properties", () => {
    const registry = createDefaultRegistry();

    const node = createNodeFromRegistry(registry, "text", {
      props: {
        label: "First Name",
      },
    });

    expect(node.props.label).toBe("First Name");
  });

  it("does not share node default properties", () => {
    const registry = createDefaultRegistry();

    const first = createNodeFromRegistry(registry, "text");

    const second = createNodeFromRegistry(registry, "text");

    first.props.label = "Updated";

    expect(second.props.label).toBe("Text Field");

    expect(registry.get("text")?.defaultProps.label).toBe("Text Field");
  });

  it("creates layout nodes with children", () => {
    const registry = createDefaultRegistry();

    const node = createNodeFromRegistry(registry, "section");

    expect(node.category).toBe("layout");

    expect(node.children).toEqual([]);
  });

  it("rejects unknown component types", () => {
    const registry = createDefaultRegistry();

    expect(() => createNodeFromRegistry(registry, "unknown")).toThrow();
  });

  it("integrates with the core engine", () => {
    const registry = createDefaultRegistry();

    const section = createNodeFromRegistry(registry, "section");

    const field = createNodeFromRegistry(registry, "email");

    const schema = addNode(createSchema(), section);

    const updated = addNode(schema, field, {
      parentId: section.id,
    });

    expect(validateSchema(updated).valid).toBe(true);

    expect(updated.nodes[0].children).toHaveLength(1);
  });
});
