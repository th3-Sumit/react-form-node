import { describe, expect, it } from "vitest";
import { createDefaultActionRegistry, createSchema, createNode, executeActionSequence, renameFieldReferences, duplicateNode, validateSchema } from "../src/index";
import type { ActionRuntime, NodeAction } from "../src/index";

const schema = createSchema();
schema.nodes = [createNode({ id: "name", type: "text", category: "field", fieldName: "name" }),
  createNode({ id: "other", type: "text", category: "field", fieldName: "other" })];

const run = async (actions: NodeAction[], input: Record<string, string> = {}) => {
  const values = { ...input };
  const registry = createDefaultActionRegistry();
  const controller = new AbortController();
  const result = await executeActionSequence(actions, {
    executionId: "run", event: "imperative", schema, registry, signal: controller.signal,
    createRuntime: (action): ActionRuntime => ({
      action, payload: action.payload ?? {}, formId: schema.id, event: "imperative", signal: controller.signal, values,
      getValues: () => values, getValue: (name) => values[name],
      setValue: (name, value) => { values[name] = String(value); }, patchValues: (patch) => Object.assign(values, patch),
      clearValue: (name) => { values[name] = ""; }, setError: () => undefined, clearError: () => undefined,
      setFieldOptions: () => undefined, clearFieldOptions: () => undefined, focusField: () => undefined,
      validate: async () => ({ valid: true, errors: {}, issues: [] }), submit: async () => "success", reset: () => undefined,
      getField: (name) => schema.nodes.find((node) => node.category === "field" && node.fieldName === name),
      runCustom: async () => undefined,
    }),
  });
  return { result, values };
};

describe("action engine", () => {
  it("runs sequentially with the latest values and stops on failure", async () => {
    const { result, values } = await run([
      { id: "a", type: "setValue", payload: { fieldName: "name", value: "Ada" } },
      { id: "b", type: "setValue", when: { logic: "and", conditions: [{ field: "name", operator: "equals", value: "Ada" }] },
        payload: { fieldName: "other", value: "yes" } },
      { id: "c", type: "setValue", payload: { fieldName: "missing", value: "bad" } },
      { id: "d", type: "clearValue", payload: { fieldName: "name" } },
    ]);
    expect(result.results.map((item) => item.status)).toEqual(["success", "success", "failed"]);
    expect(values).toEqual({ name: "Ada", other: "yes" });
  });

  it("reports unavailable navigation and supports registry cloning", async () => {
    const registry = createDefaultActionRegistry();
    const copy = registry.clone();
    copy.unregister("validate");
    expect(registry.has("validate")).toBe(true);
    expect((await run([{ id: "nav", type: "nextStep" }])).result.status).toBe("unsupported");
  });

  it("cancels an obsolete async action even when its handler ignores the signal", async () => {
    const registry = createDefaultActionRegistry();
    let release: (() => void) | undefined;
    const pending = new Promise<void>((resolve) => { release = resolve; });
    let markStarted: (() => void) | undefined;
    const started = new Promise<void>((resolve) => { markStarted = resolve; });
    const controller = new AbortController();
    const touched: string[] = [];
    registry.register({ type: "waitForRemote", label: "Wait", execute: async () => { markStarted?.(); await pending; touched.push("finished"); } });
    const task = executeActionSequence([
      { id: "remote", type: "waitForRemote" as NodeAction["type"] },
      { id: "later", type: "reset" },
    ], {
      executionId: "cancelled", event: "change", schema, registry, signal: controller.signal,
      createRuntime: (action): ActionRuntime => ({
        action, payload: {}, formId: schema.id, event: "change", signal: controller.signal, values: {},
        getValues: () => ({}), getValue: () => undefined, setValue: () => undefined, patchValues: () => undefined,
        clearValue: () => undefined, setError: () => undefined, clearError: () => undefined,
        setFieldOptions: () => undefined, clearFieldOptions: () => undefined, focusField: () => undefined,
        validate: async () => ({ valid: true, errors: {}, issues: [] }), submit: async () => "success",
        reset: () => touched.push("reset"), getField: () => undefined, runCustom: async () => undefined,
      }),
    });
    await started;
    controller.abort();
    release?.();
    const outcome = await task;
    expect(outcome.status).toBe("cancelled");
    expect(touched).not.toContain("reset");
  });

  it("validates action references and updates them on rename and duplication", () => {
    const configured = structuredClone(schema);
    configured.nodes[0].events = { change: [{ id: "first", type: "setValue", payload: { fieldName: "other", value: "X" },
      validationScope: { type: "fields", fields: ["name"] } }] };
    expect(validateSchema(configured).valid).toBe(true);
    const renamed = renameFieldReferences(configured, "other", "renamed");
    expect(renamed.nodes[0].events?.change?.[0].payload?.fieldName).toBe("renamed");
    const duplicated = duplicateNode(configured, "name").node;
    expect(duplicated.category === "field" && duplicated.fieldName).toBe("name_copy");
    expect(duplicated.events?.change?.[0].validationScope).toEqual({ type: "fields", fields: ["name_copy"] });
    expect(validateSchema({ ...configured, nodes: [configured.nodes[0]], events: { mount: [{ id: "first", type: "reset" }] } }).valid).toBe(false);
  });
});
