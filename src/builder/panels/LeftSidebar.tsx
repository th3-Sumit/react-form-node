"use client";

import { useState } from "react";

import {
  Blocks,
  Layers,
} from "lucide-react";

import { ComponentPanel } from "./ComponentPanel";
import { LayerPanel } from "./LayerPanel";
import { useBuilder } from "../hooks/useBuilder";

type SidebarTab = "components" | "layers";

const tabs = [
  {
    value: "components",
    label: "Components",
    icon: Blocks,
  },
  {
    value: "layers",
    label: "Layers",
    icon: Layers,
  },
] as const;

export const LeftSidebar = () => {
  const { state, config, slots } = useBuilder();
  const [activeTab, setActiveTab] =
    useState<SidebarTab>("components");
  const visibleTabs = tabs.filter((tab) => tab.value === "components"
    ? config?.panels?.showComponents !== false : config?.panels?.showLayers !== false);
  const currentTab = visibleTabs.some((tab) => tab.value === activeTab) ? activeTab : visibleTabs[0]?.value;
  const ComponentSlot = slots?.componentPanel;

  return (
    <aside
      className="
        rfn:flex
        rfn:flex-col
        rfn:min-h-0
        rfn:min-w-0
        rfn:bg-editor-surface
      "
    >
      <div
        className="
          rfn:flex
          rfn:gap-1
          rfn:p-2
          rfn:border-b
          rfn:border-solid
          rfn:border-editor-border
        "
      >
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;

          const isActive =
            currentTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                setActiveTab(tab.value)
              }
              className={[
                "rfn:flex",
                "rfn:flex-1",
                "rfn:items-center",
                "rfn:justify-center",
                "rfn:gap-1.5",
                "rfn:px-2",
                "rfn:py-2.5",
                "rfn:border-0",
                "rfn:rounded-editor",
                "rfn:text-xs",
                "rfn:font-medium",
                "rfn:cursor-pointer",

                isActive
                  ? "rfn:bg-editor-primary rfn:text-white"
                  : "rfn:bg-transparent rfn:text-editor-muted rfn:hover:bg-editor-background",
              ].join(" ")}
            >
              <Icon size={15} />

              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rfn:flex-1 rfn:min-h-0 rfn:overflow-auto">
        {currentTab === "components" ? (
          ComponentSlot ? <ComponentSlot schema={state.schema} selectedNodeId={state.selectedNodeId} /> : <ComponentPanel />
        ) : (
          <LayerPanel />
        )}
      </div>
    </aside>
  );
};
