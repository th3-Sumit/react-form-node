import type {
  AnyFormNode,
  FormNode,
  NodeId,
} from "../../types";

export interface NodeLocation {
  node: AnyFormNode;
  parent: AnyFormNode | null;
  parentId: NodeId | null;
  index: number;
  depth: number;
  path: NodeId[];
}

export interface NodeDestination {
  parentId?: NodeId | null;
  index?: number;
}

export interface FlattenedNode extends NodeLocation {
  hasChildren: boolean;
}

export interface DropValidationResult {
  allowed: boolean;
  reason?: string;
}

export type NodeUpdate = Partial<
  Omit<
    FormNode,
    "id" | "type" | "category" | "children"
  >
> & {
  fieldName?: string;
  defaultValue?: import("../../types").JsonValue;
  validation?: import("../../types").ValidationRule[];
  calculation?: import("../../types").CalculationConfig;
  dataSource?: import("../../types").FieldDataSource;
};

export type EngineErrorCode =
  | "NODE_NOT_FOUND"
  | "PARENT_NOT_FOUND"
  | "INVALID_PARENT"
  | "DUPLICATE_NODE_ID"
  | "INVALID_INDEX"
  | "INVALID_MOVE"
  | "INVALID_UPDATE"
  | "DUPLICATE_FIELD_NAME"
  | "INVALID_SCHEMA";

export class NodeEngineError extends Error {
  readonly code: EngineErrorCode;

  constructor(
    code: EngineErrorCode,
    message: string
  ) {
    super(message);

    this.name = "NodeEngineError";
    this.code = code;
  }
}
