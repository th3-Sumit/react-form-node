import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, addNode } from "../src/index";
import { createDefaultValidationRegistry, validateField, validateForm } from "../src/core/validation";
import type { FieldNode, ValidationRule } from "../src/types";

const components = createDefaultRegistry();
const validators = createDefaultValidationRegistry();
const rule = (type: string, value?: ValidationRule["value"]): ValidationRule => ({ id: `rule-${type}`, type, value });
const field = (type: string, validation: ValidationRule[]): FieldNode => {
  const node = createNodeFromRegistry(components, type);
  if (node.category !== "field") throw new Error("Expected field");
  return { ...node, validation };
};

describe("validation engine", () => {
  it("registers independent built-in validators", () => {
    expect(validators.getAll().length).toBeGreaterThan(25);
    expect(validators.clone().getAll().length).toBe(validators.getAll().length);
    expect(() => validators.register(validators.get("required")!)).toThrow();
  });

  it("handles required values by field contract", () => {
    const cases: [string, unknown, boolean][] = [
      ["text", "   ", false], ["number", 0, true], ["checkbox", false, false],
      ["switch", true, true], ["multiSelect", [], false],
      ["dateRange", { start: "2026-01-01", end: "" }, false],
      ["file", null, false],
    ];
    for (const [type, value, valid] of cases) {
      const node = field(type, [rule("required")]);
      const schema = addNode(createSchema(), node);
      expect(validateField(node, value as never, { [node.fieldName]: value as never }, schema, validators,
        { components }).valid).toBe(valid);
    }
  });

  it("checks strict dates, numbers, typed options, and cross-field values", () => {
    const date = field("date", [rule("date")]);
    expect(validateField(date, "2026-02-30", {}, addNode(createSchema(), date), validators, { components }).valid).toBe(false);
    const number = field("number", [rule("min", 0), rule("integer")]);
    expect(validateField(number, 0, {}, addNode(createSchema(), number), validators, { components }).valid).toBe(true);
    expect(validateField(number, "0", {}, addNode(createSchema(), number), validators, { components }).valid).toBe(false);
    const select = field("select", [rule("allowedOption")]);
    expect(validateField(select, 1, {}, addNode(createSchema(), select), validators, { components }).valid).toBe(false);
    const match = field("text", [rule("matchesField", "other")]);
    const other = field("text", []);
    other.fieldName = "other";
    const schema = addNode(addNode(createSchema(), other), match);
    expect(validateField(match, "same", { other: "same" }, schema, validators, { components }).valid).toBe(true);
    expect(validateField(match, "same", { other: "different" }, schema, validators, { components }).valid).toBe(false);
  });

  it("reports missing custom validators and invalid patterns as configuration issues", () => {
    const custom = field("text", [rule("custom", "missing")]);
    const result = validateForm(addNode(createSchema(), custom), { [custom.fieldName]: "hello" }, validators, { components });
    expect(result.valid).toBe(false);
    expect(result.issues[0].kind).toBe("configuration");
    const pattern = field("text", [rule("pattern", "^(a+)+$")]);
    expect(validateField(pattern, "aaaa", {}, addNode(createSchema(), pattern), validators, { components }).issues[0].kind).toBe("configuration");
  });
});
