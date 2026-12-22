"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { Info } from "lucide-react";
import type { NodeComponentProps } from "../../core/registry";
import { curatedIcons, safeUrl } from "./contentUtils";

export const ContentBlock = ({ node, mode, styles }: NodeComponentProps) => {
  const [failed, setFailed] = useState(false);
  if (node.type === "image") {
    const src = safeUrl(String(node.props.src ?? ""));
    return <figure style={{ margin: 0, minWidth: 0, ...styles.root } as CSSProperties}>
      {src && !failed ? <img src={src} alt={String(node.props.alt ?? "")} title={String(node.props.title ?? "")}
        loading={node.props.loading === "eager" ? "eager" : "lazy"} onError={() => setFailed(true)}
        style={{ display: "block", width: "100%", maxWidth: "100%", height: "auto", ...styles.slots?.image } as CSSProperties} /> :
        <div role="img" aria-label="Image unavailable" style={{ padding: 24, background: "#f3f4f6", color: "#6b7280" }}>Image unavailable</div>}
      {node.props.showCaption === true && <figcaption style={styles.slots?.caption as CSSProperties}>{String(node.props.caption ?? "")}</figcaption>}
    </figure>;
  }
  if (node.type === "icon") {
    const Icon = curatedIcons[String(node.props.icon ?? "info")] ?? Info;
    const decorative = node.props.decorative !== false;
    return <span role={decorative ? undefined : "img"} aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : String(node.props.accessibleLabel ?? "Icon")}
      style={{ display: "inline-flex", ...styles.root } as CSSProperties}>
      <Icon size={Number(node.props.size ?? 24)} strokeWidth={Number(node.props.strokeWidth ?? 2)} />
    </span>;
  }
  if (node.type === "link") {
    const href = safeUrl(String(node.props.href ?? ""));
    const openInNewTab = node.props.openInNewTab === true;
    return <a href={mode === "builder" ? undefined : href} target={openInNewTab ? "_blank" : undefined}
      rel={openInNewTab ? "noopener noreferrer" : undefined}
      onClick={mode === "builder" ? (event) => event.preventDefault() : undefined}
      style={{ color: "#0d9488", ...styles.root } as CSSProperties}>{String(node.props.text ?? "Link")}</a>;
  }
  if (node.type === "alert") {
    const variant = String(node.props.variant ?? "info");
    const Icon = curatedIcons[variant] ?? Info;
    const colors: Record<string, string> = { info: "#eff6ff", success: "#ecfdf5", warning: "#fffbeb", error: "#fef2f2" };
    return <div role="status" style={{ display: "flex", gap: 10, padding: 12, borderRadius: 6,
      background: colors[variant] ?? colors.info, ...styles.root } as CSSProperties}>
      {node.props.showIcon !== false && <Icon size={18} style={styles.slots?.icon as CSSProperties} />}
      <div><strong style={styles.slots?.title as CSSProperties}>{String(node.props.title ?? "")}</strong>
        <p style={{ margin: 0, ...styles.slots?.description } as CSSProperties}>{String(node.props.description ?? "")}</p></div>
    </div>;
  }
  const items = Array.isArray(node.props.items) ? node.props.items.filter((item): item is string => typeof item === "string") : [];
  const Tag = node.props.ordered === true ? "ol" : "ul";
  return <Tag style={{ paddingInlineStart: 24, ...styles.root } as CSSProperties}>
    {items.map((item, index) => <li key={index} style={styles.slots?.item as CSSProperties}>{item}</li>)}
  </Tag>;
};
