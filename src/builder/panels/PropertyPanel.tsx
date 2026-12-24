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
import { displayNodeLabel } from "../utils/displayNodeLabel";
import { findNode, flattenNodes } from "../../core/engine";
import type { PropertyFocus } from "../provider/BuilderContext";

type PropertyTab = "general" | "style" | "validation" | "conditions" | "actions" | "schema";

const PropertyError = ({ message }: { message: string }) => {
  const { state, blockedDeletion, navigateToReference } = useBuilder();
  const duplicate = message.includes("Duplicate field name") || message.includes("Duplicate collection field name");
  const deletedNode = blockedDeletion ? findNode(state.schema, blockedDeletion.nodeId) : null;
  const fields = new Map(blockedDeletion ? flattenNodes(state.schema).flatMap(({ node }) => node.category === "field"
    ? [[node.fieldName, node] as const] : []) : []);
  return <div role="alert" className="rfn:mb-4 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-red-200 rfn:bg-red-50 rfn:p-3 rfn:text-sm rfn:text-red-800">
    <strong className="rfn:block rfn:mb-1">{blockedDeletion ? `Can't delete ${deletedNode ? displayNodeLabel(deletedNode) : "this component"}` : duplicate ? "Field key already in use" : "Couldn't save this change"}</strong>
    <span>{blockedDeletion ? "Remove these references before deleting it:" : duplicate ? "Choose a different field key. Each field needs a unique key for its saved answers." : message}</span>
    {blockedDeletion && <ul className="rfn:mt-3 rfn:mb-0 rfn:pl-0 rfn:list-none rfn:space-y-2">
      {blockedDeletion.references.map((reference, index) => {
        const owner = reference.nodeId ? findNode(state.schema, reference.nodeId) : null;
        const source = fields.get(reference.fieldName);
        const section = reference.section === "dataSource" ? "Data source" : reference.section[0].toUpperCase() + reference.section.slice(1);
        return <li key={`${reference.nodeId ?? "form"}:${reference.section}:${reference.detail}:${reference.fieldName}:${index}`}>
          <button type="button" className="rfn:w-full rfn:rounded-editor rfn:border rfn:border-solid rfn:border-red-200 rfn:bg-white rfn:px-2 rfn:py-2 rfn:text-left rfn:text-sm rfn:text-red-900 rfn:cursor-pointer rfn:hover:bg-red-100"
            onClick={() => navigateToReference(reference)}>
            <span className="rfn:block rfn:font-semibold">{owner ? displayNodeLabel(owner) : "Form settings"} → {section}</span>
            <span className="rfn:block rfn:text-xs">{reference.detail} · uses {source ? `“${displayNodeLabel(source)}”` : reference.fieldName}</span>
          </button>
        </li>;
      })}
    </ul>}
  </div>;
};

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

export const PropertyPanel = ({ initialFocus }: { initialFocus?: PropertyFocus | null }) => {
  const [tab, setTab] = useState<PropertyTab>(initialFocus?.section === "dataSource" || initialFocus?.section === "calculation"
    ? "general" : initialFocus?.section ?? "general");

  const { selectedNode, state, registry, lastError, config } = useBuilder();
  const visibleTabs = propertyTabs.filter((item) => item.value === "conditions"
    ? config?.features?.conditions !== false : item.value === "actions"
      ? config?.features?.actions !== false : true);
  const activeTab = visibleTabs.some((item) => item.value === tab) ? tab : "general";

  // Empty selection state
  if (!selectedNode) {
    return (
      <Panel title="Properties" position="right" className="rfn-property-panel">
        {lastError && <PropertyError message={lastError} />}
        <FormProperties initialTab={initialFocus?.section === "actions" ? "actions" : "general"} initialEvent={initialFocus?.event} />
      </Panel>
    );
  }

  return (
    <Panel title="Properties" position="right" className="rfn-property-panel">
      {lastError && <PropertyError message={lastError} />}
      {/* Selected component information */}
      <div
        className="
          rfn:flex
          rfn:items-center
          rfn:gap-3
          rfn:p-3
          rfn:mb-4
          rfn:border rfn:border-solid rfn:border-editor-border
          rfn:bg-editor-background
          rfn:rounded-editor
        "
      >
        {renderComponentIcon(selectedNode.type, { size: 21, className: "rfn:shrink-0 rfn:text-editor-primary" }, registry.get(selectedNode.type)?.icon)}

        <div className="rfn:min-w-0 rfn:flex-1">
          <div className="rfn:font-medium rfn:truncate">
            {displayNodeLabel(selectedNode)}
          </div>

          <div className="rfn:text-xs rfn:text-editor-muted rfn:capitalize">
            {selectedNode.category}
          </div>
        </div>
      </div>

      <ResponsiveScope />

      {/* Property navigation tabs */}
      <nav
        aria-label="Component properties"
        className="
          rfn-property-tabs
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
              className="rfn-property-tab"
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
      </nav>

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
      {activeTab === "actions" && <ActionProperties node={selectedNode} initialEvent={initialFocus?.event} />}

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
