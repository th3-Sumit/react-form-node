import type { JsonValue } from "../../types";

export const isSafeJsonValue = (value: unknown, depth = 0, seen = new WeakSet<object>()): value is JsonValue => {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value !== "object" || depth > 20 || seen.has(value)) return false;
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
    return false;
  seen.add(value);
  const valid = Array.isArray(value) ? value.every((item) => isSafeJsonValue(item, depth + 1, seen))
    : Object.entries(value).every(([key, item]) => !["__proto__", "constructor", "prototype"].includes(key) &&
      isSafeJsonValue(item, depth + 1, seen));
  seen.delete(value);
  return valid;
};
