import type { FormSchema } from "../../types";
import { validateSchema } from "./validateSchema";

export const serializeFormSchema = (schema: FormSchema): string => {
  const result = validateSchema(schema);
  if (!result.valid) throw new Error(`Cannot export invalid form: ${result.errors[0].path}: ${result.errors[0].message}`);
  return JSON.stringify(schema, null, 2);
};
