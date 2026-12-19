import { SCHEMA_VERSION } from "@/types/schema.constants";

export interface SchemaValidationIssue {
  path: string;
  message: string;
}

export interface SchemaValidationResult {
  valid: boolean;
  errors: SchemaValidationIssue[];
}

const isObject = (
  value: unknown
): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

const isNonEmptyString = (
  value: unknown
): value is string => {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
};

export const validateSchema = (
  schema: unknown
): SchemaValidationResult => {
  const errors: SchemaValidationIssue[] = [];

  const nodeIds = new Set<string>();
  const fieldNames = new Set<string>();
  const visited = new WeakSet<object>();

  const addError = (
    path: string,
    message: string
  ) => {
    errors.push({ path, message });
  };

  const validateNode = (
    node: unknown,
    path: string
  ) => {
    if (!isObject(node)) {
      addError(path, "Node must be an object");
      return;
    }

    if (visited.has(node)) {
      addError(path, "Repeated or circular node reference");
      return;
    }

    visited.add(node);

    if (!isNonEmptyString(node.id)) {
      addError(`${path}.id`, "Node ID is required");
    } else if (nodeIds.has(node.id)) {
      addError(`${path}.id`, "Duplicate node ID");
    } else {
      nodeIds.add(node.id);
    }

    if (!isNonEmptyString(node.type)) {
      addError(`${path}.type`, "Node type is required");
    }

    const categories = [
      "field",
      "layout",
      "content",
      "action",
    ];

    if (!categories.includes(String(node.category))) {
      addError(
        `${path}.category`,
        "Invalid node category"
      );
    }

    if (!isObject(node.props)) {
      addError(
        `${path}.props`,
        "Node props must be an object"
      );
    }

    if (node.category === "field") {
      if (!isNonEmptyString(node.fieldName)) {
        addError(
          `${path}.fieldName`,
          "Field name is required"
        );
      } else if (fieldNames.has(node.fieldName)) {
        addError(
          `${path}.fieldName`,
          "Duplicate field name"
        );
      } else {
        fieldNames.add(node.fieldName);
      }
    }

    if (
      node.category === "layout" &&
      !Array.isArray(node.children)
    ) {
      addError(
        `${path}.children`,
        "Layout nodes must contain a children array"
      );
    }

    if (node.children !== undefined) {
      if (!Array.isArray(node.children)) {
        addError(
          `${path}.children`,
          "Children must be an array"
        );
      } else {
        node.children.forEach((child, index) => {
          validateNode(
            child,
            `${path}.children[${index}]`
          );
        });
      }
    }
  };

  if (!isObject(schema)) {
    addError("schema", "Schema must be an object");

    return {
      valid: false,
      errors,
    };
  }

  if (!isNonEmptyString(schema.id)) {
    addError("id", "Form ID is required");
  }

  if (!isNonEmptyString(schema.name)) {
    addError("name", "Form name is required");
  }

  if (schema.schemaVersion !== SCHEMA_VERSION) {
    addError(
      "schemaVersion",
      "Unsupported schema version"
    );
  }

  if (!isObject(schema.settings)) {
    addError("settings", "Form settings are required");
  } else {
    const { breakpoints } = schema.settings;

    if (!isObject(breakpoints)) {
      addError(
        "settings.breakpoints",
        "Breakpoints are required"
      );
    } else {
      const { tablet, desktop } = breakpoints;

      if (
        typeof tablet !== "number" ||
        typeof desktop !== "number" ||
        !Number.isFinite(tablet) ||
        !Number.isFinite(desktop) ||
        tablet <= 0 ||
        desktop <= tablet
      ) {
        addError(
          "settings.breakpoints",
          "Breakpoints must be positive and ascending"
        );
      }
    }
  }

  if (!Array.isArray(schema.nodes)) {
    addError("nodes", "Nodes must be an array");
  } else {
    schema.nodes.forEach((node, index) => {
      validateNode(node, `nodes[${index}]`);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};