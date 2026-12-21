"use client";

import { useState } from "react";

import {
  Settings2,
  Braces,
  Paintbrush,
  ShieldCheck,
  GitBranch,
  Zap,
} from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";

import { Button, Panel } from "../ui";

import { GeneralProperties } from "../properties/GeneralProperties";
import { StyleProperties } from "../properties/StyleProperties";
import { FormProperties } from "../properties/form";
import { ResponsiveScope } from "../properties/responsive/ResponsiveScope";
import { ResponsiveNodeProperties } from "../properties/responsive/ResponsiveNodeProperties";
import { ValidationProperties } from "../properties/ValidationProperties";
import { ConditionProperties } from "../properties/ConditionProperties";
import { ActionProperties } from "../properties/ActionProperties";

import { renderComponentIcon } from "../utils/componentIcons";

type PropertyTab = "general" | "style" | "validation" | "conditions" | "actions" | "schema";

const propertyTabs = [
  {
    value: "general",
    label: "General",
    icon: Settings2,
  },
  {
    value: "style",
    label: "Style",
    icon: Paintbrush,
  },
  {
    value: "validation",
    label: "Validation",
    icon: ShieldCheck,
  },
  {
    value: "conditions",
    label: "Conditions",
    icon: GitBranch,
  },
  {
    value: "actions",
    label: "Actions",
    icon: Zap,
  },
  {
    value: "schema",
    label: "Schema",
    icon: Braces,
  },
] as const;

export const PropertyPanel = () => {
  const [tab, setTab] = useState<PropertyTab>("general");

  const { selectedNode, state, registry, lastError, config } = useBuilder();
  const visibleTabs = propertyTabs.filter((item) => item.value === "conditions"
    ? config?.features?.conditions !== false : item.value === "actions"
      ? config?.features?.actions !== false : true);
  const activeTab = visibleTabs.some((item) => item.value === tab) ? tab : "general";

  // Empty selection state
  if (!selectedNode) {
    return (
      <Panel title="Properties" position="right">
        {lastError && <p role="alert" className="rfn:text-xs rfn:text-red-600">{lastError}</p>}
        <FormProperties />
      </Panel>
    );
  }

  return (
    <Panel title="Properties" position="right">
      {lastError && <p role="alert" className="rfn:text-xs rfn:text-red-600">{lastError}</p>}
      {/* Selected component information */}
      <div
        className="
          rfn:flex
          rfn:items-center
          rfn:gap-3
          rfn:p-3
          rfn:mb-4
          rfn:bg-editor-background
          rfn:rounded-editor
        "
      >
        {renderComponentIcon(selectedNode.type, { size: 21, className: "rfn:shrink-0 rfn:text-editor-primary" }, registry.get(selectedNode.type)?.icon)}

        <div className="rfn:min-w-0 rfn:flex-1">
          <div className="rfn:font-medium rfn:truncate">
            {selectedNode.name ?? selectedNode.type}
          </div>

          <div className="rfn:text-xs rfn:text-editor-muted rfn:capitalize">
            {selectedNode.category}
          </div>
        </div>
      </div>

      <ResponsiveScope />

      {/* Property navigation tabs */}
      <div
        className="
          rfn:grid
          rfn:grid-cols-2
          rfn:gap-1
          rfn:p-1
          rfn:mb-5
          rfn:bg-editor-background
          rfn:rounded-editor
        "
      >
        {visibleTabs.map((item) => {
          const TabIcon = item.icon;
          const isActive = activeTab === item.value;

          return (
            <Button
              key={item.value}
              type="button"
              size="sm"
              variant={isActive ? "primary" : "ghost"}
              aria-pressed={isActive}
              onClick={() => setTab(item.value)}
            >
              <TabIcon
  size={14}
  className="rfn:shrink-0"
/>

<span className="rfn:whitespace-nowrap">
  {item.label}
</span>
            </Button>
          );
        })}
      </div>

      {/* General properties */}
      {activeTab === "general" && state.responsiveScope === "device" && <ResponsiveNodeProperties node={selectedNode} tab="general" />}
      {activeTab === "general" && state.responsiveScope === "base" && (
        <GeneralProperties
          key={selectedNode.id}
          node={selectedNode}
        />
      )}

      {/* Style properties */}
      {activeTab === "style" && state.responsiveScope === "device" && <ResponsiveNodeProperties node={selectedNode} tab="style" />}
      {activeTab === "style" && state.responsiveScope === "base" && (
        <StyleProperties key={selectedNode.id} />
      )}
      {activeTab === "validation" && (selectedNode.category === "field"
        ? <ValidationProperties node={selectedNode} />
        : <p className="rfn:text-xs">Validation applies to fields.</p>)}
      {activeTab === "conditions" && <ConditionProperties node={selectedNode} />}
      {activeTab === "actions" && <ActionProperties node={selectedNode} />}

      {/* Component schema */}
      {activeTab === "schema" && (
        <pre
          className="
            rfn:m-0
            rfn:p-3
            rfn:bg-editor-background
            rfn:rounded-editor
            rfn:text-xs
            rfn:whitespace-pre
            rfn:overflow-x-auto
            rfn:max-w-full
          "
        >
          {JSON.stringify(selectedNode, null, 2)}
        </pre>
      )}
    </Panel>
  );
};
