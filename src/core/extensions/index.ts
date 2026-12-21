import type { ComponentDefinition, ComponentRegistry } from "../registry";
import { createDefaultRegistry } from "../registry";
import type { ValidationRegistry, ValidationRuleDefinition } from "../validation";
import { createDefaultValidationRegistry } from "../validation";
import type { ActionDefinition, ActionRegistry } from "../actions";
import { createDefaultActionRegistry } from "../actions";
import type { DataSourceHandler, DataSourceHandlers } from "../../types";
import type { FormTemplate } from "../templates";
import type { ComponentPreset } from "../presets";
import type { PropertyControlDefinition, PropertyControlRegistry } from "../../builder/propertyControls";
import { createPropertyControlRegistry } from "../../builder/propertyControls";
import type { CalculationFunctionDefinition, CalculationFunctionRegistry } from "../calculations";
import { createCalculationFunctionRegistry } from "../calculations";
import type { ConditionOperatorDefinition, ConditionOperatorRegistry } from "../conditions";
import { createConditionOperatorRegistry } from "../conditions";

export interface ExtensionDataSource {
  name: string;
  label: string;
  description?: string;
  params?: string[];
  loader?: DataSourceHandler;
}

export interface FormNodePlugin {
  id: string;
  version?: string;
  requires?: string[];
  components?: ComponentDefinition[];
  propertyControls?: PropertyControlDefinition[];
  validators?: ValidationRuleDefinition[];
  actions?: ActionDefinition[];
  calculationFunctions?: CalculationFunctionDefinition[];
  conditionOperators?: ConditionOperatorDefinition[];
  dataSources?: ExtensionDataSource[];
  templates?: FormTemplate[];
  presets?: ComponentPreset[];
}

export interface ExtensionsInput extends Omit<FormNodePlugin, "id" | "version" | "requires"> {
  plugins?: FormNodePlugin[];
}

export interface ExtensionDiagnostic {
  code: "invalid" | "duplicate" | "missing_dependency" | "cycle" | "conflict";
  path: string;
  message: string;
}

export class ExtensionResolutionError extends Error {
  readonly diagnostics: ExtensionDiagnostic[];
  constructor(diagnostics: ExtensionDiagnostic[]) {
    super(diagnostics.map((item) => item.message).join("; "));
    this.name = "ExtensionResolutionError";
    this.diagnostics = diagnostics;
  }
}

export interface ResolvedExtensions {
  components: ComponentRegistry;
  propertyControls: PropertyControlRegistry;
  validators: ValidationRegistry;
  actions: ActionRegistry;
  calculationFunctions: CalculationFunctionRegistry;
  conditionOperators: ConditionOperatorRegistry;
  dataSourceCatalog: Array<{ name: string; label: string; description?: string; params?: string[] }>;
  dataSources: DataSourceHandlers;
  templates: FormTemplate[];
  presets: ComponentPreset[];
  pluginOrder: string[];
}

export const definePlugin = <T extends FormNodePlugin>(plugin: T): T => plugin;

export const createExtensions = (input: ExtensionsInput = {}): ResolvedExtensions => {
  const diagnostics: ExtensionDiagnostic[] = [];
  const fail = (code: ExtensionDiagnostic["code"], path: string, message: string): never => {
    diagnostics.push({ code, path, message });
    throw new ExtensionResolutionError(diagnostics);
  };
  const plugins = new Map<string, FormNodePlugin>();
  for (const [index, plugin] of (input.plugins ?? []).entries()) {
    if (!plugin || !/^[a-zA-Z][a-zA-Z0-9._-]*$/.test(plugin.id))
      fail("invalid", `plugins[${index}].id`, "Plugin ID must start with a letter and contain only letters, digits, dots, underscores or hyphens.");
    if (plugins.has(plugin.id)) fail("duplicate", `plugins[${index}].id`, `Plugin "${plugin.id}" is duplicated.`);
    plugins.set(plugin.id, plugin);
  }
  const order: FormNodePlugin[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string): void => {
    if (visiting.has(id)) fail("cycle", `plugins.${id}`, `Plugin dependency cycle includes "${id}".`);
    if (visited.has(id)) return;
    const plugin = plugins.get(id);
    if (!plugin) return fail("missing_dependency", `plugins.${id}`, `Required plugin "${id}" is missing.`);
    visiting.add(id);
    for (const required of plugin.requires ?? []) visit(required);
    visiting.delete(id);
    visited.add(id);
    order.push(plugin);
  };
  for (const id of plugins.keys()) visit(id);

  const components = createDefaultRegistry();
  const propertyControls = createPropertyControlRegistry();
  const validators = createDefaultValidationRegistry();
  const actions = createDefaultActionRegistry();
  const calculationFunctions = createCalculationFunctionRegistry();
  const conditionOperators = createConditionOperatorRegistry();
  const dataSourceCatalog: ResolvedExtensions["dataSourceCatalog"] = [];
  const dataSources: DataSourceHandlers = Object.create(null);
  const templates: FormTemplate[] = [];
  const presets: ComponentPreset[] = [];
  const sourceNames = new Set<string>();
  const templateIds = new Set<string>();
  const presetIds = new Set<string>();
  const add = (part: ExtensionsInput, path: string) => {
    try {
      part.components?.forEach((item) => components.register(item));
      part.propertyControls?.forEach((item) => propertyControls.register(item));
      part.validators?.forEach((item) => validators.register(item));
      part.actions?.forEach((item) => actions.register(item));
      part.calculationFunctions?.forEach((item) => calculationFunctions.register(item));
      part.conditionOperators?.forEach((item) => conditionOperators.register(item));
      part.dataSources?.forEach((item) => {
        if (!item.name?.trim() || !item.label?.trim() || sourceNames.has(item.name))
          fail("conflict", `${path}.dataSources`, `Invalid or duplicate data source "${item.name}".`);
        sourceNames.add(item.name);
        dataSourceCatalog.push({ name: item.name, label: item.label, description: item.description, params: item.params });
        if (item.loader) dataSources[item.name] = item.loader;
      });
      part.templates?.forEach((item) => {
        if (!item.id?.trim() || templateIds.has(item.id)) fail("conflict", `${path}.templates`, `Duplicate template "${item.id}".`);
        templateIds.add(item.id); templates.push(item);
      });
      part.presets?.forEach((item) => {
        if (!item.id?.trim() || presetIds.has(item.id)) fail("conflict", `${path}.presets`, `Duplicate preset "${item.id}".`);
        presetIds.add(item.id); presets.push(item);
      });
    } catch (error) {
      if (error instanceof ExtensionResolutionError) throw error;
      fail("conflict", path, error instanceof Error ? error.message : "Extension registration failed.");
    }
  };
  for (const plugin of order) add(plugin, `plugins.${plugin.id}`);
  add(input, "extensions");
  return { components, propertyControls, validators, actions, calculationFunctions, conditionOperators,
    dataSourceCatalog, dataSources,
    templates, presets, pluginOrder: order.map((item) => item.id) };
};
