import type { FormValues, JsonObject, JsonValue } from "./common.types";
import type { FieldOption } from "../components/shared/fieldOptions";

export type DataSourceParam = { type: "literal"; value: JsonValue } |
  { type: "field"; field: { scope: "root" | "record"; fieldName: string } };
export interface FieldDataSource {
  type: "registered";
  name: string;
  params?: Record<string, DataSourceParam>;
  loadOn?: "mount" | "dependenciesChange" | "manual";
  clearValueOnDependencyChange?: boolean;
  debounceMs?: number;
  cache?: { enabled: boolean; ttlMs?: number };
}
export interface DataSourceContext {
  formId: string;
  nodeId: string;
  fieldName: string;
  params: JsonObject;
  values: Readonly<FormValues>;
  signal: AbortSignal;
  itemId?: string;
  recordIndex?: number;
}
export type DataSourceHandler = (context: DataSourceContext) => FieldOption[] | Promise<FieldOption[]>;
export type DataSourceHandlers = Record<string, DataSourceHandler>;
