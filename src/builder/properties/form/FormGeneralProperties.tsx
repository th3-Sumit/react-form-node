"use client";

import { useBuilder } from "../../hooks/useBuilder";
import { Input } from "../../ui";

export const FormGeneralProperties = () => {
  const { state, updateForm, config } = useBuilder();
  const { schema } = state;

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-4">
      <label className="rfn:flex rfn:flex-col rfn:gap-2 rfn:text-xs">
        Form name
        <Input
          key={schema.name}
          defaultValue={schema.name}
          onBlur={(event) => {
            const name = event.currentTarget.value.trim();
            if (name && name !== schema.name) updateForm({ name });
            else event.currentTarget.value = schema.name;
          }}
        />
      </label>
      {schema.settings.mode === "multiStep" && <div className="rfn:flex rfn:flex-col rfn:gap-3 rfn:text-xs">
        <label className="rfn:flex rfn:flex-col rfn:gap-2">Initial step
          <select value={schema.settings.multiStep?.initialStepId ?? ""}
            onChange={(event) => updateForm({ settings: { multiStep: { ...schema.settings.multiStep,
              initialStepId: event.target.value || undefined } } })}
            className="rfn:w-full rfn:p-3 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface">
            <option value="">First eligible step</option>
            {schema.nodes.filter((node) => node.type === "step").map((node) =>
              <option key={node.id} value={node.id}>{String(node.props.title ?? node.name ?? node.id)}</option>)}
          </select>
        </label>
        <label className="rfn:flex rfn:flex-col rfn:gap-2">Navigation
          <select value={schema.settings.multiStep?.navigationMode ?? "linear"}
            onChange={(event) => updateForm({ settings: { multiStep: { ...schema.settings.multiStep,
              navigationMode: event.target.value as "linear" | "visited" | "free" } } })}
            className="rfn:w-full rfn:p-3 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface">
            <option value="linear">Linear</option><option value="visited">Visited steps</option><option value="free">Free navigation</option>
          </select>
        </label>
        <label className="rfn:flex rfn:flex-col rfn:gap-2">Progress display
          <select value={schema.settings.multiStep?.progressVariant ?? "stepper"}
            onChange={(event) => updateForm({ settings: { multiStep: { ...schema.settings.multiStep,
              progressVariant: event.target.value as "stepper" | "bar" | "dots" | "fraction" } } })}
            className="rfn:w-full rfn:p-3 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface">
            <option value="stepper">Step names</option><option value="bar">Progress bar</option>
            <option value="dots">Dots</option><option value="fraction">Step count</option>
          </select>
        </label>
        <label className="rfn:flex rfn:flex-col rfn:gap-2">Navigation button position
          <select value={schema.settings.multiStep?.navigation?.buttonPosition ?? "default"}
            onChange={(event) => updateForm({ settings: { multiStep: { ...schema.settings.multiStep,
              navigation: { ...schema.settings.multiStep?.navigation,
                buttonPosition: event.target.value === "default" ? undefined : event.target.value as "left" | "center" | "right" } } } })}
            className="rfn:w-full rfn:p-3 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface">
            <option value="default">Default · previous left, next right</option>
            <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
          </select>
        </label>
        <label className="rfn:flex rfn:items-center rfn:justify-between">Validate before Next
          <input type="checkbox" checked={schema.settings.multiStep?.validateOnNext !== false}
            onChange={(event) => updateForm({ settings: { multiStep: { ...schema.settings.multiStep,
              validateOnNext: event.target.checked } } })} />
        </label>
        <label className="rfn:flex rfn:items-center rfn:justify-between">Show progress
          <input type="checkbox" checked={schema.settings.multiStep?.showProgress !== false}
            onChange={(event) => updateForm({ settings: { multiStep: { ...schema.settings.multiStep,
              showProgress: event.target.checked } } })} />
        </label>
      </div>}
      <label className="rfn:flex rfn:flex-col rfn:gap-2 rfn:text-xs">
        Description
        <textarea
          key={schema.description ?? ""}
          defaultValue={schema.description ?? ""}
          rows={4}
          onBlur={(event) => {
            const description = event.currentTarget.value;
            if (description !== (schema.description ?? "")) updateForm({ description });
          }}
          className="rfn:w-full rfn:box-border rfn:p-3 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text rfn:text-sm"
        />
      </label>
      <label className="rfn:flex rfn:flex-col rfn:gap-2 rfn:text-xs">
        Form layout
        <select value={schema.settings.mode ?? "single"}
          onChange={(event) => updateForm({ settings: { mode: event.target.value as "single" | "multiStep" } })}
          className="rfn:w-full rfn:p-3 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface">
          <option value="single">Single page</option>
          {(config?.features?.multiStep !== false || schema.settings.mode === "multiStep") &&
            <option value="multiStep">Multiple steps</option>}
        </select>
        <span className="rfn:text-editor-muted">Changing layout keeps all fields and can be undone. Switching to single page flattens step content.</span>
      </label>
      <div className="rfn:p-3 rfn:bg-editor-background rfn:rounded-editor rfn:text-xs rfn:break-all">
        <div>Form ID: {schema.id}</div>
        <div>Schema version: {schema.schemaVersion}</div>
      </div>
    </div>
  );
};
