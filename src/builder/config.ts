import type { AnyFormNode, FormSchema } from "../types";
import type { BuilderConfig } from "./builder.types";

export const isComponentAvailable = (type: string, config?: BuilderConfig): boolean =>
  (!config?.components?.include || config.components.include.includes(type)) &&
  !config?.components?.exclude?.includes(type) &&
  !(type === "step" && config?.features?.multiStep === false) &&
  !(type === "calculated" && config?.features?.calculations === false);

export const restrictedNodes = (schema: FormSchema, config?: BuilderConfig): AnyFormNode[] => {
  const found: AnyFormNode[] = [];
  const visit = (nodes: AnyFormNode[]) => nodes.forEach((node) => {
    if (!isComponentAvailable(node.type, config)) found.push(node);
    if (node.children) visit(node.children);
  });
  visit(schema.nodes);
  return found;
};
