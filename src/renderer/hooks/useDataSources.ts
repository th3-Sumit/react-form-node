"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DataSourceHandlers, FieldDataSource, FormSchema, FormValues, JsonObject, JsonValue } from "../../types";
import type { FieldOption } from "../../components/shared/fieldOptions";
import { isOptionValue, optionKey } from "../../components/shared/fieldOptions";
import { flattenNodes } from "../../core/engine";

export type DataSourceStatus = "idle" | "loading" | "success" | "empty" | "error";
interface Descriptor { id: string; fieldName: string; source: FieldDataSource; params: JsonObject; key: string; ready: boolean }

export const resolveDataSourceParams = (source: FieldDataSource, values: FormValues,
  record?: JsonObject): { params: JsonObject; ready: boolean } => {
  const params: JsonObject = Object.create(null);
  let ready = true;
  for (const [name, param] of Object.entries(source.params ?? {})) {
    if (param.type === "literal") params[name] = param.value;
    else {
      const value = param.field.scope === "record" ? record?.[param.field.fieldName] : values[param.field.fieldName];
      if (value == null || value === "") ready = false;
      params[name] = value ?? null;
    }
  }
  return { params, ready };
};

export const validateDataSourceOptions = (value: unknown): FieldOption[] => {
  if (!Array.isArray(value) || value.length > 1000) throw new Error("Data source must return at most 1000 options.");
  const ids = new Set<string>();
  return value.map((item: unknown) => {
    if (!item || typeof item !== "object" || Array.isArray(item) || !("id" in item) || !("label" in item) || !("value" in item) ||
      typeof item.id !== "string" || typeof item.label !== "string" || !isOptionValue(item.value as JsonValue) || ids.has(item.id))
      throw new Error("Data source returned an invalid option.");
    ids.add(item.id);
    return { id: item.id, label: item.label, value: item.value,
      disabled: "disabled" in item && item.disabled === true } as FieldOption;
  });
};

