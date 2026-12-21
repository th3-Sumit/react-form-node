"use client";

import { useState } from "react";
import type { AnyFormNode, NodeStyle, StyleValue } from "../../../types";
import { resolveResponsiveNode, resolveResponsiveFormSettings, resolveResponsiveVisibility } from "../../../core/responsive";
import { useBuilder } from "../../hooks/useBuilder";
import { PropertyControl } from "../PropertyControl";
import { styleDefinitions } from "../styles/styleDefinitions";
import { StyleValueInput } from "../controls/StyleValueInput";
import { StyleColorInput } from "../controls/StyleColorInput";

interface Props { node: AnyFormNode; tab: "general" | "style" }

export const ResponsiveNodeProperties = ({ node, tab }: Props) => {
  const { state, registry, updateResponsiveNode, removeResponsiveNode } = useBuilder();
  const [target, setTarget] = useState("root");
  const device = state.device;
  const definition = registry.get(node.type);
  const settings = resolveResponsiveFormSettings(state.schema.settings, device);
  const effective = resolveResponsiveNode(node, device, definition, settings.theme);
  const override = node.responsive?.[device];
  const inherited = device === "mobile" ? Boolean(node.hidden) : resolveResponsiveVisibility(node.hidden, node.responsive, device === "tablet" ? "mobile" : "tablet");
  const locked = Boolean(node.locked);

  if (tab === "general") {
    return (
      <div className="rfn:flex rfn:flex-col rfn:gap-4">
        <label className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          Visibility
          <select aria-label="Responsive visibility" value={override?.hidden === undefined ? "inherit" : override.hidden ? "hidden" : "visible"} disabled={locked}
            onChange={(event) => event.target.value === "inherit"
              ? removeResponsiveNode(node.id, device, { kind: "visibility" })
              : updateResponsiveNode(node.id, device, { hidden: event.target.value === "hidden" })}
            className="rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text">
            <option value="inherit">Inherit ({inherited ? "hidden" : "visible"})</option>
            <option value="visible">Visible</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
        {definition?.properties?.filter((property) => property.responsive).map((property) => (
          <div key={property.key} className="rfn:flex rfn:flex-col rfn:gap-1">
            <div className="rfn:flex rfn:justify-between rfn:items-center">
              <span className="rfn:text-xs">{property.label}</span>
              {Object.prototype.hasOwnProperty.call(override?.props ?? {}, property.key) &&
                <button type="button" disabled={locked} onClick={() => removeResponsiveNode(node.id, device, { kind: "prop", key: property.key })} className="rfn:text-xs rfn:text-editor-primary">Reset</button>}
            </div>
            <PropertyControl key={`${device}:${property.key}`} property={property} node={node} value={effective.node.props[property.key]}
              disabled={locked} onChange={(value) => updateResponsiveNode(node.id, device, { props: { [property.key]: value } })} />
          </div>
        ))}
        <button type="button" disabled={locked || !override} onClick={() => removeResponsiveNode(node.id, device, { kind: "device" })}
          className="rfn:text-xs rfn:text-editor-primary rfn:text-left">Reset all {device} overrides</button>
      </div>
    );
  }

  const targets = [
    { key: "root", label: "Component wrapper" },
    ...(definition?.styleSlots ?? []).filter((slot) => slot.key !== "root"),
    ...(["hover", "focus", "disabled", "error"] as const).map((state) => ({ key: `state:${state}`, label: `${state} state` })),
  ];
  const activeTarget = targets.some((item) => item.key === target) ? target : "root";
  const stateTarget = activeTarget.startsWith("state:") ? activeTarget.slice(6) as "hover" | "focus" | "disabled" | "error" : null;
  const current: NodeStyle = activeTarget === "root" ? effective.styles.root ?? {} : stateTarget ? effective.styles.states?.[stateTarget] ?? {} : effective.styles.slots?.[activeTarget] ?? {};
  const custom: NodeStyle | undefined = activeTarget === "root" ? override?.styles?.root : stateTarget ? override?.styles?.states?.[stateTarget] : override?.styles?.slots?.[activeTarget];
  const setStyle = (key: string, value: StyleValue | undefined) => {
    if (value === undefined) removeResponsiveNode(node.id, device, activeTarget === "root" ? { kind: "rootStyle", key } : stateTarget ? { kind: "stateStyle", slot: stateTarget, key } : { kind: "slotStyle", slot: activeTarget, key });
    else updateResponsiveNode(node.id, device, { styles: activeTarget === "root" ? { root: { [key]: value } } : stateTarget ? { states: { [stateTarget]: { [key]: value } } } : { slots: { [activeTarget]: { [key]: value } } } });
  };
  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-4">
      <label className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">Style target
        <select aria-label="Responsive style target" value={activeTarget} onChange={(event) => setTarget(event.target.value)} className="rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text">
          {targets.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select>
      </label>
      {styleDefinitions.map((group) => <section key={group.id} className="rfn:flex rfn:flex-col rfn:gap-2">
        <h4 className="rfn:m-0 rfn:text-xs rfn:font-semibold">{group.label}</h4>
        {group.properties.map((property) => <div key={property.key} className="rfn:flex rfn:flex-col rfn:gap-1">
          <div className="rfn:flex rfn:justify-between rfn:items-center rfn:text-xs">
            <span>{property.label}</span>
            {Object.prototype.hasOwnProperty.call(custom ?? {}, property.key) && <button type="button" disabled={locked} onClick={() => setStyle(property.key, undefined)} className="rfn:text-editor-primary">Reset</button>}
          </div>
          {property.type === "color"
            ? <StyleColorInput value={current[property.key]} disabled={locked} onChange={(value) => setStyle(property.key, value)} />
            : property.type === "select"
              ? <select aria-label={property.label} value={String(current[property.key] ?? "")} disabled={locked} onChange={(event) => setStyle(property.key, property.options?.find((option) => String(option.value) === event.target.value)?.value)} className="rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text">
                  <option value="">Inherit</option>{property.options?.map((option) => <option key={String(option.value)} value={String(option.value)}>{option.label}</option>)}
                </select>
              : <StyleValueInput value={current[property.key]} disabled={locked} numeric={property.type === "number"} onChange={(value) => setStyle(property.key, value)} />}
        </div>)}
      </section>)}
    </div>
  );
};
