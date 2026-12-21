import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, validateSchema } from "../src/index";
import { resolveDataSourceParams, validateDataSourceOptions } from "../src/renderer/hooks/useDataSources";

describe("registered data sources", () => {
  it("resolves dependent parameters and waits for missing fields", () => {
    const source = { type: "registered" as const, name: "states", params: {
      country: { type: "field" as const, field: { scope: "root" as const, fieldName: "country" } },
      active: { type: "literal" as const, value: true },
    } };
    expect(resolveDataSourceParams(source, { country: "IN" })).toEqual({ params: { country: "IN", active: true }, ready: true });
    expect(resolveDataSourceParams(source, { country: "" }).ready).toBe(false);
    const recordSource = { type: "registered" as const, name: "courses", params: {
      school: { type: "field" as const, field: { scope: "record" as const, fieldName: "school" } },
    } };
    expect(resolveDataSourceParams(recordSource, { school: "root" }, { school: "record" }).params.school)
      .toBe("record");
  });
  it("rejects malformed loader responses", () => {
    expect(validateDataSourceOptions([{ id: "one", label: "One", value: 1 }])).toHaveLength(1);
    expect(() => validateDataSourceOptions([{ id: "one", label: "One", value: 1 },
      { id: "one", label: "Duplicate", value: 2 }])).toThrow();
    expect(() => validateDataSourceOptions([{ id: "x", label: "X", value: { unsafe: true } }])).toThrow();
  });
  it("checks schema references before a loader can run", () => {
    const field = createNodeFromRegistry(createDefaultRegistry(), "select", { fieldName: "state" });
    if (field.category !== "field") throw new Error("Expected field");
    field.dataSource = { type: "registered", name: "states", params: { country: {
      type: "field", field: { scope: "root", fieldName: "missing" } } } };
    expect(validateSchema({ ...createSchema(), nodes: [field] }).valid).toBe(false);
  });
});
