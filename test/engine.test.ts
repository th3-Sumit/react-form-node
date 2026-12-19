import { describe, it, expect } from "vitest";

import {
  createSchema,
  createNode,
  findNode,
  getParentNode,
  getNodePath,
  flattenNodes,
  addNode,
  removeNode,
  updateNode,
  moveNode,
  duplicateNode,
  canDropNode,
  validateSchema,
} from "../src/index";

const createTestSchema = () => {
  const field = createNode({
    id: "field_1",
    type: "text",
    category: "field",
    fieldName: "first_name",
    props: {
      label: "First Name",
    },
  });

  const section = createNode({
    id: "section_1",
    type: "section",
    category: "layout",
    children: [field],
  });

  return addNode(createSchema(), section);
};

describe("Core Node Engine", () => {
  it("finds nested nodes", () => {
    const schema = createTestSchema();

    expect(findNode(schema, "field_1")?.id).toBe("field_1");
  });

  it("finds a node's parent", () => {
    const schema = createTestSchema();

    expect(getParentNode(schema, "field_1")?.id).toBe("section_1");
  });

  it("returns the correct node path", () => {
    const schema = createTestSchema();

    expect(getNodePath(schema, "field_1")).toEqual(["section_1", "field_1"]);
  });

  it("flattens nested nodes", () => {
    const schema = createTestSchema();

    expect(flattenNodes(schema)).toHaveLength(2);
  });

  it("adds nodes without mutating the original", () => {
    const schema = createTestSchema();

    const node = createNode({
      type: "email",
      category: "field",
      fieldName: "email",
    });

    const updated = addNode(schema, node, {
      parentId: "section_1",
    });

    expect(schema.nodes[0].children).toHaveLength(1);

    expect(updated.nodes[0].children).toHaveLength(2);
  });

  it("updates node properties", () => {
    const schema = createTestSchema();

    const updated = updateNode(schema, "field_1", {
      props: {
        label: "Updated Name",
      },
    });

    expect(findNode(updated, "field_1")?.props.label).toBe("Updated Name");

    expect(findNode(schema, "field_1")?.props.label).toBe("First Name");
  });

  it("removes nested nodes", () => {
    const schema = createTestSchema();

    const updated = removeNode(schema, "field_1");

    expect(findNode(updated, "field_1")).toBeNull();
  });

  it("removes an entire subtree", () => {
    const schema = createTestSchema();

    const updated = removeNode(schema, "section_1");

    expect(updated.nodes).toHaveLength(0);

    expect(findNode(updated, "field_1")).toBeNull();
  });

  it("moves nodes to the root", () => {
    const schema = createTestSchema();

    const updated = moveNode(schema, "field_1", {
      parentId: null,
      index: 1,
    });

    expect(updated.nodes).toHaveLength(2);

    expect(getParentNode(updated, "field_1")).toBeNull();
  });

  it("prevents moving a node inside itself", () => {
    const schema = createTestSchema();

    expect(
      canDropNode(schema, "section_1", {
        parentId: "section_1",
      }).allowed,
    ).toBe(false);
  });

  it("prevents moving into a descendant layout", () => {
    const schema = addNode(
      createTestSchema(),

      createNode({
        id: "nested_grid",
        type: "grid",
        category: "layout",
        children: [],
      }),

      {
        parentId: "section_1",
      },
    );

    expect(
      canDropNode(schema, "section_1", {
        parentId: "nested_grid",
      }).allowed,
    ).toBe(false);
  });

  it("prevents inserting into a field", () => {
    const schema = createTestSchema();

    const node = createNode({
      type: "text",
      category: "field",
      fieldName: "another_field",
    });

    expect(() =>
      addNode(schema, node, {
        parentId: "field_1",
      }),
    ).toThrow();
  });

  it("prevents duplicate node IDs", () => {
    const schema = createTestSchema();

    const node = createNode({
      id: "field_1",
      type: "text",
      category: "field",
      fieldName: "another_field",
    });

    expect(() => addNode(schema, node)).toThrow();
  });

  it("prevents duplicate field names", () => {
    const schema = createTestSchema();

    const node = createNode({
      type: "text",
      category: "field",
      fieldName: "first_name",
    });

    expect(() => addNode(schema, node)).toThrow();
  });

  it("duplicates nodes with unique IDs", () => {
    const schema = createTestSchema();

    const result = duplicateNode(schema, "field_1");

    expect(result.node.id).not.toBe("field_1");

    if (result.node.category === "field") {
      expect(result.node.fieldName).toBe("first_name_copy");
    }

    expect(validateSchema(result.schema).valid).toBe(true);
  });

  it("duplicates complete nested sections", () => {
    const schema = createTestSchema();

    const result = duplicateNode(schema, "section_1");

    expect(result.schema.nodes).toHaveLength(2);

    expect(result.node.children?.[0].id).not.toBe("field_1");

    expect(validateSchema(result.schema).valid).toBe(true);
  });
});
