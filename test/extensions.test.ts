import { describe, expect, it } from "vitest";
import { createExtensions, definePlugin, ExtensionResolutionError } from "../src/core/extensions";
import { createPropertyControlRegistry, isSafePropertyValue } from "../src/builder/propertyControls";
import { evaluateExpression } from "../src/core/calculations";
import { validateSchema } from "../src/core/schema";
import { createDefaultRegistry, createNodeFromRegistry } from "../src/core/registry";
import { createSchema } from "../src/core/schema";
import { evaluateCondition } from "../src/core/conditions";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { FormRenderer } from "../src/renderer";
import type { NodeComponentProps } from "../src/core/registry";

describe("trusted extensions", () => {
  const component = { type: "acme:currency", category: "field" as const, label: "Currency",
    component: () => null, defaultProps: { label: "Amount" }, defaultValue: null };

  it("orders dependencies and keeps instances isolated", () => {
    const base = definePlugin({ id: "base", components: [component] });
    const dependent = definePlugin({ id: "dependent", requires: ["base"] });
    const first = createExtensions({ plugins: [dependent, base] });
    const second = createExtensions();
    expect(first.pluginOrder).toEqual(["base", "dependent"]);
    expect(first.components.has("acme:currency")).toBe(true);
    expect(second.components.has("acme:currency")).toBe(false);
  });

  it("reports missing, cyclic and conflicting extensions", () => {
    expect(() => createExtensions({ plugins: [{ id: "dependent", requires: ["missing"] }] }))
      .toThrow(ExtensionResolutionError);
    expect(() => createExtensions({ plugins: [{ id: "a", requires: ["b"] }, { id: "b", requires: ["a"] }] }))
      .toThrow(/cycle/);
    expect(() => createExtensions({ components: [component, component] })).toThrow(/already registered/);
  });

  it("rejects invalid custom property values", () => {
    const controls = createPropertyControlRegistry([{ type: "acme:gradient", component: () => null }]);
    expect(controls.get("acme:gradient")).toBeTruthy();
    expect(isSafePropertyValue({ colors: ["red", "blue"] })).toBe(true);
    expect(isSafePropertyValue({ unsafe: () => null })).toBe(false);
    expect(isSafePropertyValue({ count: Infinity })).toBe(false);
  });

  it("evaluates explicitly registered numeric functions", () => {
    const extensions = createExtensions({ calculationFunctions: [{ name: "acme:gst", label: "GST",
      minArgs: 2, maxArgs: 2, evaluate: ([amount, rate]) => amount * rate / 100 }] });
    const expression = { type: "function" as const, name: "acme:gst", args: [
      { type: "literal" as const, value: 100 }, { type: "literal" as const, value: 18 },
    ] };
    expect(evaluateExpression(expression, {}, 0, { count: 0 }, undefined, extensions.calculationFunctions)).toBe(18);
    expect(() => evaluateExpression(expression, {})).toThrow(/Unknown function/);
    const field = createNodeFromRegistry(createDefaultRegistry(), "calculated", { fieldName: "tax" });
    if (field.category !== "field") throw new Error("Expected field");
    field.calculation = { expression };
    expect(validateSchema({ ...createSchema(), nodes: [field] }).valid).toBe(true);
  });

  it("uses per-instance condition operators and fails closed when missing", () => {
    const field = createNodeFromRegistry(createDefaultRegistry(), "text", { fieldName: "code" });
    if (field.category !== "field") throw new Error("Expected field");
    const fields = new Map([["code", field]]);
    const condition = { field: "code", operator: "acme:prefix", value: "RFN" };
    const extensions = createExtensions({ conditionOperators: [{ type: "acme:prefix", label: "Has prefix",
      requiresValue: true, evaluate: (actual, expected) => typeof actual === "string" &&
        typeof expected === "string" && actual.startsWith(expected) }] });
    expect(evaluateCondition(condition, { code: "RFN-123" }, fields, "condition", extensions.conditionOperators).matches).toBe(true);
    expect(evaluateCondition(condition, { code: "RFN-123" }, fields).matches).toBe(false);
  });

  it("renders a plugin field and applies its validation rule", () => {
    const Currency = ({ node, value }: NodeComponentProps) =>
      createElement("output", { "data-field": node.type }, String(value ?? ""));
    const extensions = createExtensions({ plugins: [definePlugin({ id: "acme", components: [
      { ...component, component: Currency },
    ], validators: [{ type: "acme:positive", label: "Positive amount", validate: ({ value }) =>
      typeof value === "number" && value > 0 ? undefined : "Enter a positive amount" }] })] });
    const node = createNodeFromRegistry(extensions.components, "acme:currency", { fieldName: "amount" });
    if (node.category !== "field") throw new Error("Expected field");
    node.validation = [{ id: "positive", type: "acme:positive" }];
    const schema = { ...createSchema(), nodes: [node] };
    expect(extensions.validators.get("acme:positive")).toBeTruthy();
    const html = renderToString(createElement(FormRenderer, {
      schema, extensions, defaultValues: { amount: 25 },
    }));
    expect(html).toContain('data-field="acme:currency"');
    expect(html).toContain("25");
  });
});
