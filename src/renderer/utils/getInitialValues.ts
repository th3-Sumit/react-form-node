import type {
  FormSchema,
  FormValues,
} from "../../types";

import {
  flattenNodes,
} from "../../core/engine";

export const getInitialValues = (
  schema: FormSchema,
  defaultValues: FormValues = {}
): FormValues => {
  const entries = flattenNodes(schema)
    .filter(({ node }) => node.category === "field")
    .flatMap(({ node }) => {
      if (node.category !== "field") {
        return [];
      }

      const fieldName = node.fieldName;

      const hasDefaultValue =
        Object.prototype.hasOwnProperty.call(
          defaultValues,
          fieldName
        );

      const value = hasDefaultValue
        ? defaultValues[fieldName]
        : node.defaultValue ?? null;

      return [
        [
          fieldName,
          structuredClone(value),
        ] as const,
      ];
    });

  return Object.fromEntries(entries);
};