import { createNode, createSchema } from "./core/schema";

const schema = createSchema();
schema.name = "Phase 9 actions demo";
schema.nodes = [
  createNode({ id: "country", type: "select", category: "field", fieldName: "country",
    props: { label: "Country", options: [{ id: "us", label: "United States", value: "US" },
      { id: "ca", label: "Canada", value: "CA" }] },
    events: { change: [{ id: "load-cities", type: "custom", handler: "loadCities" }] } }),
  createNode({ id: "city", type: "select", category: "field", fieldName: "city",
    props: { label: "City", options: [] } }),
  createNode({ id: "notes", type: "text", category: "field", fieldName: "notes", props: { label: "Notes" } }),
  createNode({ id: "draft", type: "button", category: "action", props: { label: "Save draft", loadingLabel: "Saving…" },
    events: { click: [{ id: "save-draft", type: "custom", handler: "saveDraft" }] } }),
  createNode({ id: "submit", type: "button", category: "action", props: { label: "Submit", loadingLabel: "Submitting…" },
    events: { click: [{ id: "submit-form", type: "submit" }] } }),
];
export default schema;
