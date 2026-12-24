"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Blocks, LayoutTemplate, Settings2 } from "lucide-react";

import type { FormBuilderProps } from "./builder.types";

import type { EditorThemeOptions } from "./theme";

import { resolveTheme, getThemeVariables } from "./theme";
import { BuilderDragDropProvider } from "./drag-drop/BuilderDragDropProvider";

import { useBuilder } from "./hooks/useBuilder";

import { PropertyPanel } from "./panels/PropertyPanel";

import { Canvas } from "./canvas/Canvas";

import { Preview } from "./preview/Preview";

import { flattenNodes } from "../core/engine";
import { getDeviceFromWidth } from "../core/responsive";
import { useContainerWidth } from "../hooks/useContainerWidth";

import "../styles/tailwind.css";
import { BuilderProvider } from "./provider/BuilderProvider";
import { BuilderToolbar } from "./toolbar/BuilderToolbar";
import { LeftSidebar } from "./panels/LeftSidebar";

interface BuilderContentProps {
  theme?: EditorThemeOptions;
  className?: string;
  templates?: FormBuilderProps["templates"];
  includeBuiltinTemplates?: boolean;
  presets?: FormBuilderProps["presets"];
}

type EditorPane = "components" | "canvas" | "properties";

const editorPanes = [
  { value: "components", label: "Components", icon: Blocks },
  { value: "canvas", label: "Canvas", icon: LayoutTemplate },
  { value: "properties", label: "Properties", icon: Settings2 },
] as const;

const BuilderContent = ({ theme, className, templates, includeBuiltinTemplates, presets }: BuilderContentProps) => {
  const { state, setAutomaticDevice, config, slots, propertyFocus } = useBuilder();
  const [activePane, setActivePane] = useState<EditorPane>("canvas");
  const paneId = useId();
  const showLeft = config?.panels?.showComponents !== false || config?.panels?.showLayers !== false;
  const showRight = config?.panels?.showProperties !== false;
  const visiblePanes = editorPanes.filter((pane) => pane.value === "components" ? showLeft : pane.value === "properties" ? showRight : true);
  const currentPane = visiblePanes.some((pane) => pane.value === activePane) ? activePane : "canvas";
  const PropertySlot = slots?.propertyPanel;
  const { ref: rootRef, width } = useContainerWidth();

  const resolvedTheme = useMemo(() => resolveTheme(theme), [theme]);

  const themeVariables = useMemo(
    () => getThemeVariables(resolvedTheme),
    [resolvedTheme],
  );

  const nodes = useMemo(() => flattenNodes(state.schema), [state.schema]);

  const totalFields = nodes.filter(
    ({ node }) => node.category === "field",
  ).length;
  const previousView = useRef({ count: nodes.length, selectedId: state.selectedNodeId });

  useEffect(() => {
    if (width !== null) {
      setAutomaticDevice(getDeviceFromWidth(width, state.schema.settings.breakpoints));
    }
  }, [width, setAutomaticDevice, state.schema.settings.breakpoints]);

  useEffect(() => {
    const previous = previousView.current;
    if (nodes.length > previous.count || (previous.selectedId && !state.selectedNodeId)) {
      setActivePane("canvas");
    } else if (state.selectedNodeId && state.selectedNodeId !== previous.selectedId) {
      setActivePane("properties");
    }
    previousView.current = { count: nodes.length, selectedId: state.selectedNodeId };
  }, [nodes.length, state.selectedNodeId]);

  return (
    <div
      ref={rootRef}
      data-rfn-theme={resolvedTheme.mode}
      style={themeVariables}
      className={[
        "rfn-root",
        "rfn:flex",
        "rfn:flex-col",
        "rfn:w-full",
        "rfn:h-full",
        "rfn:min-h-150",
        "rfn:overflow-hidden",
        "rfn:border",
        "rfn:border-solid",
        "rfn:border-editor-border",
        "rfn:rounded-editor",
        "rfn:bg-editor-surface",
        "rfn:text-editor-text",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <BuilderDragDropProvider>
        <BuilderToolbar templates={templates} includeBuiltinTemplates={includeBuiltinTemplates} presets={presets} />

        {state.mode === "design" ? (
          <div className="rfn:flex rfn:flex-col rfn:flex-1 rfn:min-h-0 rfn:overflow-hidden">
            <nav className="rfn-builder-pane-nav" aria-label="Editor panels">
              {visiblePanes.map(({ value, label, icon: Icon }) => (
                <button key={value} type="button" aria-label={label} aria-pressed={currentPane === value}
                  aria-controls={`${paneId}-${value}`}
                  data-active={currentPane === value}
                  onClick={() => setActivePane(value)}>
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="rfn-builder-layout" style={{ "--rfn-layout-columns":
              `${showLeft ? "240px " : ""}minmax(0, 1fr)${showRight ? " 290px" : ""}` } as CSSProperties}>
              {showLeft && <div id={`${paneId}-components`} className="rfn-builder-pane" data-pane="components" data-active={currentPane === "components"}>
                <LeftSidebar />
              </div>}
              <div id={`${paneId}-canvas`} className="rfn-builder-pane" data-pane="canvas" data-active={currentPane === "canvas"}>
                <Canvas />
              </div>
              {showRight && <div id={`${paneId}-properties`} className="rfn-builder-pane" data-pane="properties" data-active={currentPane === "properties"}>
                {PropertySlot ? <PropertySlot schema={state.schema} selectedNodeId={state.selectedNodeId} />
                  : <PropertyPanel key={`${state.selectedNodeId ?? "empty"}:${propertyFocus?.serial ?? 0}`}
                      initialFocus={propertyFocus?.nodeId === state.selectedNodeId ? propertyFocus : null} />}
              </div>}
            </div>
          </div>
        ) : (
          <Preview />
        )}

        {/* Status bar */}

        <footer
          className="
          rfn:flex
          rfn:items-center
          rfn:justify-between
          rfn:gap-3
          rfn:px-4
          rfn:py-2
          rfn:border-t
          rfn:border-solid
          rfn:border-editor-border
          rfn:text-xs
          rfn:text-editor-muted
        "
        >
          <div className="rfn:flex rfn:items-center rfn:gap-3">
            <span>{nodes.length} components</span>

            <span>·</span>

            <span>{totalFields} fields</span>
          </div>

          <span>Schema v{state.schema.schemaVersion}</span>
        </footer>
      </BuilderDragDropProvider>
    </div>
  );
};

export const FormBuilder = (props: FormBuilderProps) => {
  const templates = [...(props.extensions?.templates ?? []), ...(props.templates ?? [])];
  const presets = [...(props.extensions?.presets ?? []), ...(props.presets ?? [])];
  return (
    <BuilderProvider {...props}>
      <BuilderContent theme={props.theme} className={props.className}
        templates={templates} includeBuiltinTemplates={props.includeBuiltinTemplates} presets={presets} />
    </BuilderProvider>
  );
};
