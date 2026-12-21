import type { ConditionOperatorDefinition } from "./condition.types";
import { conditionOperators } from "./operators";

export interface ConditionOperatorRegistry {
  register: (definition: ConditionOperatorDefinition) => void;
  get: (type: string) => ConditionOperatorDefinition | undefined;
  getAll: () => ConditionOperatorDefinition[];
  clone: () => ConditionOperatorRegistry;
}

export const createConditionOperatorRegistry = (initial: ConditionOperatorDefinition[] = []): ConditionOperatorRegistry => {
  const operators = new Map<string, ConditionOperatorDefinition>();
  const register = (definition: ConditionOperatorDefinition) => {
    if (!definition.type.trim() || !definition.label.trim() || operators.has(definition.type) ||
      (!conditionOperators.some((item) => item.type === definition.type) && typeof definition.evaluate !== "function"))
      throw new Error(`Invalid or duplicate condition operator "${definition.type}".`);
    operators.set(definition.type, definition);
  };
  conditionOperators.forEach(register);
  initial.forEach(register);
  return { register, get: (type) => operators.get(type), getAll: () => [...operators.values()],
    clone: () => createConditionOperatorRegistry([...operators.values()].filter((item) =>
      !conditionOperators.some((builtin) => builtin.type === item.type))) };
};
