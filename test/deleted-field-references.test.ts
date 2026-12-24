import { describe, expect, it } from "vitest";
import { createNode, createSchema, removeNode } from "../src/index";
import { getDeletedFieldReferences } from "../src/core/engine/fieldReferences";

describe("deleted field references", () => {
  it("reports the owner and exact setting that blocks deletion", () => {
    const schema = createSchema();
    schema.nodes = [
      createNode({ id: "source", type: "text", category: "field", fieldName: "institute_name" }),
      createNode({ id: "dependent", type: "text", category: "field", fieldName: "confirmation",
        conditions: [{ id: "visible", effect: "show", when: { logic: "and", conditions: [
          { field: "institute_name", operator: "equals", value: "A" },
        ] } }],
        validation: [{ id: "match", type: "matchesField", value: "institute_name" }],
        events: { change: [{ id: "copy", type: "setValue", payload: { fieldName: "institute_name", value: "A" } }] },
      }),
    ];
    schema.events = { submit: [{ id: "clear", type: "clearValue", payload: { fieldName: "institute_name" } }] };

    expect(getDeletedFieldReferences(schema, "source")).toMatchObject([
      { nodeId: null, section: "actions", detail: "submit event · action 1 (clearValue)", fieldName: "institute_name" },
      { nodeId: "dependent", section: "conditions", detail: "Rule 1", fieldName: "institute_name" },
      { nodeId: "dependent", section: "actions", detail: "change event · action 1 (setValue)", fieldName: "institute_name" },
      { nodeId: "dependent", section: "validation", detail: "Rule 1 (matches field)", fieldName: "institute_name" },
    ]);
    expect(() => removeNode(schema, "source")).toThrow(/reference/);
  });

  it("allows deleting a section whose only references are inside that section", () => {
    const schema = createSchema();
    schema.nodes = [createNode({ id: "section", type: "section", category: "layout", children: [
      createNode({ id: "source", type: "text", category: "field", fieldName: "source" }),
      createNode({ id: "dependent", type: "text", category: "field", fieldName: "dependent",
        conditions: [{ id: "visible", effect: "show", when: { logic: "and", conditions: [
          { field: "source", operator: "equals", value: "A" },
        ] } }],
      }),
    ] })];

    expect(getDeletedFieldReferences(schema, "section")).toEqual([]);
    expect(removeNode(schema, "section").nodes).toEqual([]);
  });
});
