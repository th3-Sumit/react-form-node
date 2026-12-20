import { describe, expect, it } from "vitest";
import { createSchema, updateFormSchema } from "../src/core/schema";
import { createDefaultRegistry, createNodeFromRegistry } from "../src/core/registry";
import { DEFAULT_FORM_THEME, resolveFormTheme, resolveFormStyles, resolveNodeStyles } from "../src/core/theme";
import { builderReducer } from "../src/builder/store/builderReducer";
import { createInitialBuilderState } from "../src/builder/store/initialState";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FormRenderer } from "../src/renderer/FormRenderer";

describe("form theme", () => {
  const registry = createDefaultRegistry();

  it("uses defaults and preserves zero values", () => {
    expect(resolveFormTheme()).toEqual(DEFAULT_FORM_THEME);
    expect(resolveFormTheme({ borderRadius: 0, primaryColor: "#2563eb" })).toMatchObject({
      borderRadius: 0,
      primaryColor: "#2563eb",
      backgroundColor: "#ffffff",
    });
  });

  it("applies form layout overrides without losing defaults when cleared", () => {
    const schema = createSchema({ settings: { styles: { maxWidth: "800px", gap: undefined } } });
    expect(resolveFormStyles(schema.settings)).toMatchObject({ maxWidth: "800px", gap: 16, padding: 24 });
  });

  it("lets theme override registry defaults and node styles override theme", () => {
    const node = createNodeFromRegistry(registry, "button");
    expect(node.styles).toEqual({});
    expect(resolveNodeStyles(node, registry.get("button"), { primaryColor: "#2563eb" }).root?.backgroundColor).toBe("#2563eb");
    node.styles = { root: { backgroundColor: "#9333ea" } };
    expect(resolveNodeStyles(node, registry.get("button"), { primaryColor: "#2563eb" }).root?.backgroundColor).toBe("#9333ea");
  });

  it("applies theme to field slots", () => {
    const node = createNodeFromRegistry(registry, "email");
    expect(resolveNodeStyles(node, registry.get("email"), { borderRadius: 12, borderColor: "#2563eb" }).slots?.input).toMatchObject({
      borderRadius: 12,
      borderColor: "#2563eb",
    });
  });

  it("updates settings immutably and supports the shared undo history", () => {
    const schema = createSchema({ settings: { theme: { borderRadius: 12 } } });
    const updated = updateFormSchema(schema, { settings: { theme: { primaryColor: "#2563eb" } } });
    expect(updated.settings.theme).toMatchObject({ borderRadius: 12, primaryColor: "#2563eb" });
    expect(schema.settings.theme?.primaryColor).toBeUndefined();
    const state = builderReducer(createInitialBuilderState(schema), { type: "SET_SCHEMA", payload: { schema: updated, historyLimit: 50 } });
    expect(builderReducer(state, { type: "UNDO" }).schema).toEqual(schema);
  });

  it("renders form and node theme styles in the standalone renderer", () => {
    const schema = createSchema({ settings: { theme: { primaryColor: "#2563eb", backgroundColor: "#f8fafc" }, styles: { padding: 32 } } });
    schema.nodes = [createNodeFromRegistry(registry, "button")];
    const markup = renderToStaticMarkup(createElement(FormRenderer, { schema }));
    expect(markup).toContain("background-color:#f8fafc");
    expect(markup).toContain("padding:32px");
    expect(markup).toContain("background-color:#2563eb");
  });
});
