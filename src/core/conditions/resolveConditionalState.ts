import type { AnyFormNode, FormValues } from "../../types";
import type { FieldNode } from "../../types";
import type { ConditionalState } from "./condition.types";
import { evaluateConditionGroup } from "./evaluateCondition";
import type { ConditionOperatorRegistry } from "./conditionRegistry";

export const resolveConditionalState = (node: AnyFormNode, values: Readonly<FormValues>, fields: ReadonlyMap<string, FieldNode>,
  operators?: ConditionOperatorRegistry): ConditionalState => {
  const rules = (node.conditions ?? []).filter((rule) => rule.enabled !== false);
  const results = rules.map((rule) => ({ rule, result: evaluateConditionGroup(rule.when, values, fields,
    "group", 0, { count: 0 }, new WeakSet<object>(), operators) }));
  const matched = results.filter(({ result }) => result.matches).map(({ rule }) => rule);
  const showRules = rules.filter((rule) => rule.effect === "show");
  const enableRules = rules.filter((rule) => rule.effect === "enable");
  return {
    visible: (!showRules.length || matched.some((rule) => rule.effect === "show")) && !matched.some((rule) => rule.effect === "hide"),
    enabled: (!enableRules.length || matched.some((rule) => rule.effect === "enable")) && !matched.some((rule) => rule.effect === "disable"),
    required: matched.some((rule) => rule.effect === "optional") ? false : matched.some((rule) => rule.effect === "require") ? true : undefined,
    matchedRuleIds: matched.map((rule) => rule.id),
    diagnostics: results.flatMap(({ rule, result }) => result.diagnostics.map((item) => ({ ...item, path: `${rule.id}.${item.path}` }))),
  };
};
