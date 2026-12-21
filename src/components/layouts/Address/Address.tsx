"use client";

import { useContext } from "react";
import type { CSSProperties } from "react";
import type { NodeComponentProps } from "../../../core/registry";
import type { FormValues } from "../../../types";
import { FormContext } from "../../../renderer/context/FormContext";
import { AddressContext } from "./AddressContext";
import type { AddressPart } from "./addressMaps";

export const Address = ({ node, mode, styles, children, disabled }: NodeComponentProps) => {
  const form = useContext(FormContext);
  const title = String(node.props.title ?? "Address");
  const description = String(node.props.description ?? "");
  const key = form?.googleMapsApiKey;
  const countryCodes = String(node.props.countryRestrictions ?? "").split(",")
    .map((code) => code.trim().toLowerCase()).filter((code) => /^[a-z]{2}$/.test(code)).slice(0, 15);
  const onSelect = (address: Partial<Record<AddressPart, string>>) => {
    if (!form || disabled || form.readOnly) return;
    const patch: FormValues = {};
    for (const child of node.children ?? []) {
      if (child.category !== "field") continue;
      const part = child.props.addressPart;
      if (typeof part !== "string" || !(part in address)) continue;
      const value = address[part as AddressPart];
      if (value !== undefined) patch[child.fieldName] = value;
    }
    form.setValues({ ...form.getValues(), ...patch });
  };
  const autocomplete = mode === "renderer" && node.props.enableAutocomplete !== false && key && !disabled && !form?.readOnly
    ? { apiKey: key, countryCodes, onSelect } : null;
  return <AddressContext.Provider value={autocomplete}><section className="rfn-address" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", display: "grid", gap: 16,
    padding: 16, border: "1px solid #e5e7eb", borderRadius: 8, ...styles.root } as CSSProperties}>
    {node.props.showTitle !== false && <h2 style={{ margin: 0, fontSize: 18, ...styles.slots?.title } as CSSProperties}>{title}</h2>}
    {description && <p style={{ margin: 0, fontSize: 14, color: "#64748b", ...styles.slots?.description } as CSSProperties}>{description}</p>}
    <div className="rfn-address-fields" style={{ display: "grid", gap: 16,
      ...styles.slots?.content } as CSSProperties}>{children}</div>
  </section></AddressContext.Provider>;
};
