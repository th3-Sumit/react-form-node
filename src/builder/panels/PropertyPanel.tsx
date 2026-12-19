"use client";

import { useState } from "react";

import {
  Settings2,
  Braces,
  MousePointer2,
} from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";

import { Button, Panel } from "../ui";

import { GeneralProperties } from "../properties/GeneralProperties";

import { getComponentIcon } from "../utils/componentIcons";

type PropertyTab = "general" | "schema";

export const PropertyPanel = () => {
  const [tab, setTab] =
    useState<PropertyTab>("general");

  const { selectedNode } = useBuilder();

  if (!selectedNode) {
    return (
      <Panel
        title="Properties"
        position="right"
      >
        <div
          className="
            rfn:flex
            rfn:flex-col
            rfn:items-center
            rfn:justify-center
            rfn:gap-3
            rfn:py-16
            rfn:text-center
            rfn:text-editor-muted
          "
        >
          <MousePointer2 size={30} />

          <strong>No component selected</strong>

          <span className="rfn:text-xs">
            Select a component on the canvas
            to edit its properties.
          </span>
        </div>
      </Panel>
    );
  }

  const Icon = getComponentIcon(
    selectedNode.type
  );

  return (
    <Panel
      title="Properties"
      position="right"
    >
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
        <Icon
          size={21}
          className="rfn:text-editor-primary"
        />

        <div className="rfn:min-w-0">
          <div className="rfn:font-medium rfn:truncate">
            {selectedNode.name ?? selectedNode.type}
          </div>

          <div className="rfn:text-xs rfn:text-editor-muted rfn:capitalize">
            {selectedNode.category}
          </div>
        </div>
      </div>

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
        <Button
          size="sm"
          variant={tab === "general" ? "primary" : "ghost"}
          onClick={() => setTab("general")}
        >
          <Settings2 size={14} />
          General
        </Button>

        <Button
          size="sm"
          variant={tab === "schema" ? "primary" : "ghost"}
          onClick={() => setTab("schema")}
        >
          <Braces size={14} />
          Schema
        </Button>
      </div>

      {tab === "general" ? (
        <GeneralProperties
          key={selectedNode.id}
          node={selectedNode}
        />
      ) : (
        <pre
          className="
            rfn:p-3
            rfn:bg-editor-background
            rfn:rounded-editor
            rfn:text-xs
            rfn:whitespace-pre-wrap
            rfn:break-all
          "
        >
          {JSON.stringify(selectedNode, null, 2)}
        </pre>
      )}
    </Panel>
  );
};