export const useDataSources = (schema: FormSchema, values: FormValues, handlers: DataSourceHandlers | undefined,
  setValue: (name: string, value: JsonValue) => void) => {
  const [options, setOptions] = useState<Record<string, FieldOption[]>>({});
  const [statuses, setStatuses] = useState<Record<string, DataSourceStatus>>({});
  const [reloads, setReloads] = useState<Record<string, number>>({});
  const [epoch, setEpoch] = useState(0);
  const running = useRef(new Map<string, { key: string; abort: AbortController }>());
  const cache = useRef(new Map<string, { until: number; options: FieldOption[] }>());
  const loaded = useRef(new Map<string, string>());
  const valuesRef = useRef(values);
  const handlersRef = useRef(handlers);
  const setValueRef = useRef(setValue);
  useLayoutEffect(() => {
    valuesRef.current = values;
    handlersRef.current = handlers;
    setValueRef.current = setValue;
  }, [values, handlers, setValue]);
  const repeaterIds = useMemo(() => new Set(flattenNodes(schema).filter(({ node }) => node.type === "repeater")
    .map(({ node }) => node.id)), [schema]);
  const descriptors = useMemo(() => flattenNodes(schema).flatMap(({ node, path }): Descriptor[] => {
    if (node.category !== "field" || !node.dataSource || path.some((id) => repeaterIds.has(id))) return [];
    const { params, ready } = resolveDataSourceParams(node.dataSource, values);
    const key = JSON.stringify([schema.id, node.id, node.dataSource.name,
      node.dataSource.loadOn === "mount" ? {} : params, reloads[node.fieldName] ?? 0, epoch]);
    return [{ id: node.id, fieldName: node.fieldName, source: node.dataSource, params, key, ready }];
  }), [schema, values, reloads, epoch, repeaterIds]);
  const keys = JSON.stringify(descriptors.map(({ id, fieldName, key, ready }) => [id, fieldName, key, ready]));

  useEffect(() => {
    const current = new Set(descriptors.map((item) => item.fieldName));
    for (const [name, request] of running.current) if (!current.has(name)) {
      request.abort.abort(); running.current.delete(name);
    }
    for (const item of descriptors) {
      const previous = running.current.get(item.fieldName);
      if (previous?.key === item.key || loaded.current.get(item.fieldName) === item.key) continue;
      previous?.abort.abort();
      running.current.delete(item.fieldName);
      queueMicrotask(() => setOptions((old) => ({ ...old, [item.fieldName]: [] })));
      if (!item.ready || item.source.loadOn === "manual" && !reloads[item.fieldName]) {
        queueMicrotask(() => setStatuses((old) => ({ ...old, [item.fieldName]: "idle" })));
        continue;
      }
      const handler = handlersRef.current?.[item.source.name];
      if (!handler) { queueMicrotask(() => setStatuses((old) => ({ ...old, [item.fieldName]: "error" }))); continue; }
      const abort = new AbortController();
      running.current.set(item.fieldName, { key: item.key, abort });
      const cached = item.source.cache?.enabled ? cache.current.get(item.key) : undefined;
      queueMicrotask(() => { if (!abort.signal.aborted) setStatuses((old) => ({ ...old, [item.fieldName]: "loading" })); });
      const load = async () => {
        try {
          const result = cached && cached.until > Date.now() ? cached.options :
            validateDataSourceOptions(await handler({ formId: schema.id, nodeId: item.id, fieldName: item.fieldName,
              params: item.params, values: valuesRef.current, signal: abort.signal }));
          if (abort.signal.aborted) return;
          if (item.source.cache?.enabled && (!cached || cached.until <= Date.now())) {
            if (cache.current.size >= 100) cache.current.delete(cache.current.keys().next().value!);
            cache.current.set(item.key, { options: result, until: Date.now() + (item.source.cache.ttlMs ?? 60_000) });
          }
          loaded.current.set(item.fieldName, item.key);
          setOptions((old) => ({ ...old, [item.fieldName]: result }));
          setStatuses((old) => ({ ...old, [item.fieldName]: result.length ? "success" : "empty" }));
          const selected = valuesRef.current[item.fieldName];
          if (item.source.clearValueOnDependencyChange && selected != null && selected !== "" &&
            !result.some((option) => Array.isArray(selected) ? selected.some((value) => isOptionValue(value) && optionKey(value) === optionKey(option.value))
              : isOptionValue(selected) && optionKey(selected) === optionKey(option.value)))
            setValueRef.current(item.fieldName, Array.isArray(selected) ? [] : null);
        } catch {
          if (!abort.signal.aborted) setStatuses((old) => ({ ...old, [item.fieldName]: "error" }));
        } finally {
          if (running.current.get(item.fieldName)?.abort === abort) running.current.delete(item.fieldName);
        }
      };
      const timer = setTimeout(() => { void load(); }, Math.max(0, Math.min(5000, item.source.debounceMs ?? 0)));
      abort.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
    }
  // Descriptors are represented by the dependency key to avoid reloading on unrelated value changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys, schema.id]);
  useEffect(() => () => { for (const request of running.current.values()) request.abort.abort(); }, []);
  return { options, statuses, reload: (name: string) => {
    loaded.current.delete(name);
    setReloads((old) => ({ ...old, [name]: (old[name] ?? 0) + 1 }));
  }, clear: (name: string) => {
    running.current.get(name)?.abort.abort();
    running.current.delete(name);
    loaded.current.delete(name);
    setOptions((old) => ({ ...old, [name]: [] }));
    setStatuses((old) => ({ ...old, [name]: "idle" }));
  }, reset: () => {
    for (const request of running.current.values()) request.abort.abort();
    running.current.clear();
    loaded.current.clear();
    cache.current.clear();
    setOptions({});
    setStatuses({});
    setReloads({});
    setEpoch((old) => old + 1);
  } };
};
