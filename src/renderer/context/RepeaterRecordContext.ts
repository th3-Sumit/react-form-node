import { createContext } from "react";
import type { FieldNode, JsonObject, JsonValue } from "../../types";

export interface RepeaterRecordContextValue {
  collectionName: string;
  index: number;
  itemId: string;
  values: JsonObject;
  fields: ReadonlyMap<string, FieldNode>;
  setField: (fieldName: string, value: JsonValue) => void;
}

export const RepeaterRecordContext = createContext<RepeaterRecordContextValue | null>(null);
