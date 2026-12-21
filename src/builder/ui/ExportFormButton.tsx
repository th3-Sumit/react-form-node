"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { serializeFormSchema } from "../../core/schema";
import { useBuilder } from "../hooks/useBuilder";
import { Button } from "./Button";

export const ExportFormButton = () => {
  const { state } = useBuilder();
  const [error, setError] = useState("");
  const download = () => {
    try {
      const json = serializeFormSchema(state.schema);
      const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${state.schema.name.trim().replace(/[^a-zA-Z0-9_-]+/g, "-") || "form"}.json`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to export form."); }
  };
  return <div className="rfn:flex rfn:flex-col rfn:gap-1">
    <Button variant="outline" onClick={download}><Download size={16} /> Export form</Button>
    {error && <small role="alert">{error}</small>}
  </div>;
};
