import { describe, expect, it } from "vitest";
import { createNode, createSchema, parseFormSchemaJson } from "../src/core/schema";
import { createInitialBuilderState } from "../src/builder/store/initialState";

describe("form import", () => {
  it("starts with an empty editor", () => {
    expect(createInitialBuilderState().schema.nodes).toEqual([]);
  });

  it("accepts a saved schema with editable nodes", () => {
    const schema = createSchema({ name: "Imported form" });
    schema.nodes = [createNode({ type: "text", category: "field", fieldName: "name" })];
    expect(parseFormSchemaJson(JSON.stringify(schema))).toEqual(schema);
  });

  it("rejects malformed JSON and invalid schemas", () => {
    expect(() => parseFormSchemaJson("{")).toThrow("not valid JSON");
    expect(() => parseFormSchemaJson(JSON.stringify({ name: "Incomplete" }))).toThrow("Invalid form schema");
  });
});
