import { describe, expect, it } from "vitest";
import { createNode, createSchema } from "../src/index";
import { getInitialValues } from "../src/renderer/utils/getInitialValues";
import { getSubmissionValues } from "../src/renderer/utils/getSubmissionValues";

const schema = createSchema();
schema.nodes = [
  createNode({
    id: "section",
    type: "section",
    category: "layout",
    children: [
      createNode({
        id: "name",
        type: "text",
        category: "field",
        fieldName: "name",
        defaultValue: "Guest",
      }),
      createNode({
        id: "secret",
        type: "text",
        category: "field",
        fieldName: "secret",
        defaultValue: "hidden",
        hidden: true,
      }),
    ],
  }),
];

describe("renderer values", () => {
  it("uses schema defaults and allows supplied values to override them", () => {
    expect(getInitialValues(schema)).toEqual({ name: "Guest", secret: "hidden" });
    expect(getInitialValues(schema, { name: "Ada" })).toEqual({
      name: "Ada",
      secret: "hidden",
    });
  });

  it("excludes hidden fields from submitted values", () => {
    expect(getSubmissionValues(schema, { name: "Ada", secret: "private" })).toEqual({
      name: "Ada",
    });
  });
});
