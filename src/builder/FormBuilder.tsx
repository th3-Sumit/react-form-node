"use client";

import { useMemo } from "react";

import type {
  FormBuilderProps,
} from "./builder.types";

import type {
  EditorThemeOptions,
} from "./theme";

import {
  resolveTheme,
  getThemeVariables,
} from "./theme";

// import {
//   BuilderProvider,
// } from "./providers/BuilderProvider";

import { useBuilder } from "./hooks/useBuilder";

// import {
//   BuilderToolbar,
// } from "./toolbar/BuilderToolbar";

import {
  ComponentPanel,
} from "./panels/ComponentPanel";

import {
  PropertyPanel,
} from "./panels/PropertyPanel";

import { Canvas } from "./canvas/Canvas";

import { Preview } from "./preview/Preview";

import { flattenNodes } from "../core/engine";

import "../styles/tailwind.css";
import { BuilderProvider } from "./provider/BuilderProvider";
import { BuilderToolbar } from "./toolbar/BuilderToolbar";

interface BuilderContentProps {
  theme?: EditorThemeOptions;
  className?: string;
}

const BuilderContent = ({
  theme,
  className,
}: BuilderContentProps) => {
  const { state } = useBuilder();

  const resolvedTheme = useMemo(
    () => resolveTheme(theme),
    [theme]
  );

  const themeVariables = useMemo(
    () => getThemeVariables(resolvedTheme),
    [resolvedTheme]
  );

  const nodes = useMemo(
    () => flattenNodes(state.schema),
    [state.schema]
  );

  const totalFields = nodes.filter(
    ({ node }) => node.category === "field"
  ).length;

  return (
    <div
      data-rfn-theme={resolvedTheme.mode}
      style={themeVariables}
      className={[
        "rfn-root",
        "rfn:flex",
        "rfn:flex-col",
        "rfn:w-full",
        "rfn:h-full",
        "rfn:min-h-[600px]",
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
      <BuilderToolbar />

      {state.mode === "design" ? (
        <div
          className="
            rfn:grid
            rfn:grid-cols-[240px_minmax(0,1fr)_290px]
            rfn:flex-1
            rfn:min-h-0
            rfn:overflow-hidden
          "
        >
          <ComponentPanel />

          <Canvas />

          <PropertyPanel
            key={state.selectedNodeId ?? "empty"}
          />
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
          <span>
            {nodes.length} components
          </span>

          <span>·</span>

          <span>
            {totalFields} fields
          </span>
        </div>

        <span>
          Schema v{state.schema.schemaVersion}
        </span>
      </footer>
    </div>
  );
};

export const FormBuilder = (
  props: FormBuilderProps
) => {
  return (
    <BuilderProvider {...props}>
      <BuilderContent
        theme={props.theme}
        className={props.className}
      />
    </BuilderProvider>
  );
};