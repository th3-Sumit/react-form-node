"use client";

import { Layers } from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";
import { flattenNodes } from "../../core/engine";

import { LayerTree } from "../layers";
import { Panel } from "../ui";

export const LayerPanel = () => {
  const { state, selectNode } = useBuilder();

  const totalNodes = flattenNodes(
    state.schema
  ).length;

  return (
    <Panel
      title="Layers"
      description="Manage your form structure."
    >
      <button
        type="button"
        onClick={() => selectNode(null)}
        className="
          rfn:flex
          rfn:items-center
          rfn:gap-2
          rfn:w-full
          rfn:p-3
          rfn:mb-3
          rfn:border-0
          rfn:rounded-editor
          rfn:bg-editor-background
          rfn:text-editor-text
          rfn:cursor-pointer
          rfn:text-left
        "
      >
        <Layers
          size={18}
          className="rfn:text-editor-primary"
        />

        <div className="rfn:flex-1 rfn:min-w-0">
          <div className="rfn:truncate rfn:text-sm rfn:font-medium">
            {state.schema.name}
          </div>

          <div className="rfn:text-xs rfn:text-editor-muted">
            {totalNodes} components
          </div>
        </div>
      </button>

      <LayerTree nodes={state.schema.nodes} />
    </Panel>
  );
};