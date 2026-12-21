"use client";

import type { CSSProperties } from "react";
import { resolveFormStyles } from "../../core/theme";
import { resolveResponsiveFormSettings } from "../../core/responsive";

import {
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";

import {
  useBuilderDrag,
} from "../drag-drop/BuilderDragContext";

import { CanvasChildren } from "./CanvasChildren";
import { EmptyCanvas } from "./EmptyCanvas";
import { DropZone } from "./DropZone";

import {
  getDeviceWidth,
} from "../utils/getDeviceWidth";
import { FittedDeviceFrame } from "../ui/FittedDeviceFrame";
import { StepManager } from "./StepManager";
import { findNodeLocation } from "../../core/engine";

const deviceIcons = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
};

export const Canvas = () => {
  const {
    state,
    selectNode,
    slots,
    config,
  } = useBuilder();
  const EmptySlot = slots?.emptyCanvas;

  const { isDragging } = useBuilderDrag();

  const DeviceIcon =
    deviceIcons[state.device];
  const effectiveSettings = resolveResponsiveFormSettings(state.schema.settings, state.device);
  const deviceWidth = getDeviceWidth(state.device, state.schema.settings.breakpoints);
  const selectedPath = state.selectedNodeId ? findNodeLocation(state.schema, state.selectedNodeId)?.path : undefined;
  const activeStep = state.schema.settings.mode === "multiStep"
    ? state.schema.nodes.find((node) => node.type === "step" && selectedPath?.includes(node.id)) ??
      state.schema.nodes.find((node) => node.type === "step") : undefined;
  const canvasNodes = activeStep ? [activeStep] : state.schema.nodes;

  return (
    <main
      onClick={() => selectNode(null)}
      className="
        rfn:flex
        rfn:flex-col
        rfn:items-stretch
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
          rfn:self-center
          rfn:gap-2
          rfn:mb-4
          rfn:text-xs
          rfn:text-editor-muted
        "
      >
        <DeviceIcon size={15} />

        <span className="rfn:capitalize">
          {state.device}
        </span>

        <span>·</span>

        <span>
          {deviceWidth}
        </span>
      </div>

      {config?.features?.multiStep !== false && <StepManager />}

      <FittedDeviceFrame deviceWidth={deviceWidth} fluid={state.schema.nodes.length === 0}>
        <div
          data-rfn-form=""
          className="rfn:min-h-[450px] rfn:shadow-sm"
          style={{
            ...(resolveFormStyles(effectiveSettings) as CSSProperties),
            colorScheme: "light",
          }}
        >
          {state.schema.nodes.length === 0 ? (
            isDragging ? (
              <DropZone
                parentId={null}
                index={0}
                empty
                label="Drop your first component here"
              />
            ) : (
              EmptySlot ? <EmptySlot schema={state.schema} selectedNodeId={state.selectedNodeId} /> : <EmptyCanvas />
            )
          ) : (
            <div className="rfn:flex rfn:flex-col rfn:gap-1">
              <CanvasChildren
                nodes={canvasNodes}
                parentId={null}
              />
            </div>
          )}
        </div>
      </FittedDeviceFrame>
    </main>
  );
};
