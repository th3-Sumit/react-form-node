import type {
  AnyFormNode,
  FormSchema,
  FormValues,
  JsonValue,
} from "../../types";

export const getSubmissionValues = (
  schema: FormSchema,
  values: FormValues
): FormValues => {
  const entries: [string, JsonValue][] = [];

  const walk = (
    nodes: AnyFormNode[]
  ) => {
    for (const node of nodes) {
      if (node.hidden || node.disabled) {
        continue;
      }

      if (node.category === "field") {
        const hasValue =
          Object.prototype.hasOwnProperty.call(
            values,
            node.fieldName
          );

        entries.push([
          node.fieldName,
          structuredClone(
            hasValue
              ? values[node.fieldName]
              : node.defaultValue ?? null
          ),
        ]);
      }

      if (node.children?.length) {
        walk(node.children);
      }
    }
  };

  walk(schema.nodes);

  return Object.fromEntries(entries);
};