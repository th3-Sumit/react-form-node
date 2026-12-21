"use client";

import { Eye } from "lucide-react";

import { FormRenderer } from "../../renderer";

import { useBuilder } from "../hooks/useBuilder";

import { getDeviceWidth } from "../utils/getDeviceWidth";
import { FittedDeviceFrame } from "../ui/FittedDeviceFrame";

export const Preview = () => {
  const { state, registry, validators, actionRegistry, previewActions, googleMapsApiKey, previewDataSources, extensions } = useBuilder();
  return (
    <main
      className="
        rfn:flex
        rfn:flex-col
        rfn:items-stretch
        rfn:flex-1
        rfn:min-h-0
        rfn:overflow-auto
        rfn:p-6
        rfn:bg-editor-background
      "
    >
      <div
        className="
          rfn:flex
          rfn:items-center
          rfn:self-center
          rfn:gap-2
          rfn:mb-4
          rfn:text-editor-muted
          rfn:text-xs
        "
      >
        <Eye size={15} />
        Preview mode · {state.device}
      </div>

      <FittedDeviceFrame
        deviceWidth={getDeviceWidth(state.device, state.schema.settings.breakpoints)}
        className="rfn:shadow-sm"
        style={{ colorScheme: "light" }}
      >
        <FormRenderer
          schema={state.schema}
          device={state.device}
          registry={extensions ? undefined : registry}
          validators={validators}
          extensions={extensions}
          actionRegistry={extensions ? undefined : actionRegistry}
          actions={previewActions}
          googleMapsApiKey={googleMapsApiKey}
          dataSources={previewDataSources}
        />
      </FittedDeviceFrame>
    </main>
  );
};
