import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, validateSchema, updateNode, duplicateNode } from "../src/index";
import { evaluateCalculations, evaluateExpression } from "../src/core/calculations";
import { getInitialValues } from "../src/renderer/utils/getInitialValues";

describe("safe calculations", () => {
  const registry = createDefaultRegistry();
  it("evaluates chained calculations in dependency order", () => {
    const amount = createNodeFromRegistry(registry, "number", { fieldName: "amount" });
    const subtotal = createNodeFromRegistry(registry, "calculated", { fieldName: "subtotal" });
    const total = createNodeFromRegistry(registry, "calculated", { fieldName: "total" });
    if (subtotal.category !== "field" || total.category !== "field") throw new Error("Expected fields");
    subtotal.calculation = { expression: { type: "operation", operator: "multiply", operands: [
      { type: "field", field: { scope: "root", fieldName: "amount" } }, { type: "literal", value: 2 }] } };
    total.calculation = { expression: { type: "operation", operator: "add", operands: [
      { type: "field", field: { scope: "root", fieldName: "subtotal" } }, { type: "literal", value: 5 }] } };
    const schema = { ...createSchema(), nodes: [amount, total, subtotal] };
    expect(validateSchema(schema).valid).toBe(true);
    expect(evaluateCalculations(schema, { amount: 10, subtotal: 999, total: 999 }).values)
      .toMatchObject({ subtotal: 20, total: 25 });
    expect(getInitialValues(schema, { amount: 3, total: 200 }).total).toBe(11);
  });

  it("reports cycles and division by zero without retaining stale values", () => {
    const a = createNodeFromRegistry(registry, "calculated", { fieldName: "a" });
    const b = createNodeFromRegistry(registry, "calculated", { fieldName: "b" });
    if (a.category !== "field" || b.category !== "field") throw new Error("Expected fields");
    a.calculation = { expression: { type: "field", field: { scope: "root", fieldName: "b" } } };
    b.calculation = { expression: { type: "field", field: { scope: "root", fieldName: "a" } } };
    const schema = { ...createSchema(), nodes: [a, b] };
    expect(validateSchema(schema).errors.some((issue) => issue.message.includes("Circular"))).toBe(true);
    const result = evaluateCalculations(schema, { a: 5, b: 6 });
    expect(result.values).toMatchObject({ a: null, b: null });
    expect(Object.keys(result.errors)).toEqual(["b", "a"]);
    expect(() => evaluateExpression({ type: "operation", operator: "divide", operands: [
      { type: "literal", value: 1 }, { type: "literal", value: 0 }] }, {})).toThrow(/zero/);
  });

  it("aggregates numeric repeater records", () => {
    const expression = { type: "aggregate" as const, name: "sum" as const,
      collection: "items", fieldName: "price" };
    expect(evaluateExpression(expression, { items: [{ price: 10 }, { price: 12 }] })).toBe(22);
  });

  it("recalculates record subtotals before aggregating invoice totals", () => {
    const repeater = createNodeFromRegistry(registry, "repeater", { fieldName: "items" });
    const quantity = createNodeFromRegistry(registry, "number", { fieldName: "quantity" });
    const unitPrice = createNodeFromRegistry(registry, "number", { fieldName: "unit_price" });
    const subtotal = createNodeFromRegistry(registry, "calculated", { fieldName: "subtotal" });
    const total = createNodeFromRegistry(registry, "calculated", { fieldName: "total" });
    if (subtotal.category !== "field" || total.category !== "field") throw new Error("Expected fields");
    subtotal.calculation = { expression: { type: "operation", operator: "multiply", operands: [
      { type: "field", field: { scope: "record", fieldName: "quantity" } },
      { type: "field", field: { scope: "record", fieldName: "unit_price" } },
    ] } };
    total.calculation = { expression: { type: "aggregate", name: "sum", collection: "items", fieldName: "subtotal" } };
    repeater.children = [quantity, unitPrice, subtotal];
    const schema = { ...createSchema(), nodes: [repeater, total] };
    expect(validateSchema(schema).valid).toBe(true);
    const result = evaluateCalculations(schema, { items: [
      { quantity: 2, unit_price: 500, subtotal: 0 }, { quantity: 3, unit_price: 200, subtotal: 0 },
    ], total: 0 });
    expect(result.values.items).toEqual([
      { quantity: 2, unit_price: 500, subtotal: 1000 }, { quantity: 3, unit_price: 200, subtotal: 600 },
    ]);
    expect(result.values.total).toBe(1600);
  });

  it("updates formula references when a field is renamed", () => {
    const amount = createNodeFromRegistry(registry, "number", { fieldName: "amount" });
    const total = createNodeFromRegistry(registry, "calculated", { fieldName: "total" });
    if (total.category !== "field") throw new Error("Expected field");
    total.calculation = { expression: { type: "field", field: { scope: "root", fieldName: "amount" } } };
    const schema = { ...createSchema(), nodes: [amount, total] };
    const renamed = updateNode(schema, amount.id, { fieldName: "price" });
    expect(evaluateCalculations(renamed, { price: 8 }).values.total).toBe(8);
    expect(validateSchema(renamed).valid).toBe(true);
    const duplicated = duplicateNode(renamed, total.id, undefined, registry);
    expect(validateSchema(duplicated.schema).valid).toBe(true);
  });
});
