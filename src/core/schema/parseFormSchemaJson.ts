import type { FormSchema } from "../../types";
import { validateSchema } from "./validateSchema";

export const parseFormSchemaJson = (json: string): FormSchema => {
  if (json.length > 2_000_000) throw new Error("Form file is too large.");
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error("The file is not valid JSON.");
  }

  const result = validateSchema(value);
  if (!result.valid) {
    const first = result.errors[0];
    throw new Error(`Invalid form schema: ${first.path}: ${first.message}`);
  }

  return value as FormSchema;
};
