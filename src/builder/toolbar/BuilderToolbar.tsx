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
import { ExportFormButton } from "../ui/ExportFormButton";
import { TemplateGallery } from "../ui/TemplateGallery";
import type { FormTemplate } from "../../core/templates";
import type { ComponentPreset } from "../../core/presets";
import { PresetGallery } from "../ui/PresetGallery";
import { DeviceSwitcher } from "./DeviceSwitcher";

export const BuilderToolbar = ({ templates, includeBuiltinTemplates, presets }: {
  templates?: FormTemplate[]; includeBuiltinTemplates?: boolean; presets?: ComponentPreset[];
}) => {
  const {
    state,
    canUndo,
    canRedo,
    isSaving,
    undo,
    redo,
    setMode,
    save,
    config,
    slots,
  } = useBuilder();

  const isPreview = state.mode === "preview";
  const slotProps = { schema: state.schema, selectedNodeId: state.selectedNodeId };
  const ToolbarStart = slots?.toolbarStart;
  const ToolbarEnd = slots?.toolbarEnd;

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

      {ToolbarStart && <ToolbarStart {...slotProps} />}

      {/* Undo and redo controls */}
      <div className="rfn:flex rfn:items-center rfn:gap-2">
        {config?.toolbar?.showUndo !== false &&
        <Button
          variant="ghost"
          size="sm"
          title="Undo"
          aria-label="Undo"
          disabled={!canUndo || isPreview}
          onClick={undo}
        >
          <Undo2 size={18} />
        </Button>}

        {config?.toolbar?.showRedo !== false &&
        <Button
          variant="ghost"
          size="sm"
          title="Redo"
          aria-label="Redo"
          disabled={!canRedo || isPreview}
          onClick={redo}
        >
          <Redo2 size={18} />
        </Button>}
      </div>

      {/* Desktop, tablet and mobile controls */}
      {config?.toolbar?.showDeviceSwitcher !== false && <DeviceSwitcher />}

      {/* Preview and save controls */}
      <div className="rfn:flex rfn:items-center rfn:gap-2 rfn-builder-actions">
        {config?.toolbar?.showImport !== false && !config?.readOnly && <ImportFormButton />}
        {config?.toolbar?.showExport !== false && <ExportFormButton />}
        {config?.features?.templates !== false && !config?.readOnly &&
          <TemplateGallery templates={templates} includeBuiltinTemplates={includeBuiltinTemplates} />}
        {config?.features?.presets !== false && !config?.readOnly && <PresetGallery presets={presets} />}
        {config?.toolbar?.showPreview !== false &&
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
        </Button>}

        {config?.toolbar?.showSave !== false &&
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
        </Button>}
        {ToolbarEnd && <ToolbarEnd {...slotProps} />}
      </div>
    </header>
  );
};
