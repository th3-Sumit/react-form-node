"use client";

import { useState } from "react";

import type { StyleValue } from "../../../types";

import { Input } from "../../ui";

interface StyleValueInputProps {
  value?: StyleValue;
  placeholder?: string;
  numeric?: boolean;
  disabled?: boolean;
  onChange: (value: StyleValue | undefined) => void;
}

export const StyleValueInput = ({
  value,
  placeholder,
  numeric = false,
  disabled = false,
  onChange,
}: StyleValueInputProps) => {
  const [draft, setDraft] = useState<string | null>(null);

  const displayValue = draft ?? String(value ?? "");

  const commit = () => {
    if (draft === null) {
      return;
    }

    const nextValue = draft.trim();

    setDraft(null);

    if (!nextValue) {
      onChange(undefined);
      return;
    }

    if (numeric) {
      const parsed = Number(nextValue);

      if (!Number.isFinite(parsed)) {
        return;
      }

      onChange(parsed);
      return;
    }

    // Preserve numeric values for React CSS properties.
    const isNumber = /^-?(?:\d+\.?\d*|\.\d+)$/.test(nextValue);

    onChange(isNumber ? Number(nextValue) : nextValue);
  };

  return (
    <Input
      type={numeric ? "number" : "text"}
      value={displayValue}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }

        if (event.key === "Escape") {
          event.preventDefault();
          setDraft(null);
        }
      }}
    />
  );
};
