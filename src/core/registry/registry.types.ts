import type {
  ComponentType,
  ReactNode,
} from "react";

import type {
  AnyFormNode,
  JsonObject,
  JsonValue,
  NodeCategory,
  NodeStyles,
  NodeEvents,
  NodeEvent,
  ValidationRule,
} from "../../types";

export type PropertyControlType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "color"
  | "slider"
  | "image"
  | "json";

export interface PropertyOption {
  label: string;
  value: JsonValue;
}

export interface PropertyDefinition {
  key: string;
  label: string;
  type: PropertyControlType;

  description?: string;
  placeholder?: string;

  defaultValue?: JsonValue;

  options?: PropertyOption[];

  min?: number;
  max?: number;
  step?: number;

  group?: string;
  required?: boolean;
}

export interface StyleSlotDefinition {
  key: string;
  label: string;
  description?: string;
}

export interface NestingRules {
  allowedCategories?: NodeCategory[];
  allowedTypes?: string[];
  maxChildren?: number;
}

export interface NodeComponentProps {
  node: AnyFormNode;

  mode: "builder" | "renderer";

  styles: NodeStyles;

  children?: ReactNode;

  value?: JsonValue;

  error?: string;

  required?: boolean;
  disabled?: boolean;

  onChange?: (value: JsonValue) => void;

  onEvent?: (event: NodeEvent) => void;
}

export interface ComponentDefinition {
  type: string;

  category: NodeCategory;

  label: string;

  description?: string;

  icon?: string;

  component: ComponentType<NodeComponentProps>;

  defaultProps: JsonObject;

  defaultStyles?: NodeStyles;

  defaultValue?: JsonValue;

  defaultValidation?: ValidationRule[];

  defaultEvents?: NodeEvents;

  properties?: PropertyDefinition[];

  styleSlots?: StyleSlotDefinition[];

  supportedEvents?: NodeEvent[];

  supportedValidation?: string[];

  nesting?: NestingRules;
}

export interface ComponentRegistry {
  register: (
    definition: ComponentDefinition
  ) => void;

  unregister: (type: string) => boolean;

  get: (
    type: string
  ) => ComponentDefinition | undefined;

  has: (type: string) => boolean;

  getAll: () => ComponentDefinition[];

  getByCategory: (
    category: NodeCategory
  ) => ComponentDefinition[];

  clone: () => ComponentRegistry;
}