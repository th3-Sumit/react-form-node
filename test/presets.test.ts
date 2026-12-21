import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, validateSchema } from "../src/index";
import { applyPreset, createBuiltinPresets, createPresetRegistry } from "../src/core/presets";
import { flattenNodes } from "../src/core/engine";

describe("component presets", () => {
  const registry = createDefaultRegistry();
  it("inserts independent copies with conflict-free field names", () => {
    const preset = createBuiltinPresets()[0];
    const once = applyPreset(createSchema(), preset, {}, registry);
    const twice = applyPreset(once, preset, {}, registry);
    expect(validateSchema(twice).valid).toBe(true);
    const fields = flattenNodes(twice).filter(({ node }) => node.category === "field")
      .map(({ node }) => node.category === "field" ? node.fieldName : "");
    expect(new Set(fields).size).toBe(2);
    expect(new Set(twice.nodes.map((node) => node.id)).size).toBe(2);
  });
  it("rejects structurally invalid destinations", () => {
    const tabs = createNodeFromRegistry(registry, "tabs");
    const schema = { ...createSchema(), nodes: [tabs] };
    expect(() => applyPreset(schema, createBuiltinPresets()[0], { parentId: tabs.id }, registry)).toThrow();
  });
  it("isolates registered presets", () => {
    const preset = createBuiltinPresets()[0];
    const list = createPresetRegistry([preset]);
    list.get(preset.id)!.name = "Changed";
    expect(list.get(preset.id)?.name).toBe(preset.name);
  });
});
