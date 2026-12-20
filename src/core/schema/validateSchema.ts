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
  const referencedFields: Array<{ path: string; field: string }> = [];
  const ruleIds = new Set<string>();
  const actionIds = new Set<string>();
  const nodeEvents = new Set(["click", "change", "blur", "focus", "uploadSuccess", "uploadError", "fileRemove"]);
  const formEvents = new Set(["mount", "submit", "submitSuccess", "submitError", "reset", "stepChange"]);
  const actionTypes = new Set(["submit", "reset", "validate", "setValue", "setValues", "clearValue", "setError", "clearError", "focusField", "setFieldOptions", "nextStep", "previousStep", "goToStep", "custom"]);
  const visited = new WeakSet<object>();

  const addError = (
    path: string,
    message: string
  ) => {
    errors.push({ path, message });
  };

  const validateGroup = (group: unknown, path: string, depth = 0): void => {
    if (depth > 8 || !isObject(group) || (group.logic !== "and" && group.logic !== "or") ||
      !Array.isArray(group.conditions) || group.conditions.length === 0 || group.conditions.length > 100) {
      addError(path, "Condition group is invalid or exceeds its limits");
      return;
    }
    group.conditions.forEach((condition: unknown, index: number) => {
      const current = `${path}.conditions[${index}]`;
      if (isObject(condition) && "conditions" in condition) validateGroup(condition, current, depth + 1);
      else if (!isObject(condition) || !isNonEmptyString(condition.field) || !isNonEmptyString(condition.operator))
        addError(current, "Condition is incomplete");
      else referencedFields.push({ path: `${current}.field`, field: condition.field });
    });
  };

  const jsonSafe = (value: unknown, seen = new WeakSet<object>()): boolean => {
    if (value === null || typeof value === "string" || typeof value === "boolean") return true;
    if (typeof value === "number") return Number.isFinite(value);
    if (typeof value !== "object" || seen.has(value)) return false;
    seen.add(value);
    const entries = Array.isArray(value) ? value : Object.values(value);
    const safe = entries.every((item) => jsonSafe(item, seen));
    seen.delete(value);
    return safe;
  };
  const validateEvents = (events: unknown, path: string, allowed: Set<string>) => {
    if (events === undefined) return;
    if (!isObject(events)) { addError(path, "Events must be an object"); return; }
    for (const [name, actions] of Object.entries(events)) {
      const eventPath = `${path}.${name}`;
      if (!allowed.has(name)) addError(eventPath, "Unknown event");
      if (!Array.isArray(actions)) { addError(eventPath, "Event actions must be an array"); continue; }
      actions.forEach((action: unknown, index: number) => {
        const current = `${eventPath}[${index}]`;
        if (!isObject(action)) { addError(current, "Action must be an object"); return; }
        if (!isNonEmptyString(action.id)) addError(`${current}.id`, "Action ID is required");
        else if (actionIds.has(action.id)) addError(`${current}.id`, "Duplicate action ID");
        else actionIds.add(action.id);
        if (!isNonEmptyString(action.type) || !actionTypes.has(action.type)) addError(`${current}.type`, "Unknown action type");
        if (action.type === "custom" && !isNonEmptyString(action.handler)) addError(`${current}.handler`, "Custom handler is required");
        if (action.payload !== undefined && (!isObject(action.payload) || !jsonSafe(action.payload)))
          addError(`${current}.payload`, "Payload must be a JSON object");
        if (action.when !== undefined) validateGroup(action.when, `${current}.when`);
        if (action.validationScope !== undefined) {
          const scope = action.validationScope;
          if (!isObject(scope) || !["form", "fields", "currentStep"].includes(String(scope.type)))
            addError(`${current}.validationScope`, "Unknown validation scope");
          else if (scope.type === "fields") {
            if (!Array.isArray(scope.fields) || scope.fields.length === 0 || !scope.fields.every(isNonEmptyString))
              addError(`${current}.validationScope.fields`, "Select at least one field");
            else scope.fields.forEach((field: string, fieldIndex: number) => referencedFields.push({ path: `${current}.validationScope.fields[${fieldIndex}]`, field }));
          }
        }
        const targetTypes = new Set(["setValue", "clearValue", "setError", "clearError", "focusField", "setFieldOptions"]);
        if (targetTypes.has(String(action.type)) && isObject(action.payload) && isNonEmptyString(action.payload.fieldName))
          referencedFields.push({ path: `${current}.payload.fieldName`, field: action.payload.fieldName });
        if (action.type === "setValues" && isObject(action.payload) && isObject(action.payload.values))
          Object.keys(action.payload.values).forEach((field) => referencedFields.push({ path: `${current}.payload.values.${field}`, field }));
      });
    }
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
    validateEvents(node.events, `${path}.events`, nodeEvents);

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
      if (Array.isArray(node.validation)) node.validation.forEach((rule: unknown, index: number) => {
        const current = `${path}.validation[${index}]`;
        if (!isObject(rule) || !isNonEmptyString(rule.id) || !isNonEmptyString(rule.type)) {
          addError(current, "Validation rule requires an ID and type");
          return;
        }
        if (ruleIds.has(rule.id)) addError(`${current}.id`, "Duplicate rule ID");
        else ruleIds.add(rule.id);
        if (rule.type === "matchesField") {
          if (!isNonEmptyString(rule.value)) addError(`${current}.value`, "Referenced field is required");
          else referencedFields.push({ path: `${current}.value`, field: rule.value });
        }
      });
    }

    if (node.conditions !== undefined) {
      if (!Array.isArray(node.conditions)) addError(`${path}.conditions`, "Conditional rules must be an array");
      else node.conditions.forEach((rule: unknown, index: number) => {
        const current = `${path}.conditions[${index}]`;
        if (!isObject(rule) || !isNonEmptyString(rule.id) || !isNonEmptyString(rule.effect))
          addError(current, "Conditional rule requires an ID and effect");
        else {
          if (ruleIds.has(rule.id)) addError(`${current}.id`, "Duplicate rule ID");
          else ruleIds.add(rule.id);
          validateGroup(rule.when, `${current}.when`);
        }
      });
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
    validateEvents(schema.events, "events", formEvents);
    schema.nodes.forEach((node, index) => {
      validateNode(node, `nodes[${index}]`);
    });
    referencedFields.forEach(({ path, field }) => {
      if (!fieldNames.has(field)) addError(path, `Referenced field "${field}" was not found`);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
