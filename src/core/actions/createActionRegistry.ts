import type { ActionDefinition, ActionRegistry } from "./action.types";

export const createActionRegistry = (initial: ActionDefinition[] = []): ActionRegistry => {
  const items = new Map<string, ActionDefinition>();
  const register = (definition: ActionDefinition) => {
    if (!definition.type.trim() || !definition.label.trim() || items.has(definition.type))
      throw new Error(`Invalid or duplicate action type "${definition.type}".`);
    items.set(definition.type, definition);
  };
  initial.forEach(register);
  return { register, unregister: (type) => items.delete(type), get: (type) => items.get(type), has: (type) => items.has(type),
    getAll: () => [...items.values()], clone: () => createActionRegistry([...items.values()]) };
};
