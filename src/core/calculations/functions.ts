export interface CalculationFunctionDefinition {
  name: string;
  label: string;
  minArgs: number;
  maxArgs: number;
  evaluate: (args: readonly number[]) => number;
}

export interface CalculationFunctionRegistry {
  register: (definition: CalculationFunctionDefinition) => void;
  get: (name: string) => CalculationFunctionDefinition | undefined;
  getAll: () => CalculationFunctionDefinition[];
  clone: () => CalculationFunctionRegistry;
}

export const createCalculationFunctionRegistry = (initial: CalculationFunctionDefinition[] = []): CalculationFunctionRegistry => {
  const functions = new Map<string, CalculationFunctionDefinition>();
  const register = (definition: CalculationFunctionDefinition) => {
    if (!/^[a-zA-Z][\w.-]*:[a-zA-Z][\w.-]*$/.test(definition.name) || !definition.label.trim() ||
      !Number.isInteger(definition.minArgs) || !Number.isInteger(definition.maxArgs) || definition.minArgs < 0 ||
      definition.maxArgs > 20 || definition.maxArgs < definition.minArgs || typeof definition.evaluate !== "function" ||
      functions.has(definition.name)) throw new Error(`Invalid or duplicate calculation function "${definition.name}".`);
    functions.set(definition.name, definition);
  };
  initial.forEach(register);
  return { register, get: (name) => functions.get(name), getAll: () => [...functions.values()],
    clone: () => createCalculationFunctionRegistry([...functions.values()]) };
};
