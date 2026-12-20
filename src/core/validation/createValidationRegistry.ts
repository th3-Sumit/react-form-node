import type { ValidationRegistry, ValidationRuleDefinition } from "./validation.types";

export const createValidationRegistry = (initial: ValidationRuleDefinition[] = []): ValidationRegistry => {
  const definitions = new Map<string, ValidationRuleDefinition>();
  const register = (definition: ValidationRuleDefinition) => {
    if (!definition.type.trim() || !definition.label.trim()) throw new Error("Validation type and label are required.");
    if (definitions.has(definition.type)) throw new Error(`Validation rule "${definition.type}" is already registered.`);
    definitions.set(definition.type, definition);
  };
  initial.forEach(register);
  return { register, get: (type) => definitions.get(type), getAll: () => [...definitions.values()],
    clone: () => createValidationRegistry([...definitions.values()]) };
};
