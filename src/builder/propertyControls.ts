import type { ComponentType } from "react";
import type { AnyFormNode, JsonValue } from "../types";
import type { PropertyDefinition } from "../core/registry";
export { isSafeJsonValue as isSafePropertyValue } from "../core/schema/isSafeJsonValue";

export interface CustomPropertyControlProps {
  definition: PropertyDefinition;
  value: JsonValue | undefined;
  node: AnyFormNode;
  disabled?: boolean;
  error?: string;
  onChange: (value: JsonValue) => void;
  onReset?: () => void;
}

export interface PropertyControlDefinition {
  type: string;
  component: ComponentType<CustomPropertyControlProps>;
}

export interface PropertyControlRegistry {
  register: (definition: PropertyControlDefinition) => void;
  get: (type: string) => PropertyControlDefinition | undefined;
  getAll: () => PropertyControlDefinition[];
  clone: () => PropertyControlRegistry;
}

export const createPropertyControlRegistry = (initial: PropertyControlDefinition[] = []): PropertyControlRegistry => {
  const controls = new Map<string, PropertyControlDefinition>();
  const register = (definition: PropertyControlDefinition) => {
    if (!definition.type.trim() || !definition.component || controls.has(definition.type))
      throw new Error(`Invalid or duplicate property control "${definition.type}".`);
    controls.set(definition.type, definition);
  };
  initial.forEach(register);
  return { register, get: (type) => controls.get(type), getAll: () => [...controls.values()],
    clone: () => createPropertyControlRegistry([...controls.values()]) };
};

