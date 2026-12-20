"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";
import { Button } from "./Button";
import type { ButtonProps } from "./Button";

interface ImportFormButtonProps {
  variant?: ButtonProps["variant"];
}

export const ImportFormButton = ({ variant = "outline" }: ImportFormButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);
  const { importSchema } = useBuilder();

  const readFile = async (file: File) => {
    setError("");
    setIsReading(true);
    try {
      const message = importSchema(await file.text());
      if (message) setError(message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to read file.");
    } finally {
      setIsReading(false);
    }
  };

  return (
    <div className="rfn:flex rfn:flex-col rfn:items-start rfn:gap-1">
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Select form JSON file"
        className="rfn:sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void readFile(file);
        }}
      />
      <Button variant={variant} disabled={isReading} onClick={() => inputRef.current?.click()}>
        <Upload size={16} className="rfn:shrink-0" />
        {isReading ? "Importing..." : "Import form"}
      </Button>
      {error && <span role="alert" className="rfn:max-w-64 rfn:text-xs rfn:text-editor-danger">{error}</span>}
    </div>
  );
};
