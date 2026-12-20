import type { FieldNode, JsonValue } from "../../types";

export const deepEqualJson = (left: JsonValue | undefined, right: JsonValue | undefined): boolean => {
  if (Object.is(left, right)) return true;
  if (left === null || right === null || left === undefined || right === undefined) return false;
  if (typeof left !== "object" || typeof right !== "object") return false;
  if (Array.isArray(left) || Array.isArray(right)) return Array.isArray(left) && Array.isArray(right) &&
    left.length === right.length && left.every((item, index) => deepEqualJson(item, right[index]));
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every((key) =>
    Object.prototype.hasOwnProperty.call(right, key) && deepEqualJson(left[key], right[key]));
};

export const isEmptyValue = (value: JsonValue | undefined, node?: FieldNode): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (node?.type === "dateRange") return typeof value !== "object" ||
    value.start === "" && value.end === "";
  if (node?.type === "signature") return typeof value !== "object" ||
    !(typeof value.typedName === "string" && value.typedName.trim() ||
      Array.isArray(value.strokes) && value.strokes.length > 0);
  if (node?.type === "file" || node?.type === "imageUpload") return typeof value !== "object" ||
    typeof value.name !== "string" || typeof value.size !== "number" || typeof value.type !== "string";
  return false;
};
