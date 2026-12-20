"use client";

import { Layers } from "lucide-react";

import type { AnyFormNode } from "../../types";

import { LayerNode } from "./LayerNode";

interface LayerTreeProps {
  nodes: AnyFormNode[];
}

export const LayerTree = ({
  nodes,
}: LayerTreeProps) => {
  if (nodes.length === 0) {
    return (
      <div
        className="
          rfn:flex
          rfn:flex-col
          rfn:items-center
          rfn:justify-center
          rfn:gap-2
          rfn:min-h-40
          rfn:p-4
          rfn:text-center
          rfn:text-editor-muted
        "
      >
        <Layers size={28} />

        <span className="rfn:text-sm rfn:font-medium">
          No components yet
        </span>

        <span className="rfn:text-xs">
          Add components to see your form structure.
        </span>
      </div>
    );
  }

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-1">
      {nodes.map((node) => (
        <LayerNode
          key={node.id}
          node={node}
        />
      ))}
    </div>
  );
};