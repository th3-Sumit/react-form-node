import type {
  ComponentDefinition,
  ComponentRegistry,
} from "./registry.types";

export const createRegistry = (
  definitions: ComponentDefinition[] = []
): ComponentRegistry => {
  const components = new Map<
    string,
    ComponentDefinition
  >();

  const register: ComponentRegistry["register"] = (
    definition
  ) => {
    if (!definition.type?.trim()) {
      throw new Error(
        "Component type is required"
      );
    }

    if (!definition.label?.trim()) {
      throw new Error(
        "Component label is required"
      );
    }

    if (!definition.component) {
      throw new Error(
        "React component is required"
      );
    }

    if (components.has(definition.type)) {
      throw new Error(
        `Component "${definition.type}" is already registered`
      );
    }

    components.set(
      definition.type,
      definition
    );
  };

  const unregister: ComponentRegistry["unregister"] = (
    type
  ) => {
    return components.delete(type);
  };

  const get: ComponentRegistry["get"] = (
    type
  ) => {
    return components.get(type);
  };

  const has: ComponentRegistry["has"] = (
    type
  ) => {
    return components.has(type);
  };

  const getAll: ComponentRegistry["getAll"] = () => {
    return Array.from(components.values());
  };

  const getByCategory: ComponentRegistry["getByCategory"] = (
    category
  ) => {
    return getAll().filter(
      (definition) =>
        definition.category === category
    );
  };

  const clone: ComponentRegistry["clone"] = () => {
    return createRegistry(getAll());
  };

  definitions.forEach(register);

  return {
    register,
    unregister,
    get,
    has,
    getAll,
    getByCategory,
    clone,
  };
};