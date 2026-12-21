import type { JsonObject, JsonValue, NodeId, FieldName } from "./common.types";

import type { NodeStyles } from "./style.types";
import type { ResponsiveConfig } from "./responsive.types";
import type { ValidationRule } from "./validation.types";
import type { ConditionalRule } from "./condition.types";
import type { NodeEvents } from "./action.types";

import type { BuiltInNodeType } from "../constants/node.constants";

export type NodeType = BuiltInNodeType | (string & {});

export type NodeCategory = "field" | "layout" | "content" | "action";

export interface FormNode {
  id: NodeId;

  type: NodeType;

  category: NodeCategory;

  name?: string;

  props: JsonObject;

  styles?: NodeStyles;

  responsive?: ResponsiveConfig;

  conditions?: ConditionalRule[];

  events?: NodeEvents;

  hidden?: boolean;

  disabled?: boolean;

  locked?: boolean;

  metadata?: JsonObject;

  children?: AnyFormNode[];
}

export interface FieldNode extends FormNode {
  category: "field";

  fieldName: FieldName;

  defaultValue?: JsonValue;

  validation?: ValidationRule[];
  calculation?: import("./calculation.types").CalculationConfig;
  dataSource?: import("./data-source.types").FieldDataSource;
}

export interface LayoutNode extends FormNode {
  category: "layout";

  children: AnyFormNode[];
}

export interface ContentNode extends FormNode {
  category: "content";
}

export interface ActionNode extends FormNode {
  category: "action";
}

export type AnyFormNode = FieldNode | LayoutNode | ContentNode | ActionNode;
