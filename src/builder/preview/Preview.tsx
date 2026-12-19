"use client";

import { useState } from "react";

import { Eye } from "lucide-react";

import type { FormValues } from "../../types";

import { FormRenderer } from "../../renderer";

import { useBuilder } from "../hooks/useBuilder";

import { getDeviceWidth } from "../utils/getDeviceWidth";

export const Preview = () => {
  const { state, registry } = useBuilder();

  const [submittedValues, setSubmittedValues] = useState<FormValues | null>(
    null,
  );

  return (
    <main
      className="
        rfn:flex
        rfn:flex-col
        rfn:items-center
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
          rfn:gap-2
          rfn:mb-4
          rfn:text-editor-muted
          rfn:text-xs
        "
      >
        <Eye size={15} />
        Preview mode · {state.device}
      </div>

      <div
        className="
          rfn:p-6
          rfn:rounded-editor
          rfn:shadow-sm
        "
        style={{
          width: getDeviceWidth(state.device),
          maxWidth: "100%",
          backgroundColor: "#ffffff",
          color: "#111827",
          colorScheme: "light",
          fontFamily: "Arial, sans-serif",
          fontSize: 14,
        }}
      >
        <FormRenderer
          schema={state.schema}
          registry={registry}
          onSubmit={(values) => {
            setSubmittedValues(values);
          }}
          onReset={() => {
            setSubmittedValues(null);
          }}
        />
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
