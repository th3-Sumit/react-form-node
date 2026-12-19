import { generateId } from "@/generateId";
import type {
  AnyFormNode,
  FieldNode,
  LayoutNode,
  ContentNode,
  ActionNode,
} from "../../types";


type NodeOptions<T extends AnyFormNode> =
  Omit<T, "id" | "props"> & {
    id?: string;
    props?: T["props"];
  };

export type CreateNodeOptions =
  | NodeOptions<FieldNode>
  | NodeOptions<LayoutNode>
  | NodeOptions<ContentNode>
  | NodeOptions<ActionNode>;

export function createNode(
  options: NodeOptions<FieldNode>
): FieldNode;

export function createNode(
  options: NodeOptions<LayoutNode>
): LayoutNode;

export function createNode(
  options: NodeOptions<ContentNode>
): ContentNode;

export function createNode(
  options: NodeOptions<ActionNode>
): ActionNode;

export function createNode(
  options: CreateNodeOptions
): AnyFormNode;

export function createNode(
  options: CreateNodeOptions
): AnyFormNode {
  return {
    ...options,

    id: options.id ?? generateId("node"),

    props: options.props ?? {},
  };
}