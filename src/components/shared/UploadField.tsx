"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ChangeEvent } from "react";
import type { NodeComponentProps } from "../../core/registry";
import type { UploadedFileReference } from "../../adapters/upload";
import { matchesAcceptedFile } from "../../adapters/upload/upload.utils";
import { FieldFrame } from "./FieldFrame";

const readReferences = (value: NodeComponentProps["value"]): UploadedFileReference[] => {
  const items = Array.isArray(value) ? value : value ? [value] : [];
  return items.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    if (typeof item.name !== "string" || typeof item.size !== "number" || typeof item.type !== "string") return [];
    return [{ id: typeof item.id === "string" ? item.id : undefined, name: item.name, size: item.size, type: item.type,
      url: typeof item.url === "string" ? item.url : undefined }];
  });
};

export const UploadField = ({ node, mode, styles, value, error, required, disabled, onChange, onEvent,
  onUpload, onUploadStatus }: NodeComponentProps) => {
  const [uploadError, setUploadError] = useState("");
  const [pending, setPending] = useState(false);
  const [retryFiles, setRetryFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const controller = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const isBuilder = mode === "builder";
  const multiple = node.props.multiple === true;
  const references = readReferences(value);
  const fieldName = node.category === "field" ? node.fieldName : "";

  useEffect(() => () => {
    generation.current++;
    controller.current?.abort();
    onUploadStatus?.(node.id, "idle");
  }, [node.id, onUploadStatus]);

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const commit = (next: UploadedFileReference[]) => {
    const references = next.map((item) => ({ name: item.name, size: item.size, type: item.type,
      ...(item.id !== undefined ? { id: item.id } : {}), ...(item.url !== undefined ? { url: item.url } : {}) }));
    onChange?.(multiple ? references : references[0] ?? null);
    onEvent?.("change");
  };
  const upload = async (files: File[]) => {
    if (isBuilder || disabled || node.props.readOnly === true || files.length === 0) return;
    if (!onUpload) { setUploadError("Upload handler is not configured."); onUploadStatus?.(node.id, "error"); onEvent?.("uploadError"); return; }
    const maxFiles = typeof node.props.maxFiles === "number" ? node.props.maxFiles : 1;
    const maxSize = typeof node.props.maxFileSize === "number" ? node.props.maxFileSize : Infinity;
    if (files.length + (multiple ? references.length : 0) > maxFiles || files.some((file) => file.size > maxSize)) {
      setUploadError("File count or size exceeds the configured limit."); onUploadStatus?.(node.id, "error"); onEvent?.("uploadError"); return;
    }
    if (files.some((file) => !matchesAcceptedFile(file, String(node.props.accept ?? "")))) {
      setUploadError("File type is not accepted."); onUploadStatus?.(node.id, "error"); onEvent?.("uploadError"); return;
    }
    controller.current?.abort();
    const active = new AbortController();
    controller.current = active;
    const request = ++generation.current;
    setRetryFiles(files);
    setUploadError(""); setPending(true); onUploadStatus?.(node.id, "pending");
    try {
      const result = await onUpload({ nodeId: node.id, fieldName, files, signal: active.signal });
      if (active.signal.aborted || request !== generation.current) return;
      if (!Array.isArray(result) || result.length !== files.length || result.some((item) =>
        !item || typeof item.name !== "string" || typeof item.size !== "number" || !Number.isFinite(item.size) ||
        typeof item.type !== "string" || item.url !== undefined && typeof item.url !== "string")) {
        throw new Error("Upload handler returned invalid file references.");
      }
      commit(multiple ? [...references, ...result] : result);
      setRetryFiles([]); setPreviews([]); setPending(false); onUploadStatus?.(node.id, "idle");
      onEvent?.("uploadSuccess");
    } catch (caught) {
      if (active.signal.aborted || request !== generation.current) return;
      setUploadError(caught instanceof Error ? caught.message : "Upload failed.");
      setPending(false); onUploadStatus?.(node.id, "error");
      onEvent?.("uploadError");
    }
  };
  const chooseFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (node.type === "imageUpload") setPreviews(files.map((file) => URL.createObjectURL(file)));
    void upload(files);
    event.target.value = "";
  };
  return <FieldFrame node={node} styles={styles} error={error ?? uploadError} required={required}>
    {(id, describedBy) => <div style={{ border: "1px dashed #d1d5db", padding: 12, ...styles.slots?.dropzone } as CSSProperties}>
      <input id={id} type="file" disabled={disabled || isBuilder || pending || node.props.readOnly === true}
        onFocus={() => { if (!isBuilder) onEvent?.("focus"); }}
        onBlur={() => { if (!isBuilder) onEvent?.("blur"); }}
        aria-describedby={describedBy} accept={String(node.props.accept ?? "")}
        multiple={multiple} onChange={chooseFiles} style={styles.slots?.uploadButton as CSSProperties} />
      {pending && <p role="status">Uploading… <button type="button" onClick={() => {
        generation.current++; controller.current?.abort(); setPending(false); onUploadStatus?.(node.id, "idle");
      }}>Cancel</button></p>}
      {uploadError && retryFiles.length > 0 && <button type="button" onClick={() => void upload(retryFiles)}>Retry</button>}
      {node.type === "imageUpload" && previews.map((src) => <img key={src} src={src} alt="Pending upload preview"
        style={{ maxWidth: 120, maxHeight: 120, ...styles.slots?.preview } as CSSProperties} />)}
      {references.map((item, index) => <div key={item.id ?? `${item.name}:${index}`}
        style={{ display: "flex", alignItems: "center", gap: 8, ...styles.slots?.fileItem } as CSSProperties}>
        {node.type === "imageUpload" && item.url && <img src={item.url} alt={item.name} style={{ maxWidth: 80, maxHeight: 80, ...styles.slots?.preview } as CSSProperties} />}
        <span>{item.name}</span>
        {!isBuilder && !disabled && <button type="button" aria-label={`Remove ${item.name}`} onClick={() => {
          generation.current++; controller.current?.abort(); setPending(false); onUploadStatus?.(node.id, "idle");
          commit(references.filter((_, position) => position !== index));
          onEvent?.("fileRemove");
        }} style={styles.slots?.removeButton as CSSProperties}>Remove</button>}
      </div>)}
    </div>}
  </FieldFrame>;
};
