import { describe, expect, it } from "vitest";
import { addNode, createDefaultRegistry, createNodeFromRegistry, createSchema, duplicateNode, validateSchema } from "../src/index";
import { getInitialValues } from "../src/renderer/utils/getInitialValues";
import { getSubmissionValues } from "../src/renderer/utils/getSubmissionValues";
import { createDefaultValidationRegistry } from "../src/core/validation";
import { validateRepeaters } from "../src/core/validation/validateRepeaters";
import { resolveFormState } from "../src/core/runtime";

describe("repeatable groups", () => {
  const registry = createDefaultRegistry();

  it("isolates collection names when created and duplicated", () => {
    const first = createNodeFromRegistry(registry, "repeater");
    const second = createNodeFromRegistry(registry, "repeater");
    expect(first.props.fieldName).not.toBe(second.props.fieldName);
    const schema = addNode(addNode(createSchema(), first), second);
    const copy = duplicateNode(schema, first.id, undefined, registry);
    expect(copy.node.props.fieldName).not.toBe(first.props.fieldName);
    expect(validateSchema(copy.schema).valid).toBe(true);
  });

  it("initializes record arrays and submits their values without flat child fields", () => {
    const repeater = createNodeFromRegistry(registry, "repeater", { fieldName: "education" });
    const field = createNodeFromRegistry(registry, "text", { fieldName: "degree" });
    const schema = addNode(addNode(createSchema(), repeater), field, { parentId: repeater.id });
    expect(validateSchema(schema).valid).toBe(true);
    const initial = getInitialValues(schema);
    expect(initial).toEqual({ education: [{ degree: "" }] });
    const values = { education: [{ degree: "BSc" }, { degree: "MSc" }] };
    expect(getSubmissionValues(schema, values)).toEqual(values);
  });

  it("validates each record using an addressed field name", () => {
    const repeater = createNodeFromRegistry(registry, "repeater", { fieldName: "education",
      props: { minItems: 1, maxItems: 3, initialItems: 1 } });
    const field = createNodeFromRegistry(registry, "text", { fieldName: "degree" });
    if (field.category !== "field") throw new Error("Expected a field");
    field.validation = [{ id: "required-degree", type: "required" }];
    const schema = addNode(addNode(createSchema(), repeater), field, { parentId: repeater.id });
    const values = { education: [{ degree: "" }] };
    const result = validateRepeaters(schema, values, createDefaultValidationRegistry(), {
      runtime: resolveFormState(schema, values), device: "mobile", components: registry,
    });
    expect(result.errors["education[0].degree"]).toBeTruthy();
    expect(result.errors.degree).toBeUndefined();
  });

  it("submits only eligible child fields from each record", () => {
    const repeater = createNodeFromRegistry(registry, "repeater", { fieldName: "education" });
    const degree = createNodeFromRegistry(registry, "text", { fieldName: "degree" });
    const secret = createNodeFromRegistry(registry, "text", { fieldName: "secret" });
    secret.conditions = [{ id: "visible-secret", effect: "show", when: { logic: "and",
      conditions: [{ field: "degree", operator: "equals", value: "PhD" }] } }];
    const disabled = createNodeFromRegistry(registry, "text", { fieldName: "disabled" });
    disabled.disabled = true;
    const schema = addNode(addNode(addNode(addNode(createSchema(), repeater), degree,
      { parentId: repeater.id }), secret, { parentId: repeater.id }), disabled, { parentId: repeater.id });
    const values = { education: [
      { degree: "BSc", secret: "private", disabled: "old" },
      { degree: "PhD", secret: "public", disabled: "old" },
    ] };
    expect(getSubmissionValues(schema, values)).toEqual({ education: [
      { degree: "BSc" }, { degree: "PhD", secret: "public" },
    ] });
  });
});
