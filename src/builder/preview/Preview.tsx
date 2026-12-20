"use client";

import { useState } from "react";

import { Eye } from "lucide-react";

import type { FormValues } from "../../types";

import { FormRenderer } from "../../renderer";

import { useBuilder } from "../hooks/useBuilder";

import { getDeviceWidth } from "../utils/getDeviceWidth";
import { FittedDeviceFrame } from "../ui/FittedDeviceFrame";

export const Preview = () => {
  const { state, registry, validators, actionRegistry, previewActions } = useBuilder();
  const [actionLog, setActionLog] = useState<string[]>([]);

  const [submittedValues, setSubmittedValues] = useState<FormValues | null>(
    null,
  );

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
          registry={registry}
          validators={validators}
          actionRegistry={actionRegistry}
          actions={previewActions}
          onActionComplete={(result) => setActionLog((current) => [`${result.event}: ${result.status}${result.failedActionId ? ` (${result.failedActionId})` : ""}`, ...current].slice(0, 10))}
          onSubmit={(values) => {
            setSubmittedValues(values);
          }}
          onReset={() => {
            setSubmittedValues(null);
          }}
        />
      </FittedDeviceFrame>
      <div className="rfn:w-full rfn:max-w-3xl rfn:mt-4 rfn:text-xs" aria-live="polite">
        <strong>Action log</strong>
        {actionLog.length === 0 ? <p>No actions run yet.</p> : <ol>{actionLog.map((item, index) => <li key={`${index}:${item}`}>{item}</li>)}</ol>}
      </div>

      {submittedValues && (
        <div
          className="
            rfn:w-full
            rfn:max-w-3xl
            rfn:mt-5
            rfn:p-4
            rfn:bg-editor-surface
            rfn:rounded-editor
            rfn:border
            rfn:border-solid
            rfn:border-editor-border
          "
        >
          <strong>Preview submission data</strong>

          <pre
            className="
              rfn:text-xs
              rfn:whitespace-pre-wrap
              rfn:break-all
            "
          >
            {JSON.stringify(submittedValues, null, 2)}
          </pre>
        </div>
      )}
    </main>
  );
};
