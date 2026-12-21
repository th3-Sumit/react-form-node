"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AnyFormNode, DataSourceHandlers, FormValues } from "../../types";
import type { FieldOption } from "../../components/shared/fieldOptions";
import { isOptionValue, optionKey } from "../../components/shared/fieldOptions";
import type { RepeaterRecordContextValue } from "../context/RepeaterRecordContext";
import { resolveDataSourceParams, validateDataSourceOptions } from "./useDataSources";
import type { DataSourceStatus } from "./useDataSources";

export const useRecordDataSource = (node: AnyFormNode, record: RepeaterRecordContextValue | null,
  values: FormValues, formId: string, handlers?: DataSourceHandlers) => {
  const [options, setOptions] = useState<FieldOption[] | null>(null);
  const [status, setStatus] = useState<DataSourceStatus>("idle");
  const [version, setVersion] = useState(0);
  const source = node.category === "field" ? node.dataSource : undefined;
  const params = useMemo(() => source ? resolveDataSourceParams(source, values, record?.values)
    : null, [source, values, record?.values]);
  const key = source && record ? JSON.stringify([node.id, record.itemId, source.name,
    source.loadOn === "mount" ? {} : params?.params, version]) : "";
  const latest = useRef({ values, handlers, record });
  useLayoutEffect(() => { latest.current = { values, handlers, record }; }, [values, handlers, record]);
  useEffect(() => {
    if (!source || !record || !params) return;
    const controller = new AbortController();
    const name = node.category === "field" ? node.fieldName : "";
    if (!params.ready || source.loadOn === "manual" && version === 0) {
      queueMicrotask(() => { if (!controller.signal.aborted) { setOptions([]); setStatus("idle"); } });
      return () => controller.abort();
    }
    const loader = latest.current.handlers?.[source.name];
    if (!loader) {
      queueMicrotask(() => { if (!controller.signal.aborted) setStatus("error"); });
      return () => controller.abort();
    }
    queueMicrotask(() => { if (!controller.signal.aborted) { setOptions([]); setStatus("loading"); } });
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const result = validateDataSourceOptions(await loader({ formId, nodeId: node.id, fieldName: name,
            params: params.params, values: latest.current.values, signal: controller.signal,
            itemId: record.itemId, recordIndex: record.index }));
          if (controller.signal.aborted) return;
          setOptions(result);
          setStatus(result.length ? "success" : "empty");
          const selected = latest.current.record?.values[name];
          if (source.clearValueOnDependencyChange && selected != null && selected !== "" &&
            !result.some((option) => Array.isArray(selected) ? selected.some((value) => isOptionValue(value) && optionKey(value) === optionKey(option.value))
              : isOptionValue(selected) && optionKey(selected) === optionKey(option.value)))
            latest.current.record?.setField(name, Array.isArray(selected) ? [] : null);
        } catch { if (!controller.signal.aborted) setStatus("error"); }
      })();
    }, Math.max(0, Math.min(5000, source.debounceMs ?? 0)));
    return () => { controller.abort(); clearTimeout(timer); };
  // The JSON key contains only the declared dependencies, so unrelated form updates do not reload.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { options, status, reload: () => setVersion((old) => old + 1) };
};
