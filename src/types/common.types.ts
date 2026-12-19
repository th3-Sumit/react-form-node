export type JsonPrimitive = string | number | boolean | null;

export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];

export interface JsonObject {
  [key: string]: JsonValue;
}

export type NodeId = string;

export type FormId = string;

export type FieldName = string;

export type FormValues = Record<FieldName, JsonValue>;
