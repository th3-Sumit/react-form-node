"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ChangeEvent } from "react";
import type { NodeComponentProps } from "../../core/registry";
import type { UploadedFileReference } from "../../adapters/upload";
import { matchesAcceptedFile } from "../../adapters/upload/upload.utils";
import { FieldFrame } from "./FieldFrame";
import { UploadCloud } from "lucide-react";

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
  const [focused, setFocused] = useState(false);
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
    {(id, describedBy) => <div style={{ minWidth: 0, padding: 14, border: `1px dashed ${error || uploadError ? "#dc2626" : "#cbd5e1"}`,
      borderRadius: 10, background: "#f8fafc", ...styles.slots?.dropzone } as CSSProperties}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, minHeight: 48,
        padding: "8px 10px", borderRadius: 7, background: "#fff",
        outline: focused ? "2px solid #0d9488" : undefined, outlineOffset: 2,
        ...styles.slots?.uploadButton } as CSSProperties}>
        <UploadCloud size={23} aria-hidden="true" style={{ color: "#0d9488", flexShrink: 0 }} />
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <strong style={{ color: "#0f766e", fontSize: 14 }}>{multiple ? "Choose files" : "Choose a file"}</strong>
          <span style={{ color: "#64748b", fontSize: 12 }}>Browse from your device</span>
        </span>
      <input id={id} type="file" disabled={disabled || isBuilder || pending || node.props.readOnly === true}
        onFocus={() => { setFocused(true); if (!isBuilder) onEvent?.("focus"); }}
        onBlur={() => { setFocused(false); if (!isBuilder) onEvent?.("blur"); }}
        aria-label={node.props.showLabel === false ? String(node.props.label ?? node.name ?? "Upload file") : undefined}
        aria-describedby={describedBy} accept={String(node.props.accept ?? "")}
        multiple={multiple} onChange={chooseFiles} style={{ position: "absolute", inset: 0, width: "100%", height: "100%",
          opacity: 0, cursor: disabled || isBuilder ? "not-allowed" : "pointer" } as CSSProperties} />
      </div>
      {pending && <p role="status">Uploading… <button type="button" onClick={() => {
        generation.current++; controller.current?.abort(); setPending(false); onUploadStatus?.(node.id, "idle");
      }}>Cancel</button></p>}
      {uploadError && retryFiles.length > 0 && <button type="button" onClick={() => void upload(retryFiles)}>Retry</button>}
      {node.type === "imageUpload" && previews.map((src) => <img key={src} src={src} alt="Pending upload preview"
        style={{ maxWidth: 120, maxHeight: 120, ...styles.slots?.preview } as CSSProperties} />)}
      {references.map((item, index) => <div key={item.id ?? `${item.name}:${index}`}
        style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, padding: "9px 10px",
          marginTop: 8, border: "1px solid #e2e8f0", borderRadius: 7, background: "#fff",
          ...styles.slots?.fileItem } as CSSProperties}>
        {node.type === "imageUpload" && item.url && <img src={item.url} alt={item.name} style={{ maxWidth: 80, maxHeight: 80, ...styles.slots?.preview } as CSSProperties} />}
        <span style={{ minWidth: 0, flex: 1, overflowWrap: "anywhere", fontSize: 13 }}>{item.name}</span>
        {!isBuilder && !disabled && node.props.readOnly !== true && <button type="button" aria-label={`Remove ${item.name}`} onClick={() => {
          generation.current++; controller.current?.abort(); setPending(false); onUploadStatus?.(node.id, "idle");
          commit(references.filter((_, position) => position !== index));
          onEvent?.("fileRemove");
        }} style={{ border: 0, background: "transparent", color: "#b42318", cursor: "pointer",
          fontSize: 13, ...styles.slots?.removeButton } as CSSProperties}>Remove</button>}
      </div>)}
    </div>}
  </FieldFrame>;
};
