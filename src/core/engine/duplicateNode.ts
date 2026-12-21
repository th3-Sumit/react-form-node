import type {
  FormSchema,
  AnyFormNode,
  NodeId,
  ConditionGroup,
} from "../../types";

import type {
  NodeDestination,
} from "./engine.types";
import type { ComponentRegistry } from "../registry/registry.types";

import { NodeEngineError } from "./engine.types";

import { generateId } from "../../generateId";

import { findNodeLocation } from "./findNode";
import { flattenNodes } from "./flattenNodes";
import { addNode } from "./addNode";
import { mapCalculationReferences } from "./fieldReferences";

export interface DuplicateNodeResult {
  schema: FormSchema;
  node: AnyFormNode;
}

export const duplicateNode = (
  schema: FormSchema,
  nodeId: NodeId,
  destination?: NodeDestination,
  registry?: ComponentRegistry,
): DuplicateNodeResult => {
  const location = findNodeLocation(
    schema,
    nodeId
  );

  if (!location) {
    throw new NodeEngineError(
      "NODE_NOT_FOUND",
      `Node "${nodeId}" was not found`
    );
  }

  const existingFieldNames = new Set<string>();

  flattenNodes(schema).forEach(({ node }) => {
    if (node.category === "field") {
      existingFieldNames.add(node.fieldName);
    }
    if (node.type === "repeater" && node.category === "layout") {
      existingFieldNames.add(String(node.props.fieldName ?? "items"));
    }
  });

  const fieldNameMap = new Map<string, string>();

  const generateFieldName = (
    originalName: string
  ): string => {
    let name = `${originalName}_copy`;

    let count = 2;

    while (existingFieldNames.has(name)) {
      name = `${originalName}_copy_${count}`;
      count++;
    }

    existingFieldNames.add(name);

    return name;
  };

  // First pass: collect field names.
  const collectFields = (
    node: AnyFormNode
  ) => {
    if (node.category === "field") {
      fieldNameMap.set(
        node.fieldName,
        generateFieldName(node.fieldName)
      );
    }
    if (node.type === "repeater" && node.category === "layout") {
      const name = String(node.props.fieldName ?? "items");
      fieldNameMap.set(name, generateFieldName(name));
    }

    node.children?.forEach(collectFields);
  };

  collectFields(location.node);

  // Remap conditions that reference copied fields.
  const remapConditionGroup = (
    group: ConditionGroup
  ): ConditionGroup => ({
    ...group,

    conditions: group.conditions.map(
      (condition) => {
        if ("conditions" in condition) {
          return remapConditionGroup(condition);
        }

        return {
          ...condition,

          field:
            fieldNameMap.get(condition.field) ??
            condition.field,
        };
      }
    ),
  });

  // Clone the complete subtree.
  const clonedNode = structuredClone(
    location.node
  );

  const regenerate = (
    node: AnyFormNode
  ): AnyFormNode => {
    node.id = generateId("node");

    if (node.category === "field") {
      node.fieldName =
        fieldNameMap.get(node.fieldName) ??
        node.fieldName;

      if (node.validation) {
        node.validation = node.validation.map(
          (rule) => ({
            ...rule,
            id: generateId("rule"),
            value: rule.type === "matchesField" && typeof rule.value === "string"
              ? fieldNameMap.get(rule.value) ?? rule.value : rule.value,
          })
        );
      }
      if (node.calculation) {
        let expression = node.calculation.expression;
        for (const [oldName, newName] of fieldNameMap) expression = mapCalculationReferences(expression, oldName, newName);
        node.calculation = { expression };
      }
      if (node.dataSource?.params) node.dataSource = { ...node.dataSource,
        params: Object.fromEntries(Object.entries(node.dataSource.params).map(([key, param]) => [key,
          param.type === "field" ? { ...param, field: { ...param.field,
            fieldName: fieldNameMap.get(param.field.fieldName) ?? param.field.fieldName } } : param])) };
    }
    if (node.type === "repeater" && node.category === "layout") {
      const name = String(node.props.fieldName ?? "items");
      node.props.fieldName = fieldNameMap.get(name) ?? name;
    }

    if (node.conditions) {
      node.conditions = node.conditions.map(
        (rule) => ({
          ...rule,

          id: generateId("condition"),

          when: remapConditionGroup(rule.when),
        })
      );
    }

    if (node.events) {
      for (const actions of Object.values(
        node.events
      )) {
        actions?.forEach((action) => {
          action.id = generateId("action");
          if (action.when) action.when = remapConditionGroup(action.when);
          if (action.validationScope?.type === "fields") action.validationScope.fields =
            action.validationScope.fields.map((field) => fieldNameMap.get(field) ?? field);
          if (action.type !== "custom" && action.payload) {
            if (typeof action.payload.fieldName === "string") action.payload.fieldName =
              fieldNameMap.get(action.payload.fieldName) ?? action.payload.fieldName;
            if (action.type === "setValues" && action.payload.values && typeof action.payload.values === "object" && !Array.isArray(action.payload.values))
              action.payload.values = Object.fromEntries(Object.entries(action.payload.values).map(([field, value]) =>
                [fieldNameMap.get(field) ?? field, value]));
          }
        });
      }
    }

    if (node.children) {
      node.children =
        node.children.map(regenerate);
    }

    return node;
  };

  const duplicatedNode = regenerate(clonedNode);

  if (duplicatedNode.name) {
    duplicatedNode.name += " (Copy)";
  }

  const target = destination ?? {
    parentId: location.parentId,
    index: location.index + 1,
  };

  const updatedSchema = addNode(
    schema,
    duplicatedNode,
    target,
    registry,
  );

  return {
    schema: updatedSchema,
    node: duplicatedNode,
  };
};
