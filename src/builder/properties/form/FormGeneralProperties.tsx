"use client";

import { useBuilder } from "../../hooks/useBuilder";
import { Input } from "../../ui";

export const FormGeneralProperties = () => {
  const { state, updateForm } = useBuilder();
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
      <div className="rfn:p-3 rfn:bg-editor-background rfn:rounded-editor rfn:text-xs rfn:break-all">
        <div>Form ID: {schema.id}</div>
        <div>Schema version: {schema.schemaVersion}</div>
      </div>
    </div>
  );
};
