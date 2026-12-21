import { describe, expect, it } from "vitest";
import { createDefaultRegistry, createNodeFromRegistry, createSchema, duplicateNode, validateSchema } from "../src/index";
import { mapGoogleAddress } from "../src/components/layouts/Address";

describe("address group", () => {
  it("creates six editable fields with unique names and validation", () => {
    const registry = createDefaultRegistry();
    const address = createNodeFromRegistry(registry, "address", { id: "shipping" });
    expect(address.category).toBe("layout");
    expect(address.children?.map((child) => child.props.addressPart)).toEqual([
      "line1", "line2", "city", "state", "country", "postalCode",
    ]);
    expect(new Set(address.children?.map((child) => child.category === "field" && child.fieldName)).size).toBe(6);
    const schema = createSchema();
    schema.nodes = [address];
    expect(validateSchema(schema).valid).toBe(true);
    const copy = duplicateNode(schema, address.id, undefined, registry);
    expect(validateSchema(copy.schema).valid).toBe(true);
    expect(copy.node.children?.[0].category === "field" && copy.node.children[0].fieldName).not.toBe(
      address.children?.[0].category === "field" && address.children[0].fieldName,
    );
  });

  it("maps international address components while leaving line 2 for manual entry", () => {
    expect(mapGoogleAddress([
      { types: ["street_number"], longText: "10", shortText: "10" },
      { types: ["route"], longText: "Main Street", shortText: "Main St" },
      { types: ["postal_town"], longText: "London", shortText: "London" },
      { types: ["country"], longText: "United Kingdom", shortText: "GB" },
      { types: ["postal_code"], longText: "SW1A 1AA", shortText: "SW1A 1AA" },
    ])).toEqual({ line1: "10 Main Street", city: "London", country: "United Kingdom", postalCode: "SW1A 1AA" });
  });
});
