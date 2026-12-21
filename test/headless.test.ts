import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BuilderRoot, useBuilderState } from "../src/builder";
import { FormRoot, useField } from "../src/renderer";
import { createDefaultRegistry, createNodeFromRegistry } from "../src/core/registry";
import { createSchema } from "../src/core/schema";
import { isComponentAvailable, restrictedNodes } from "../src/builder/config";

describe("headless providers and builder configuration", () => {
  const registry = createDefaultRegistry();
  const name = createNodeFromRegistry(registry, "text", { fieldName: "name" });
  const schema = { ...createSchema(), nodes: [name] };

  it("exposes the standard builder state without default editor markup", () => {
    const Probe = () => createElement("span", null, useBuilderState().schema.name);
    const html = renderToString(createElement(BuilderRoot, { initialSchema: schema }, createElement(Probe)));
    expect(html).toContain(schema.name);
    expect(html).not.toContain("rfn-builder-layout");
  });

  it("binds a field through the standard form runtime", () => {
    const Probe = () => {
      const field = useField("name");
      return createElement("span", null, String(field.value));
    };
    const html = renderToString(createElement(FormRoot, { schema, defaultValues: { name: "Ada" } }, createElement(Probe)));
    expect(html).toContain("Ada");
  });

  it("filters new components without deleting restricted existing nodes", () => {
    const config = { components: { include: ["email"] } };
    expect(isComponentAvailable("text", config)).toBe(false);
    expect(isComponentAvailable("email", config)).toBe(true);
    expect(restrictedNodes(schema, config).map((node) => node.type)).toEqual(["text"]);
  });
});
