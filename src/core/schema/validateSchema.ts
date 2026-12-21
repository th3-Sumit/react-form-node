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
  const referencedFields: Array<{ path: string; field: string; scope: string }> = [];
  const referencedSteps: Array<{ path: string; stepId: string }> = [];
  const calculationDependencies = new Map<string, string[]>();
  const ruleIds = new Set<string>();
  const actionIds = new Set<string>();
  const nodeEvents = new Set(["click", "change", "blur", "focus", "uploadSuccess", "uploadError", "fileRemove"]);
  const formEvents = new Set(["mount", "submit", "submitSuccess", "submitError", "reset", "stepLeave", "stepEnter", "stepChange"]);
  const visited = new WeakSet<object>();
  let formMode: "single" | "multiStep" = "single";

  const addError = (
    path: string,
    message: string
  ) => {
    errors.push({ path, message });
  };

  const validateGroup = (group: unknown, path: string, depth = 0, scope = "root"): void => {
    if (depth > 8 || !isObject(group) || (group.logic !== "and" && group.logic !== "or") ||
      !Array.isArray(group.conditions) || group.conditions.length === 0 || group.conditions.length > 100) {
      addError(path, "Condition group is invalid or exceeds its limits");
      return;
    }
    group.conditions.forEach((condition: unknown, index: number) => {
      const current = `${path}.conditions[${index}]`;
      if (isObject(condition) && "conditions" in condition) validateGroup(condition, current, depth + 1, scope);
      else if (!isObject(condition) || !isNonEmptyString(condition.field) || !isNonEmptyString(condition.operator))
        addError(current, "Condition is incomplete");
      else referencedFields.push({ path: `${current}.field`, field: condition.field, scope });
    });
  };

  const jsonSafe = (value: unknown, seen = new WeakSet<object>(), depth = 0): boolean => {
    if (depth > 64) return false;
    if (value === undefined || value === null || typeof value === "string" || typeof value === "boolean") return true;
    if (typeof value === "number") return Number.isFinite(value);
    if (typeof value !== "object" || seen.has(value)) return false;
    if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) return false;
    seen.add(value);
    if (!Array.isArray(value) && Object.keys(value).some((key) => ["__proto__", "constructor", "prototype"].includes(key))) return false;
    const entries = Array.isArray(value) ? value : Object.values(value);
    const safe = entries.every((item) => jsonSafe(item, seen, depth + 1));
    seen.delete(value);
    return safe;
  };
  let expressionCount = 0;
  const validateExpression = (expression: unknown, path: string, depth: number, dependencies: string[], scope = "root"): void => {
    if (++expressionCount > 1000 || depth > 16 || !isObject(expression)) {
      addError(path, "Calculation expression is invalid or too complex"); return;
    }
    if (expression.type === "literal") {
      if (expression.value !== null && typeof expression.value !== "number") addError(`${path}.value`, "Use a numeric literal");
    } else if (expression.type === "field") {
      if (!isObject(expression.field) || !["root", "record"].includes(String(expression.field.scope)) ||
        (expression.field.scope === "record" && scope === "root") || !isNonEmptyString(expression.field.fieldName))
        addError(`${path}.field`, "Valid field reference is required");
      else dependencies.push(`${expression.field.scope === "record" ? scope : "root"}:${expression.field.fieldName}`);
    } else if (expression.type === "aggregate") {
      if (!["count", "sum", "average", "min", "max"].includes(String(expression.name)) ||
        !isNonEmptyString(expression.collection) || expression.name !== "count" && !isNonEmptyString(expression.fieldName))
        addError(path, "Collection aggregate is invalid");
      else if (scope !== "root") addError(path, "Collection aggregates are only supported at form level");
      else dependencies.push(`root:${expression.collection}`);
    } else if (expression.type === "operation" || expression.type === "function") {
      const operation = expression.type === "operation";
      const name = operation ? expression.operator : expression.name;
      const allowed = operation ? ["add", "subtract", "multiply", "divide", "modulo"]
        : ["sum", "average", "min", "max", "round", "floor", "ceil", "abs", "clamp"];
      const children = operation ? expression.operands : expression.args;
      if (!(allowed.includes(String(name)) || !operation && /^[a-zA-Z][\w.-]*:[a-zA-Z][\w.-]*$/.test(String(name))) ||
        !Array.isArray(children) || children.length > 20 ||
        (operation && children.length < 2) || (!operation && children.length < 1)) {
        addError(path, "Calculation operation or arguments are invalid"); return;
      }
      children.forEach((item: unknown, index: number) => validateExpression(item, `${path}.${operation ? "operands" : "args"}[${index}]`, depth + 1, dependencies, scope));
    } else addError(`${path}.type`, "Unknown calculation expression type");
  };
  const validateEvents = (events: unknown, path: string, allowed: Set<string>, scope = "root") => {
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
        if (!isNonEmptyString(action.type)) addError(`${current}.type`, "Action type is required");
        if (action.type === "custom" && !isNonEmptyString(action.handler)) addError(`${current}.handler`, "Custom handler is required");
        if (action.payload !== undefined && (!isObject(action.payload) || !jsonSafe(action.payload)))
          addError(`${current}.payload`, "Payload must be a JSON object");
        if (action.when !== undefined) validateGroup(action.when, `${current}.when`, 0, scope);
        if (action.validationScope !== undefined) {
          const scope = action.validationScope;
          if (!isObject(scope) || !["form", "fields", "currentStep"].includes(String(scope.type)))
            addError(`${current}.validationScope`, "Unknown validation scope");
          else if (scope.type === "fields") {
            if (!Array.isArray(scope.fields) || scope.fields.length === 0 || !scope.fields.every(isNonEmptyString))
              addError(`${current}.validationScope.fields`, "Select at least one field");
            else scope.fields.forEach((field: string, fieldIndex: number) => referencedFields.push({ path: `${current}.validationScope.fields[${fieldIndex}]`, field, scope: "root" }));
          }
        }
        const targetTypes = new Set(["setValue", "clearValue", "setError", "clearError", "focusField", "setFieldOptions", "reloadDataSource", "clearDataSourceOptions"]);
        if (action.type === "goToStep") {
          if (!isObject(action.payload) || !isNonEmptyString(action.payload.stepId))
            addError(`${current}.payload.stepId`, "Target step ID is required");
          else referencedSteps.push({ path: `${current}.payload.stepId`, stepId: action.payload.stepId });
        }
        if (targetTypes.has(String(action.type)) && isObject(action.payload) && isNonEmptyString(action.payload.fieldName))
          referencedFields.push({ path: `${current}.payload.fieldName`, field: action.payload.fieldName, scope });
        if (action.type === "setValues" && isObject(action.payload) && isObject(action.payload.values))
          Object.keys(action.payload.values).forEach((field) => referencedFields.push({ path: `${current}.payload.values.${field}`, field, scope }));
      });
    }
  };

  const validateNode = (
    node: unknown,
    path: string,
    parentType: string | null = null,
    scope = "root"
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
    if (node.type === "step" && (parentType !== null || formMode !== "multiStep"))
      addError(`${path}.type`, "Steps are allowed only at the root of multi-step forms");
    if (node.type === "tabPanel" && parentType !== "tabs")
      addError(`${path}.type`, "Tab panels must be inside Tabs");
    if (node.type === "accordionItem" && parentType !== "accordion")
      addError(`${path}.type`, "Accordion items must be inside Accordion");
    if (parentType === "tabs" && node.type !== "tabPanel")
      addError(`${path}.type`, "Tabs may contain only tab panels");
    if (parentType === "accordion" && node.type !== "accordionItem")
      addError(`${path}.type`, "Accordions may contain only accordion items");
    if (formMode === "multiStep" && parentType === null && node.type !== "step")
      addError(`${path}.type`, "Multi-step form content must be inside a step");
    if (node.type === "repeater") {
      if (scope !== "root") addError(`${path}.type`, "Nested repeatable groups are not supported");
      const name = isObject(node.props) ? node.props.fieldName : undefined;
      if (!isNonEmptyString(name)) addError(`${path}.props.fieldName`, "Collection field name is required");
      else if (fieldNames.has(`root:${name}`)) addError(`${path}.props.fieldName`, "Duplicate collection field name");
      else fieldNames.add(`root:${name}`);
      const min = isObject(node.props) ? node.props.minItems ?? 0 : 0;
      const max = isObject(node.props) ? node.props.maxItems ?? 100 : 100;
      const initial = isObject(node.props) ? node.props.initialItems ?? min : min;
      if (![min, max, initial].every((value) => typeof value === "number" && Number.isInteger(value) && value >= 0) ||
        Number(max) < Number(min) || Number(initial) < Number(min) || Number(initial) > Number(max))
        addError(`${path}.props`, "Repeatable group limits are invalid");
    }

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
    validateEvents(node.events, `${path}.events`, nodeEvents, scope);

    if (node.category === "field") {
      if (!isNonEmptyString(node.fieldName)) {
        addError(
          `${path}.fieldName`,
          "Field name is required"
        );
      } else if (fieldNames.has(`${scope}:${node.fieldName}`)) {
        addError(
          `${path}.fieldName`,
          "Duplicate field name"
        );
      } else {
        fieldNames.add(`${scope}:${node.fieldName}`);
      }
      if (node.calculation !== undefined) {
        if (!isObject(node.calculation)) addError(`${path}.calculation`, "Calculation must be an object");
        else {
          const dependencies: string[] = [];
          validateExpression(node.calculation.expression, `${path}.calculation.expression`, 0, dependencies, scope);
          if (isNonEmptyString(node.fieldName)) calculationDependencies.set(`${scope}:${node.fieldName}`, dependencies);
        }
      }
      if (node.dataSource !== undefined) {
        const source = node.dataSource;
        if (!isObject(source) || source.type !== "registered" || !isNonEmptyString(source.name) ||
          source.loadOn !== undefined && !["mount", "dependenciesChange", "manual"].includes(String(source.loadOn)))
          addError(`${path}.dataSource`, "Registered data source is invalid");
        else if (source.debounceMs !== undefined &&
          (typeof source.debounceMs !== "number" || source.debounceMs < 0 || source.debounceMs > 5000) ||
          isObject(source.cache) && source.cache.ttlMs !== undefined &&
          (typeof source.cache.ttlMs !== "number" || source.cache.ttlMs < 0 || source.cache.ttlMs > 86_400_000))
          addError(`${path}.dataSource`, "Data source timing is invalid");
        else if (source.params !== undefined) {
          if (!isObject(source.params)) addError(`${path}.dataSource.params`, "Parameters must be an object");
          else for (const [key, param] of Object.entries(source.params)) {
            if (!isObject(param)) addError(`${path}.dataSource.params.${key}`, "Parameter is invalid");
            else if (param.type === "field" && isObject(param.field) &&
              ["root", "record"].includes(String(param.field.scope)) && isNonEmptyString(param.field.fieldName)) {
              if (param.field.scope === "record" && scope === "root")
                addError(`${path}.dataSource.params.${key}`, "Record parameter requires a repeatable group");
              referencedFields.push({ path: `${path}.dataSource.params.${key}`, field: param.field.fieldName,
                scope: param.field.scope === "record" ? scope : "root" });
            }
            else if (param.type !== "literal" || !jsonSafe(param.value))
              addError(`${path}.dataSource.params.${key}`, "Parameter must be a root field reference or JSON literal");
          }
        }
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
          else referencedFields.push({ path: `${current}.value`, field: rule.value, scope });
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
          validateGroup(rule.when, `${current}.when`, 0, scope);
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
            `${path}.children[${index}]`,
            String(node.type),
            node.type === "repeater" && isNonEmptyString(node.id) ? node.id : scope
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

  if (!jsonSafe(schema)) addError("schema", "Schema must contain only finite JSON values without cycles");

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
    if (schema.settings.mode !== undefined && schema.settings.mode !== "single" && schema.settings.mode !== "multiStep")
      addError("settings.mode", "Unknown form mode");
    formMode = schema.settings.mode === "multiStep" ? "multiStep" : "single";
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
    if (formMode === "multiStep" && schema.nodes.length === 0) addError("nodes", "Multi-step forms need at least one step");
    schema.nodes.forEach((node, index) => {
      validateNode(node, `nodes[${index}]`);
    });
    referencedFields.forEach(({ path, field, scope }) => {
      if (!fieldNames.has(`${scope}:${field}`) && !fieldNames.has(`root:${field}`))
        addError(path, `Referenced field "${field}" was not found`);
    });
    for (const [field, dependencies] of calculationDependencies) for (const dependency of dependencies) {
      if (!fieldNames.has(dependency)) addError(`calculation.${field}`, `Referenced field "${dependency}" was not found`);
    }
    const visitedCalculations = new Set<string>();
    const activeCalculations = new Set<string>();
    const checkCycle = (name: string): void => {
      if (activeCalculations.has(name)) { addError(`calculation.${name}`, "Circular calculation dependency"); return; }
      if (visitedCalculations.has(name)) return;
      activeCalculations.add(name);
      for (const dependency of calculationDependencies.get(name) ?? [])
        if (calculationDependencies.has(dependency)) checkCycle(dependency);
      activeCalculations.delete(name);
      visitedCalculations.add(name);
    };
    for (const name of calculationDependencies.keys()) checkCycle(name);
    const stepIds = new Set(schema.nodes.filter((node) => isObject(node) && node.type === "step")
      .map((node) => isObject(node) ? node.id : undefined));
    if (isObject(schema.settings) && isObject(schema.settings.multiStep) &&
      schema.settings.multiStep.initialStepId !== undefined && !stepIds.has(schema.settings.multiStep.initialStepId))
      addError("settings.multiStep.initialStepId", "Initial step was not found");
    referencedSteps.forEach(({ path, stepId }) => {
      if (!stepIds.has(stepId)) addError(path, `Referenced step "${stepId}" was not found`);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
