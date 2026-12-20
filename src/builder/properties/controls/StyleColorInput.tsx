"use client";

import type { StyleValue } from "../../../types";

import { StyleValueInput } from "./StyleValueInput";

interface StyleColorInputProps {
  value?: StyleValue;
  disabled?: boolean;
  onChange: (value: StyleValue | undefined) => void;
}

export const StyleColorInput = ({
  value,
  disabled = false,
  onChange,
}: StyleColorInputProps) => {
  const color = String(value ?? "");

  const pickerColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#000000";

  return (
    <div className="rfn:flex rfn:items-center rfn:gap-2">
      <input
        type="color"
        aria-label="Choose color"
        defaultValue={pickerColor}
        key={pickerColor}
        disabled={disabled}
        onBlur={(event) => {
          if (event.currentTarget.value !== pickerColor) {
            onChange(event.currentTarget.value);
          }
        }}
        className="
          rfn:size-9
          rfn:shrink-0
          rfn:p-1
          rfn:border
          rfn:border-solid
          rfn:border-editor-border
          rfn:rounded-editor
          rfn:bg-editor-surface
          rfn:cursor-pointer
        "
      />

      <div className="rfn:flex-1 rfn:min-w-0">
        <StyleValueInput
          value={value}
          placeholder="transparent"
          disabled={disabled}
          onChange={onChange}
        />
      </div>
    </div>
  );
};
