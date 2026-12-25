import { describe, expect, it } from "vitest";
import { createSchema, createDefaultRegistry, createNodeFromRegistry, addNode, duplicateNode, moveNode, removeNode, validateSchema } from "../src/index";
import { createInitialBuilderState } from "../src/builder/store/initialState";
import { builderReducer } from "../src/builder/store/builderReducer";
import { convertFormMode, getStepChangeDetails, getStepFields, getStepInfo, getSteps, getStepValues, resolveStepTarget } from "../src/core/steps";
import { resolveFormState } from "../src/core/runtime";
import { getEligibleSteps } from "../src/core/steps";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FormRenderer } from "../src/index";
import { getReviewEntries } from "../src/renderer/steps/review";

describe("multi-step forms", () => {
  const registry = createDefaultRegistry();

  it("converts without changing field identities and flattens on return", () => {
    const field = createNodeFromRegistry(registry, "text");
    const single = addNode(createSchema(), field);
    const multi = convertFormMode(single, "multiStep");
    expect(multi.settings.mode).toBe("multiStep");
    expect(getSteps(multi)).toHaveLength(1);
    expect(getSteps(multi)[0].children[0]).toEqual(field);
    expect(validateSchema(multi).valid).toBe(true);
    expect(convertFormMode(multi, "single").nodes).toEqual([field]);
  });

  it("rejects nested steps and root fields in multi-step mode", () => {
    const multi = convertFormMode(createSchema(), "multiStep");
    const field = createNodeFromRegistry(registry, "text");
    expect(() => addNode(multi, field)).toThrow();
    expect(() => addNode(multi, createNodeFromRegistry(registry, "step"), { parentId: multi.nodes[0].id })).toThrow();
    const nested = addNode(multi, field, { parentId: multi.nodes[0].id });
    expect(getStepFields(getSteps(nested)[0])).toEqual([field.category === "field" ? field.fieldName : ""]);
  });

  it("calculates eligible steps from conditional visibility", () => {
    const field = createNodeFromRegistry(registry, "text", { fieldName: "choice" });
    const multi = convertFormMode(addNode(createSchema(), field), "multiStep");
    const second = createNodeFromRegistry(registry, "step");
    second.conditions = [{ id: "show-second", effect: "show", when: { logic: "and",
      conditions: [{ field: "choice", operator: "equals", value: "yes" }] } }];
    const schema = addNode(multi, second);
    expect(getEligibleSteps(schema, resolveFormState(schema, { choice: "no" })).map((step) => step.id))
      .toEqual([multi.nodes[0].id]);
    expect(getEligibleSteps(schema, resolveFormState(schema, { choice: "yes" })).map((step) => step.id))
      .toEqual([multi.nodes[0].id, second.id]);
    expect(renderToStaticMarkup(createElement(FormRenderer, { schema, defaultValues: { choice: "yes" } }))).toContain("Next");
  });

  it("blocks unvisited jumps and handles boundaries", () => {
    const state = { activeStepId: "a", eligibleStepIds: ["a", "b", "c"], visitedStepIds: ["a"],
      completedStepIds: [], isNavigating: false };
    expect(resolveStepTarget(state, "c", "linear").status).toBe("blocked");
    expect(resolveStepTarget(state, "b", "linear").status).toBe("success");
    expect(resolveStepTarget(state, "c", "free").status).toBe("success");
    expect(resolveStepTarget(state, "missing", "free").status).toBe("not_found");
    expect(resolveStepTarget(state, "a", "free").status).toBe("boundary");
  });

  it("provides readable unique step keys and values for each step", () => {
    const first = createNodeFromRegistry(registry, "step", { props: { title: "Applicant Details" } });
    const second = createNodeFromRegistry(registry, "step", { props: { title: "Applicant Details" } });
    const name = createNodeFromRegistry(registry, "text", { fieldName: "first_name" });
    const city = createNodeFromRegistry(registry, "text", { fieldName: "city" });
    const base = createSchema({ settings: { mode: "multiStep" } });
    const schema = addNode(addNode(addNode(addNode(base, first), second), name, { parentId: first.id }),
      city, { parentId: second.id });
    const values = { first_name: "Ada", city: "London", unrelated: "ignored" };

    expect(getStepInfo(schema).map((step) => step.key)).toEqual(["applicant_details", "applicant_details1"]);
    expect(getStepValues(schema, values, first.id)).toEqual({ first_name: "Ada" });
    expect(getStepValues(schema, values, "applicant_details1")).toEqual({ city: "London" });
    expect(getStepChangeDetails(schema, values, second.id, first.id)).toMatchObject({
      step: { key: "applicant_details1" }, previousStep: { key: "applicant_details" },
      stepValues: { city: "London" }, previousStepValues: { first_name: "Ada" },
    });
  });

  it("applies configured progress and navigation button colors", () => {
    const first = createNodeFromRegistry(registry, "step", { props: { title: "First" } });
    const second = createNodeFromRegistry(registry, "step", { props: { title: "Second" } });
    const schema = addNode(addNode(createSchema({ settings: { mode: "multiStep" } }), first), second);
    schema.settings.multiStep = { progressVariant: "bar", theme: {
      progressColor: "#123456", progressTrackColor: "#abcdef",
      primaryColor: "#246810", primaryText: "#ffffff",
      buttonBackgroundColor: "#fedcba", buttonTextColor: "#111111",
    } };
    const html = renderToStaticMarkup(createElement(FormRenderer, { schema }));
    expect(html).toContain("background:#123456");
    expect(html).toContain("background:#abcdef");
    expect(html).toContain("background:#246810");
    schema.settings.multiStep.progressVariant = "stepper";
    const secondStepHtml = renderToStaticMarkup(createElement(FormRenderer, { schema, defaultStepId: second.id }));
    expect(secondStepHtml).toContain("background:#fedcba");
    expect(secondStepHtml).toContain("color:#111111");
    expect(secondStepHtml).toContain("background:#123456");
  });

  it("duplicates and reorders steps without losing their fields", () => {
    const field = createNodeFromRegistry(registry, "text", { fieldName: "student" });
    const multi = convertFormMode(addNode(createSchema(), field), "multiStep");
    const copied = duplicateNode(multi, multi.nodes[0].id, undefined, registry);
    expect(getSteps(copied.schema)).toHaveLength(2);
    expect(validateSchema(copied.schema).valid).toBe(true);
    const moved = moveNode(copied.schema, copied.node.id, { parentId: null, index: 0 }, registry);
    expect(getSteps(moved)[0].id).toBe(copied.node.id);
    expect(validateSchema(moved).valid).toBe(true);
  });

  it("keeps the active step after deleting its selected field", () => {
    const first = createNodeFromRegistry(registry, "step");
    const second = createNodeFromRegistry(registry, "step");
    const field = createNodeFromRegistry(registry, "text", { fieldName: "notes" });
    const schema = addNode(addNode(addNode(createSchema({ settings: { mode: "multiStep" } }), first), second),
      field, { parentId: second.id });
    const selected = builderReducer(createInitialBuilderState(schema), { type: "SELECT_NODE", payload: field.id });
    expect(selected.activeStepId).toBe(second.id);
    const afterDelete = builderReducer(selected, { type: "SET_SCHEMA", payload: {
      schema: removeNode(schema, field.id), historyLimit: 50,
    } });
    expect(afterDelete.selectedNodeId).toBeNull();
    expect(afterDelete.activeStepId).toBe(second.id);
  });

  it("formats review labels while omitting sensitive answers", () => {
    const password = createNodeFromRegistry(registry, "password", { fieldName: "secret" });
    const select = createNodeFromRegistry(registry, "select", { fieldName: "course",
      props: { options: [{ id: "one", label: "Science", value: "science" }] } });
    const multi = convertFormMode(addNode(addNode(createSchema(), password), select), "multiStep");
    const step = getSteps(multi)[0];
    const values = { secret: "top-secret", course: "science" };
    const entries = getReviewEntries(step, values, resolveFormState(multi, values));
    expect(entries.map((entry) => entry.value)).toEqual(["Science"]);
  });

  it("shows a labeled Edit action for each earlier step on the review page", () => {
    const details = createNodeFromRegistry(registry, "step", { props: { title: "Details" } });
    const review = createNodeFromRegistry(registry, "step", { props: { title: "Review", kind: "review" } });
    const name = createNodeFromRegistry(registry, "text", { fieldName: "name", props: { label: "Name" } });
    const schema = addNode(addNode(addNode(createSchema({ settings: { mode: "multiStep" } }), details), review),
      name, { parentId: details.id });
    const html = renderToStaticMarkup(createElement(FormRenderer, {
      schema, defaultStepId: review.id, defaultValues: { name: "Ada" },
    }));
    expect(html).toContain('aria-label="Edit Details"');
    expect(html).toContain("rfn-review-edit");
    expect(html).toContain("Ada");
    expect(resolveStepTarget({ activeStepId: review.id, eligibleStepIds: [details.id, review.id],
      visitedStepIds: [details.id, review.id], completedStepIds: [details.id], isNavigating: false },
      details.id, "linear").status).toBe("success");
  });
});
