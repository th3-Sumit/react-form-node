import { describe, expect, it } from "vitest";
import { createNode, createSchema } from "../src/core/schema";
import {
  getDeviceFromWidth, getResponsiveDevices, resolveBreakpoints,
  resolveResponsiveNode, resolveResponsiveFormSettings,
  removeResponsiveOverride, updateResponsiveOverride,
  updateResponsiveFormOverride, removeResponsiveFormOverride,
} from "../src/core/responsive";
import { builderReducer } from "../src/builder/store/builderReducer";
import { createInitialBuilderState } from "../src/builder/store/initialState";
import { getSubmissionValues } from "../src/renderer/utils/getSubmissionValues";

describe("responsive engine", () => {
  it("classifies exact boundaries and rejects invalid breakpoints", () => {
    expect(resolveBreakpoints()).toEqual({ tablet: 768, desktop: 1024 });
    expect(getDeviceFromWidth(767)).toBe("mobile");
    expect(getDeviceFromWidth(768)).toBe("tablet");
    expect(getDeviceFromWidth(1023)).toBe("tablet");
    expect(getDeviceFromWidth(1024)).toBe("desktop");
    expect(getDeviceFromWidth(500, { tablet: 500, desktop: 900 })).toBe("tablet");
    expect(() => resolveBreakpoints({ tablet: 1024 })).toThrow();
    expect(() => resolveBreakpoints({ tablet: -1 })).toThrow();
    expect(() => getDeviceFromWidth(Number.NaN)).toThrow();
    expect(getResponsiveDevices("desktop")).toEqual(["mobile", "tablet", "desktop"]);
  });

  it("inherits styles, props and visibility without changing structure", () => {
    const node = createNode({ id: "field", type: "text", category: "field", fieldName: "name", props: { label: "Name", disabled: false, count: 0 },
      styles: { root: { padding: 0 }, slots: { input: { fontSize: 12 } } },
      responsive: {
        mobile: { props: { label: "" }, styles: { slots: { input: { fontSize: 14 } } }, hidden: true },
        tablet: { props: { disabled: true }, styles: { root: { gap: 0 } }, hidden: false },
        desktop: { styles: { slots: { input: { fontSize: 18 } } } },
      },
    });
    const tablet = resolveResponsiveNode(node, "tablet");
    expect(tablet.node.id).toBe(node.id);
    expect(tablet.node.props).toMatchObject({ label: "", disabled: true, count: 0 });
    expect(tablet.styles.root).toMatchObject({ padding: 0, gap: 0 });
    expect(tablet.styles.slots?.input?.fontSize).toBe(14);
    expect(tablet.hidden).toBe(false);
    expect(resolveResponsiveNode(node, "desktop").styles.slots?.input?.fontSize).toBe(18);
    expect(node.props.label).toBe("Name");
  });

  it("merges state styles and restores inherited values on reset", () => {
    const node = createNode({ type: "button", category: "action", props: { label: "Save", extra: null },
      styles: { root: { padding: 4 }, states: { hover: { color: "red", opacity: 0 } } },
      responsive: { mobile: { styles: { states: { hover: { color: "blue" } } } }, tablet: { styles: { states: { hover: { opacity: 1 } } } } },
    });
    const desktop = resolveResponsiveNode(node, "desktop");
    expect(desktop.styles.states?.hover).toMatchObject({ color: "blue", opacity: 1 });
    expect(desktop.node.props.extra).toBeNull();
    const reset = removeResponsiveOverride(node, "tablet", { kind: "stateStyle", slot: "hover", key: "opacity" });
    expect(resolveResponsiveNode(reset, "desktop").styles.states?.hover?.opacity).toBe(0);
    expect(reset.responsive?.mobile?.styles?.states?.hover?.color).toBe("blue");
  });

  it("updates and resets node overrides immutably", () => {
    const node = createNode({ type: "text", category: "field", fieldName: "name" });
    const mobile = updateResponsiveOverride(node, "mobile", { styles: { root: { padding: 0 } }, hidden: true });
    const tablet = updateResponsiveOverride(mobile, "tablet", { props: { label: "Tablet" } });
    expect(node.responsive).toBeUndefined();
    expect(tablet.responsive?.mobile?.styles?.root?.padding).toBe(0);
    const reset = removeResponsiveOverride(tablet, "mobile", { kind: "rootStyle", key: "padding" });
    expect(reset.responsive?.mobile?.styles).toBeUndefined();
    expect(removeResponsiveOverride(reset, "mobile", { kind: "visibility" }).responsive?.mobile).toBeUndefined();
    expect(reset.responsive?.tablet?.props?.label).toBe("Tablet");
    expect(JSON.parse(JSON.stringify(reset)).responsive).toBeDefined();
    expect(updateResponsiveOverride(node, "mobile", {}).responsive).toBeUndefined();
    expect(updateResponsiveOverride(node, "mobile", { styles: { root: {} } }).responsive).toBeUndefined();
  });

  it("inherits form appearance and resets individual form overrides", () => {
    const schema = createSchema({ settings: { styles: { padding: 12 } } });
    const mobile = updateResponsiveFormOverride(schema, "mobile", { styles: { gap: 8 } });
    const tablet = updateResponsiveFormOverride(mobile, "tablet", { styles: { padding: 20 }, theme: { primaryColor: "#2563eb" } });
    expect(resolveResponsiveFormSettings(tablet.settings, "desktop").styles).toMatchObject({ padding: 20, gap: 8 });
    expect(resolveResponsiveFormSettings(tablet.settings, "desktop").theme?.primaryColor).toBe("#2563eb");
    expect(removeResponsiveFormOverride(tablet, "tablet", { kind: "style", key: "padding" }).settings.responsive?.tablet?.styles).toBeUndefined();
    expect(schema.settings.responsive).toBeUndefined();
    expect(updateResponsiveFormOverride(schema, "mobile", {}).settings.responsive).toBeUndefined();
  });

  it("applies responsive visibility to submitted fields while retaining values", () => {
    const schema = createSchema();
    schema.nodes = [createNode({ type: "section", category: "layout", responsive: { mobile: { hidden: true }, tablet: { hidden: false } }, children: [
      createNode({ type: "text", category: "field", fieldName: "name", defaultValue: "Guest" }),
    ] })];
    const values = { name: "Ada" };
    expect(getSubmissionValues(schema, values, "mobile")).toEqual({});
    expect(getSubmissionValues(schema, values, "tablet")).toEqual(values);
    expect(values.name).toBe("Ada");
    schema.settings.includeHiddenFields = true;
    expect(getSubmissionValues(schema, values, "mobile")).toEqual(values);
  });

  it("rejects invalid breakpoint edits without changing history", () => {
    const initial = createInitialBuilderState(createSchema());
    expect(() => builderReducer(initial, { type: "UPDATE_BREAKPOINTS", payload: { breakpoints: { tablet: 1200 }, historyLimit: 50 } })).toThrow();
    expect(initial.schema.settings.breakpoints).toEqual({ tablet: 768, desktop: 1024 });
    expect(initial.history.past).toHaveLength(0);
  });

  it("tracks breakpoint edits in undo and redo history", () => {
    const initial = createInitialBuilderState(createSchema());
    const changed = builderReducer(initial, { type: "UPDATE_BREAKPOINTS", payload: { breakpoints: { tablet: 700 }, historyLimit: 50 } });
    expect(changed.schema.settings.breakpoints.tablet).toBe(700);
    expect(builderReducer(changed, { type: "UNDO" }).schema.settings.breakpoints.tablet).toBe(768);
    expect(builderReducer(builderReducer(changed, { type: "UNDO" }), { type: "REDO" }).schema.settings.breakpoints.tablet).toBe(700);
    expect(builderReducer(changed, { type: "SET_RESPONSIVE_SCOPE", payload: "device" }).history.past).toHaveLength(1);
  });

  it("follows container size until a preview device is chosen", () => {
    const initial = createInitialBuilderState(createSchema());
    const narrow = builderReducer(initial, { type: "SET_DEVICE_AUTOMATIC", payload: "mobile" });
    expect(narrow.device).toBe("mobile");
    expect(narrow.history.past).toHaveLength(0);
    const chosen = builderReducer(narrow, { type: "SET_DEVICE", payload: "desktop" });
    expect(chosen.deviceSelection).toBe("manual");
    expect(builderReducer(chosen, { type: "SET_DEVICE_AUTOMATIC", payload: "mobile" }).device).toBe("desktop");
  });

  it("queues responsive edits in reducer history and keeps device selection transient", () => {
    const field = createNode({ id: "field", type: "text", category: "field", fieldName: "name" });
    const schema = createSchema(); schema.nodes = [field];
    const initial = createInitialBuilderState(schema);
    const one = builderReducer(initial, { type: "UPDATE_RESPONSIVE_NODE", payload: { nodeId: "field", device: "mobile", patch: { hidden: true }, historyLimit: 50 } });
    const two = builderReducer(one, { type: "UPDATE_RESPONSIVE_NODE", payload: { nodeId: "field", device: "mobile", patch: { props: { label: "Small" } }, historyLimit: 50 } });
    expect(two.schema.nodes[0].responsive?.mobile).toMatchObject({ hidden: true, props: { label: "Small" } });
    const switched = builderReducer(two, { type: "SET_DEVICE", payload: "mobile" });
    expect(switched.history.past).toHaveLength(2);
    const undone = builderReducer(switched, { type: "UNDO" });
    expect(undone.schema.nodes[0].responsive?.mobile?.props).toBeUndefined();
    expect(builderReducer(undone, { type: "REDO" }).schema).toEqual(two.schema);
  });
});
