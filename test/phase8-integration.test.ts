import { describe, expect, it } from "vitest";
import { createNode, createSchema, updateNode, removeNode, duplicateNode, createDefaultValidationRegistry, validateForm, resolveFormState, validateSchema } from "../src/index";
import { getSubmissionValues } from "../src/renderer/utils/getSubmissionValues";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FormRenderer } from "../src/index";
import phase8DemoSchema from "../src/phase8DemoSchema";

const createFixture = () => {
  const schema = createSchema();
  schema.nodes = [createNode({ id: "source", type: "text", category: "field", fieldName: "status" }),
    createNode({ id: "dependent", type: "text", category: "field", fieldName: "dependent",
      validation: [{ id: "match", type: "matchesField", value: "status" }],
      conditions: [{ id: "visible", effect: "show", when: { logic: "and", conditions: [{ field: "status", operator: "equals", value: "yes" }] } }] })];
  return schema;
};

describe("phase 8 integration", () => {
  it("keeps the playground demo schema valid", () => {
    expect(validateSchema(phase8DemoSchema).valid).toBe(true);
  });
  it("renames references atomically and protects referenced fields from deletion", () => {
    const schema = createFixture();
    expect(() => removeNode(schema, "source")).toThrow(/reference/);
    const renamed = updateNode(schema, "source", { fieldName: "answer" });
    const dependent = renamed.nodes[1];
    if (dependent.category !== "field") throw new Error("Expected field");
    expect(dependent.validation?.[0].value).toBe("answer");
    expect(dependent.conditions?.[0].when.conditions[0]).toMatchObject({ field: "answer" });
    expect(schema.nodes[0]).toMatchObject({ fieldName: "status" });
  });

  it("reports broken references in imported schemas", () => {
    const schema = createFixture();
    const dependent = schema.nodes[1];
    if (dependent.category !== "field") throw new Error("Expected field");
    dependent.conditions![0].when.conditions[0] = { field: "missing", operator: "equals", value: "yes" };
    expect(validateSchema(schema).errors.some((issue) => issue.message.includes('Referenced field "missing"'))).toBe(true);
  });

  it("remaps internal references when duplicating a subtree", () => {
    const fixture = createFixture();
    const schema = createSchema();
    schema.nodes = [createNode({ id: "section", type: "section", category: "layout", children: fixture.nodes })];
    const copy = duplicateNode(schema, "section").node;
    const source = copy.children?.[0];
    const dependent = copy.children?.[1];
    if (source?.category !== "field" || dependent?.category !== "field") throw new Error("Expected fields");
    expect(dependent.validation?.[0].value).toBe(source.fieldName);
    expect(dependent.conditions?.[0].when.conditions[0]).toMatchObject({ field: source.fieldName });
  });

  it("shares conditional state across validation and submission", () => {
    const schema = createFixture();
    const dependent = schema.nodes[1];
    if (dependent.category !== "field") throw new Error("Expected field");
    dependent.validation = [{ id: "required", type: "required" }];
    const values = { status: "no", dependent: "" };
    const runtime = resolveFormState(schema, values);
    expect(runtime.nodes.get("dependent")?.hidden).toBe(true);
    expect(validateForm(schema, values, createDefaultValidationRegistry(), { runtime }).valid).toBe(true);
    expect(getSubmissionValues(schema, values, runtime)).toEqual({ status: "no" });
    const visibleValues = { status: "yes", dependent: "" };
    expect(validateForm(schema, visibleValues, createDefaultValidationRegistry()).valid).toBe(false);
  });

  it("renders conditional visibility and required state from current values", () => {
    const schema = createFixture();
    const dependent = schema.nodes[1];
    if (dependent.category !== "field") throw new Error("Expected field");
    dependent.validation = [{ id: "required", type: "required" }];
    const hidden = renderToStaticMarkup(createElement(FormRenderer, { schema, values: { status: "no", dependent: "" } }));
    const visible = renderToStaticMarkup(createElement(FormRenderer, { schema, values: { status: "yes", dependent: "" } }));
    expect(hidden).not.toContain('name="dependent"');
    expect(visible).toContain('name="dependent"');
    expect(visible).toContain('required=""');
  });
});
