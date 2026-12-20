"use client";

import { useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import type { NodeComponentProps } from "../../../core/registry";
import { FieldFrame } from "../../shared/FieldFrame";
import type { SignaturePoint, SignatureStroke, SignatureValue } from "./SignatureField.types";

const readSignature = (value: NodeComponentProps["value"]): SignatureValue => {
  if (!value || typeof value !== "object" || Array.isArray(value) || value.version !== 1 || !Array.isArray(value.strokes))
    return { version: 1, strokes: [] };
  const strokes: SignatureStroke[] = value.strokes.flatMap((stroke) => {
    if (!stroke || typeof stroke !== "object" || Array.isArray(stroke) || !Array.isArray(stroke.points)) return [];
    const points = stroke.points.flatMap((point) =>
      point && typeof point === "object" && !Array.isArray(point) && typeof point.x === "number" && typeof point.y === "number" &&
      Number.isFinite(point.x) && Number.isFinite(point.y) ? [{ x: point.x, y: point.y }] : []);
    return points.length ? [{ points }] : [];
  });
  return { version: 1, strokes, typedName: typeof value.typedName === "string" ? value.typedName : undefined };
};

export const SignatureField = ({ node, mode, styles, value, error, required, disabled, onChange, onEvent }: NodeComponentProps) => {
  const [active, setActive] = useState<SignaturePoint[]>([]);
  const activeRef = useRef<SignaturePoint[]>([]);
  const drawing = useRef(false);
  const signature = readSignature(value);
  const readOnly = mode === "builder" || node.props.readOnly === true || disabled;
  const pointAt = (event: PointerEvent<SVGSVGElement>): SignaturePoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
  };
  const commit = (next: SignatureValue | null) => { onChange?.(next ? {
    version: 1, strokes: next.strokes.map((stroke) => ({ points: stroke.points.map((point) => ({ x: point.x, y: point.y })) })),
    ...(next.typedName ? { typedName: next.typedName } : {}),
  } : null); onEvent?.("change"); };
  const lines = [...signature.strokes, ...(active.length ? [{ points: active }] : [])];
  return <FieldFrame node={node} styles={styles} error={error} required={required}>
    {(id, describedBy) => <>
      <svg id={id} role="img" aria-label="Signature drawing area" aria-describedby={describedBy}
        viewBox="0 0 400 160" preserveAspectRatio="none"
        onPointerDown={(event) => {
          if (readOnly) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drawing.current = true;
          activeRef.current = [pointAt(event)];
          setActive(activeRef.current);
        }}
        onPointerMove={(event) => {
          if (!drawing.current || activeRef.current.length >= 1000) return;
          activeRef.current = [...activeRef.current, pointAt(event)];
          setActive(activeRef.current);
        }}
        onPointerUp={(event) => {
          if (!drawing.current) return;
          drawing.current = false;
          const points = [...activeRef.current, pointAt(event)];
          activeRef.current = [];
          setActive([]);
          if (points.length > 1 && signature.strokes.length < 100)
            commit({ ...signature, strokes: [...signature.strokes, { points }] });
          onEvent?.("blur");
        }}
        onPointerCancel={() => { drawing.current = false; activeRef.current = []; setActive([]); }}
        style={{ width: "100%", height: 160, border: "1px solid #d1d5db", borderRadius: 6, touchAction: "none", ...styles.slots?.canvas } as CSSProperties}>
        {lines.map((stroke, index) => <polyline key={index} fill="none" stroke={String(node.props.penColor ?? "#111827")}
          strokeWidth={Number(node.props.penWidth ?? 2)} strokeLinecap="round" strokeLinejoin="round"
          points={stroke.points.map((point) => `${point.x * 400},${point.y * 160}`).join(" ")} />)}
      </svg>
      <label>Type your name instead
        <input type="text" value={signature.typedName ?? ""} disabled={readOnly}
          onFocus={() => { if (mode !== "builder") onEvent?.("focus"); }}
          onBlur={() => { if (mode !== "builder") onEvent?.("blur"); }}
          onChange={(event) => commit({ ...signature, typedName: event.target.value })}
          style={{ width: "100%", padding: 8, border: "1px solid #d1d5db" }} />
      </label>
      {node.props.showClearButton !== false && <button type="button" disabled={readOnly}
        onClick={() => commit(null)} style={styles.slots?.clearButton as CSSProperties}>Clear signature</button>}
    </>}
  </FieldFrame>;
};
