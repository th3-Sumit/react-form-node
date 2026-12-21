import type { JsonPrimitive } from "./common.types";

export type CalculationExpression =
  | { type: "literal"; value: JsonPrimitive }
  | { type: "field"; field: { scope: "root" | "record"; fieldName: string } }
  | { type: "operation"; operator: "add" | "subtract" | "multiply" | "divide" | "modulo"; operands: CalculationExpression[] }
  | { type: "function"; name: (string & {}) | "sum" | "average" | "min" | "max" | "round" | "floor" | "ceil" | "abs" | "clamp"; args: CalculationExpression[] }
  | { type: "aggregate"; name: "count" | "sum" | "average" | "min" | "max"; collection: string; fieldName?: string };

export interface CalculationConfig { expression: CalculationExpression }
