import type { AnyFormNode } from "../../types";

export const displayNodeLabel = (node: AnyFormNode): string =>
  node.category === "field" && typeof node.props.label === "string" && node.props.label.trim()
    ? node.props.label : node.name ?? node.type;
