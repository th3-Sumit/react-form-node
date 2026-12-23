import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry } from "../src/core/registry";
import { createSchema } from "../src/core/schema";
import { duplicateNode, updateNode } from "../src/core/engine";
import { assignReadableKeys, fieldKeyFromLabel, isLabelDerivedKey, uniqueFieldKey } from "../src/builder/utils/fieldKeys";
import { formatDateValue } from "../src/components/shared/formatDateValue";

describe("field presentation and keys", () => {
  const registry = createDefaultRegistry();

  it("uses label based keys, adds numeric suffixes, and permits manual renaming", () => {
    const first = createNodeFromRegistry(registry, "text", { fieldName: fieldKeyFromLabel("First Name") });
    const schema = { ...createSchema(), nodes: [first] };
    expect(first.category === "field" && first.fieldName).toBe("first_name");
    expect(uniqueFieldKey(schema, "First Name")).toBe("first_name1");
    expect(isLabelDerivedKey("first_name1", "First Name")).toBe(true);
    expect(isLabelDerivedKey("customer_name", "First Name")).toBe(false);
    const renamed = updateNode(schema, first.id, { fieldName: "customer_name" });
    expect(renamed.nodes[0].category === "field" && renamed.nodes[0].fieldName).toBe("customer_name");
    const copied = duplicateNode(schema, first.id);
    expect(copied.node.category === "field" && copied.node.fieldName).toBe("first_name1");
    const copiedAgain = duplicateNode(copied.schema, first.id);
    expect(copiedAgain.node.category === "field" && copiedAgain.node.fieldName).toBe("first_name2");
  });

  it("lets a small source image fill its styled container", () => {
    const definition = registry.get("image")!;
    const node = createNodeFromRegistry(registry, "image", { props: { src: "https://example.com/small.png" } });
    const html = renderToStaticMarkup(createElement(definition.component, {
      node, mode: "renderer", styles: { root: { width: "100%" } },
    }));
    expect(html).toMatch(/<img[^>]+width:100%/);
    expect(html).toMatch(/<img[^>]+height:auto/);
  });

  it("gives address children readable unique keys when inserted in a form", () => {
    const existing = createNodeFromRegistry(registry, "text", { fieldName: "address_line_1" });
    const schema = { ...createSchema(), nodes: [existing] };
    const address = assignReadableKeys(schema, createNodeFromRegistry(registry, "address"));
    expect(address.children?.map((node) => node.category === "field" ? node.fieldName : "")).toEqual([
      "address_line_11", "address_line_2", "city", "state_province", "country", "postal_pin_code",
    ]);
  });

  it("formats date displays without changing their ISO values", () => {
    expect(formatDateValue("2026-12-18", "dd/mm/yyyy")).toBe("18/12/2026");
    expect(formatDateValue("2026-12-18T09:30", "mm/dd/yyyy")).toBe("12/18/2026 09:30");
    expect(formatDateValue("invalid", "dd/mm/yyyy")).toBe("invalid");
  });
});
