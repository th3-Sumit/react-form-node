"use client";

import {
  Boxes,
  Undo2,
  Redo2,
  Eye,
  Pencil,
  Save,
  LoaderCircle,
} from "lucide-react";

import { useBuilder } from "../hooks/useBuilder";
import { Button } from "../ui";
import { ImportFormButton } from "../ui/ImportFormButton";
import { DeviceSwitcher } from "./DeviceSwitcher";

export const BuilderToolbar = () => {
  const {
    state,
    canUndo,
    canRedo,
    isSaving,
    undo,
    redo,
    setMode,
    save,
  } = useBuilder();

  const isPreview = state.mode === "preview";

  return (
    <header
      className="
        rfn:flex
        rfn:items-center
        rfn:justify-between
        rfn:flex-wrap
        rfn:gap-4
        rfn:px-4
        rfn:py-3
        rfn:border-b
        rfn:border-solid
        rfn:border-editor-border
        rfn:bg-editor-surface
        rfn-builder-toolbar
      "
    >
      {/* Brand and form name */}
      <div className="rfn:flex rfn:items-center rfn:gap-3 rfn-builder-brand">
        <div
          className="
            rfn:flex
            rfn:items-center
            rfn:justify-center
            rfn:size-10
            rfn:rounded-editor
            rfn:bg-editor-selection
            rfn:text-editor-primary
          "
        >
          <Boxes size={22} />
        </div>

        <div>
          <div className="rfn:font-semibold rfn:text-editor-text">
            React Form Node
          </div>

          <div className="rfn:text-xs rfn:text-editor-muted">
            {state.schema.name}
          </div>
        </div>
      </div>

      {/* Undo and redo controls */}
      <div className="rfn:flex rfn:items-center rfn:gap-2">
        <Button
          variant="ghost"
          size="sm"
          title="Undo"
          aria-label="Undo"
          disabled={!canUndo || isPreview}
          onClick={undo}
        >
          <Undo2 size={18} />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          title="Redo"
          aria-label="Redo"
          disabled={!canRedo || isPreview}
          onClick={redo}
        >
          <Redo2 size={18} />
        </Button>
      </div>

      {/* Desktop, tablet and mobile controls */}
      <DeviceSwitcher />

      {/* Preview and save controls */}
      <div className="rfn:flex rfn:items-center rfn:gap-2 rfn-builder-actions">
        <ImportFormButton />
        <Button
          variant="outline"
          onClick={() =>
            setMode(isPreview ? "design" : "preview")
          }
        >
          {isPreview ? (
            <Pencil size={16} />
          ) : (
            <Eye size={16} />
          )}

          {isPreview ? "Back to Editor" : "Preview"}
        </Button>

        <Button
          variant="primary"
          disabled={isSaving}
          onClick={() => void save()}
        >
          {isSaving ? (
            <LoaderCircle
              size={16}
              className="rfn:animate-spin"
            />
          ) : (
            <Save size={16} />
          )}

          {isSaving ? "Saving..." : "Save Form"}
        </Button>
      </div>
    </header>
  );
};
