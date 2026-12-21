import type { AnyFormNode, FormSchema } from "../../types";
import type { NodeDestination } from "../engine";
import type { ComponentRegistry } from "../registry";
import { generateId } from "../../generateId";
import { createSchema, validateSchema } from "../schema";
import { createDefaultRegistry, createNodeFromRegistry } from "../registry";
import { findNode, flattenNodes } from "../engine";
import { renameFieldReferences } from "../engine/fieldReferences";

export interface ComponentPreset { id: string; name: string; description?: string; category?: string; nodes: AnyFormNode[] }
export interface PresetRegistry {
  register: (preset: ComponentPreset) => void;
  unregister: (id: string) => boolean;
  get: (id: string) => ComponentPreset | undefined;
  getAll: () => ComponentPreset[];
  getByCategory: (category: string) => ComponentPreset[];
}

export const createPresetRegistry = (initial: ComponentPreset[] = []): PresetRegistry => {
  const presets = new Map<string, ComponentPreset>();
  const register = (preset: ComponentPreset) => {
    if (!preset.id.trim() || !preset.name.trim() || !preset.nodes.length ||
      !validateSchema({ ...createSchema(), nodes: preset.nodes }).valid)
      throw new Error("Preset must have an ID, name and valid nodes.");
    presets.set(preset.id, structuredClone(preset));
  };
  initial.forEach(register);
  const clone = (preset?: ComponentPreset) => preset ? structuredClone(preset) : undefined;
  return { register, unregister: (id) => presets.delete(id), get: (id) => clone(presets.get(id)),
    getAll: () => [...presets.values()].map((item) => clone(item)!),
    getByCategory: (category) => [...presets.values()].filter((item) => item.category === category).map((item) => clone(item)!) };
};

export const instantiatePreset = (preset: ComponentPreset, schema: FormSchema): AnyFormNode[] => {
  const nodes = structuredClone(preset.nodes);
  const ids = new Map<string, string>();
  const collect = (items: AnyFormNode[]) => items.forEach((node) => {
    ids.set(node.id, generateId("node"));
    if (node.children) collect(node.children);
  });
  collect(nodes);
  const renew = (items: AnyFormNode[]) => items.forEach((node) => {
    node.id = ids.get(node.id)!;
    node.conditions?.forEach((rule) => { rule.id = generateId("condition"); });
    if (node.category === "field") node.validation?.forEach((rule) => { rule.id = generateId("rule"); });
    for (const actions of Object.values(node.events ?? {})) actions?.forEach((action) => {
      action.id = generateId("action");
      if (action.type === "goToStep" && typeof action.payload?.stepId === "string")
        action.payload.stepId = ids.get(action.payload.stepId) ?? action.payload.stepId;
    });
    if (typeof node.props.defaultTabId === "string") node.props.defaultTabId = ids.get(node.props.defaultTabId) ?? node.props.defaultTabId;
    if (node.children) renew(node.children);
  });
  renew(nodes);
  const names = new Set<string>();
  for (const { node } of flattenNodes(schema)) {
    if (node.category === "field") names.add(node.fieldName);
    if (node.type === "repeater" && node.category === "layout") names.add(String(node.props.fieldName));
  }
  let temporary = { ...createSchema(), nodes };
  for (const id of flattenNodes(temporary).map(({ node }) => node.id)) {
    const node = findNode(temporary, id)!;
    const oldName = node.category === "field" ? node.fieldName : node.type === "repeater" && node.category === "layout"
      ? String(node.props.fieldName) : null;
    if (!oldName) continue;
    let newName = oldName;
    let suffix = 2;
    while (names.has(newName)) newName = `${oldName}_${suffix++}`;
    names.add(newName);
    if (newName !== oldName) {
      if (node.category === "field") node.fieldName = newName;
      else node.props.fieldName = newName;
      temporary = renameFieldReferences(temporary, oldName, newName);
    }
  }
  return temporary.nodes;
};

export const applyPreset = (schema: FormSchema, preset: ComponentPreset, destination: NodeDestination,
  registry?: ComponentRegistry): FormSchema => {
  const nodes = instantiatePreset(preset, schema);
  const parentId = destination.parentId ?? null;
  const parent = parentId ? findNode(schema, parentId) : null;
  if (parentId && (!parent || parent.category !== "layout")) throw new Error("Preset destination must be a layout.");
  for (const node of nodes) {
    const rules = parent && registry?.get(parent.type)?.nesting;
    if (rules?.allowedTypes && !rules.allowedTypes.includes(node.type) ||
      rules?.allowedCategories && !rules.allowedCategories.includes(node.category))
      throw new Error(`Preset component "${node.type}" is not allowed here.`);
  }
  if (parent && registry?.get(parent.type)?.nesting?.maxChildren !== undefined &&
    (parent.children?.length ?? 0) + nodes.length > registry.get(parent.type)!.nesting!.maxChildren!)
    throw new Error("Preset exceeds this layout's child limit.");
  const insert = (items: AnyFormNode[]): AnyFormNode[] => {
    const index = destination.index ?? items.length;
    if (index < 0 || index > items.length) throw new Error("Preset destination index is invalid.");
    return [...items.slice(0, index), ...nodes, ...items.slice(index)];
  };
  const replace = (items: AnyFormNode[]): AnyFormNode[] => items.map((node) => node.id === parentId
    ? { ...node, children: insert(node.children ?? []) } : node.children ? { ...node, children: replace(node.children) } : node);
  const updated = { ...schema, nodes: parentId ? replace(schema.nodes) : insert(schema.nodes) };
  const validation = validateSchema(updated);
  if (!validation.valid) throw new Error(`Preset cannot be inserted: ${validation.errors[0].message}`);
  return updated;
};

export const createBuiltinPresets = (): ComponentPreset[] => {
  const registry = createDefaultRegistry();
  const single = (id: string, name: string, type: string, props: Record<string, string | number | boolean> = {}): ComponentPreset => ({
    id, name, category: "Fields", nodes: [createNodeFromRegistry(registry, type, { props })],
  });
  return [
    single("full-name", "Full Name", "text", { label: "Full Name", placeholder: "Enter full name" }),
    single("phone", "Phone Number", "phone", { label: "Phone Number" }),
    single("email", "Email Address", "email", { label: "Email Address" }),
    single("address", "Address", "address"),
    single("document", "Document Upload", "file", { label: "Document" }),
    single("terms", "Terms Checkbox", "checkbox", { label: "I agree to the terms" }),
    single("submit", "Submit Button", "button", { label: "Submit" }),
    single("two-column", "Two Column Layout", "grid", { columns: 2 }),
  ];
};
