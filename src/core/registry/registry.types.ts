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
import type { FileUploadHandler } from "../../adapters/upload";

export type PropertyControlType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "color"
  | "slider"
  | "image"
  | "json"
  | "options"
  | "array"
  | "icon"
  | "fileTypes";

export type ComponentGroup =
  | "basic-fields"
  | "selection-fields"
  | "date-time"
  | "advanced-fields"
  | "layouts"
  | "content"
  | "actions";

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
  responsive?: boolean;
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
  actionPending?: boolean;

  onChange?: (value: JsonValue) => void;

  onEvent?: (event: NodeEvent) => void;

  onUpload?: FileUploadHandler;
  onUploadStatus?: (nodeId: string, status: "idle" | "pending" | "error") => void;
}

export interface ComponentDefinition {
  type: string;

  group?: ComponentGroup;

  order?: number;

  keywords?: string[];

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
