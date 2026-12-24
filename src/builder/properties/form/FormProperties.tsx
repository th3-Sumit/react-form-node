"use client";

import { useState } from "react";
import { LayoutTemplate, Settings2, Paintbrush, SlidersHorizontal, Zap } from "lucide-react";
import { ActionProperties } from "../ActionProperties";
import { Button } from "../../ui";
import { FormGeneralProperties } from "./FormGeneralProperties";
import { FormAppearanceProperties } from "./FormAppearanceProperties";
import { FormBehaviorProperties } from "./FormBehaviorProperties";
import { ResponsiveScope } from "../responsive/ResponsiveScope";
import { ResponsiveFormProperties } from "../responsive/ResponsiveFormProperties";
import { BreakpointSettings } from "../responsive/BreakpointSettings";
import { useBuilder } from "../../hooks/useBuilder";

type Tab = "general" | "appearance" | "behavior" | "actions";
const tabs = [
  { value: "general", label: "General", icon: Settings2 },
  { value: "appearance", label: "Style", icon: Paintbrush },
  { value: "behavior", label: "Behavior", icon: SlidersHorizontal },
  { value: "actions", label: "Actions", icon: Zap },
] as const;

export const FormProperties = ({ initialTab = "general", initialEvent }: { initialTab?: Tab; initialEvent?: string }) => {
  const [tab, setTab] = useState<Tab>(initialTab);
  const { state } = useBuilder();
  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-4">
      <div className="rfn:flex rfn:items-center rfn:gap-3 rfn:p-3 rfn:bg-editor-background rfn:rounded-editor">
        <LayoutTemplate size={22} className="rfn:text-editor-primary" />
        <div>
          <div className="rfn:text-sm rfn:font-medium">Form settings</div>
          <div className="rfn:text-xs rfn:text-editor-muted">Global form properties</div>
        </div>
      </div>
      <ResponsiveScope />
      <nav aria-label="Form properties" className="rfn-property-tabs">
        {tabs.map(({ value, label, icon: Icon }) => (
          <Button key={value} type="button" size="sm" variant={tab === value ? "primary" : "ghost"} aria-pressed={tab === value} onClick={() => setTab(value)} className="rfn-property-tab">
            <Icon size={13} className="rfn:shrink-0" /><span className="rfn:text-xs">{label}</span>
          </Button>
        ))}
      </nav>
      {tab === "general" && <><FormGeneralProperties /><BreakpointSettings /></>}
      {tab === "appearance" && (state.responsiveScope === "device" ? <ResponsiveFormProperties /> : <FormAppearanceProperties />)}
      {tab === "behavior" && <FormBehaviorProperties />}
      {tab === "actions" && <ActionProperties initialEvent={initialEvent} />}
    </div>
  );
};
