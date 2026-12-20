import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, addNode } from "../src/index";
import { createFieldLookup, evaluateCondition, evaluateConditionGroup, resolveConditionalState } from "../src/core/conditions";
import { resolveFormState } from "../src/core/runtime";
import type { ConditionGroup, ConditionalRule } from "../src/types";

const registry = createDefaultRegistry();
const source = createNodeFromRegistry(registry, "number");
if (source.category !== "field") throw new Error("Expected field");
source.fieldName = "age";
const target = createNodeFromRegistry(registry, "text");
if (target.category !== "field") throw new Error("Expected field");
target.fieldName = "guardian";
const schema = addNode(addNode(createSchema(), source), target);
const when: ConditionGroup = { logic: "and", conditions: [{ field: "age", operator: "lessThan", value: 18 }] };
const conditional = (effect: ConditionalRule["effect"], condition = when): ConditionalRule =>
  ({ id: `rule-${effect}`, effect, when: condition });

describe("conditional engine", () => {
  it("evaluates typed comparisons and nested AND/OR groups", () => {
    const fields = createFieldLookup(schema);
    expect(evaluateCondition({ field: "age", operator: "equals", value: "12" }, { age: 12 }, fields).matches).toBe(false);
    expect(evaluateCondition({ field: "age", operator: "lessThan", value: 18 }, { age: 12 }, fields).matches).toBe(true);
    expect(evaluateCondition({ field: "age", operator: "lessThan", value: 18 }, { age: null }, fields)).toEqual({ matches: false, diagnostics: [] });
    const nested: ConditionGroup = { logic: "or", conditions: [when, { logic: "and", conditions: [{ field: "age", operator: "equals", value: 21 }] }] };
    expect(evaluateConditionGroup(nested, { age: 21 }, fields).matches).toBe(true);
    expect(evaluateConditionGroup(nested, { age: 30 }, fields).matches).toBe(false);
  });

  it("does not turn invalid negative conditions into matches", () => {
    const result = evaluateCondition({ field: "missing", operator: "notEquals", value: 1 }, {}, createFieldLookup(schema));
    expect(result.matches).toBe(false);
    expect(result.diagnostics).toHaveLength(1);
  });

  it("applies hide, disable, and optional precedence", () => {
    const copy = { ...target, validation: [{ id: "required", type: "required" }], conditions: [
      conditional("show"), conditional("hide"), conditional("require"), conditional("optional"),
    ] };
    const fields = createFieldLookup(schema);
    const state = resolveConditionalState(copy, { age: 12 }, fields);
    expect(state.visible).toBe(false);
    expect(state.required).toBe(false);
    const runtime = resolveFormState({ ...schema, nodes: [source, copy] }, { age: 12 }, { components: registry });
    expect(runtime.nodes.get(copy.id)?.hidden).toBe(true);
    expect(runtime.nodes.get(copy.id)?.shouldSubmit).toBe(false);
  });
});
