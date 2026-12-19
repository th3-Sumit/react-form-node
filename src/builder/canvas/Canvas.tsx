"use client";

import { Monitor, Tablet, Smartphone } from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";

import { CanvasNode } from "./CanvasNode";
import { EmptyCanvas } from "./EmptyCanvas";

import { getDeviceWidth } from "../utils/getDeviceWidth";

const deviceIcons = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
};

export const Canvas = () => {
  const { state, selectNode } = useBuilder();

  const DeviceIcon = deviceIcons[state.device];

  return (
    <main
      onClick={() => selectNode(null)}
      className="
        rfn:flex
        rfn:flex-col
        rfn:items-center
        rfn:min-w-0
        rfn:min-h-0
        rfn:overflow-auto
        rfn:bg-editor-background
        rfn:p-5
      "
    >
      <div
        className="
          rfn:flex
          rfn:items-center
          rfn:gap-2
          rfn:mb-4
          rfn:text-xs
          rfn:text-editor-muted
        "
      >
        <DeviceIcon size={15} />

        <span className="rfn:capitalize">{state.device}</span>

        <span>·</span>

        <span>{getDeviceWidth(state.device)}</span>
      </div>

      <div
        className="
          rfn:w-full
          rfn:min-h-112.5
          rfn:p-5
          rfn:rounded-editor
          rfn:shadow-sm
          rfn:transition-[width]
          rfn:duration-200
        "
        style={{
          width: getDeviceWidth(state.device),
          maxWidth: "100%",

          backgroundColor: "#ffffff",
          color: "#111827",

          colorScheme: "light",

          fontFamily: "Arial, sans-serif",

          fontSize: 14,

          ...state.schema.settings.styles,
        }}
      >
        {state.schema.nodes.length === 0 ? (
          <EmptyCanvas />
        ) : (
          <div className="rfn:flex rfn:flex-col rfn:gap-3">
            {state.schema.nodes.map((node) => (
              <CanvasNode key={node.id} node={node} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
