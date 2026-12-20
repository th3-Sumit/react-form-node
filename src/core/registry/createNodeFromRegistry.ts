import type {
  AnyFormNode,
  JsonObject,
} from "../../types";

import type {
  ComponentRegistry,
} from "./registry.types";

import { createNode } from "../schema/createNode";
import { generateId } from "@/generateId";
// import { generateId } from "../../utils/generateId";

export interface RegistryNodeOptions {
  id?: string;
  name?: string;
  fieldName?: string;
  props?: JsonObject;
}

export const createNodeFromRegistry = (
  registry: ComponentRegistry,
  type: string,
  options: RegistryNodeOptions = {}
): AnyFormNode => {
  const definition = registry.get(type);

  if (!definition) {
    throw new Error(
      `Component "${type}" is not registered`
    );
  }

  const id =
    options.id ?? generateId("node");

  const base = {
    id,

    type: definition.type,

    name: options.name ?? definition.label,

    props: {
      ...structuredClone(
        definition.defaultProps
      ),
      ...structuredClone(
        options.props ?? {}
      ),
    },

    // styles: structuredClone(
    //   definition.defaultStyles ?? {}
    // ),

    styles: {},

    events: Object.fromEntries(
      Object.entries(
        structuredClone(
          definition.defaultEvents ?? {}
        )
      ).map(([event, actions]) => [
        event,
        actions.map((action) => ({
          ...action,
          id: generateId("action"),
        })),
      ])
    ),
  };

  switch (definition.category) {
    case "field":
      return createNode({
        ...base,

        category: "field",

        fieldName:
          options.fieldName ??
          `${type.replace(/[^a-zA-Z0-9_]/g, "_")}_${id.replace(/[^a-zA-Z0-9_]/g, "_")}`,

        defaultValue: structuredClone(
          definition.defaultValue ?? null
        ),

        validation: (
          definition.defaultValidation ?? []
        ).map((rule) => ({
          ...structuredClone(rule),
          id: generateId("rule"),
        })),
      });

    case "layout":
      return createNode({
        ...base,
        category: "layout",
        children: [],
      });

    case "content":
      return createNode({
        ...base,
        category: "content",
      });

    case "action":
      return createNode({
        ...base,
        category: "action",
      });
  }
};