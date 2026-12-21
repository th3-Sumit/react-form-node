import { describe, expect, it } from "vitest";
import { createSchema } from "../src/index";
import { parseFormSchemaJson, serializeFormSchema } from "../src/core/schema";

describe("schema import and export", () => {
  it("round trips a valid form", () => {
    const schema = createSchema();
    expect(parseFormSchemaJson(serializeFormSchema(schema))).toEqual(schema);
  });
  it("rejects unsafe keys and oversized imports", () => {
    const schema = createSchema();
    const json = serializeFormSchema(schema).replace('"nodes": []', '"__proto__": { "polluted": true }, "nodes": []');
    expect(() => parseFormSchemaJson(json)).toThrow();
    expect(() => parseFormSchemaJson(" ".repeat(2_000_001))).toThrow(/large/);
  });
});
