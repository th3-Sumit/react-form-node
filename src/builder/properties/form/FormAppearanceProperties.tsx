"use client";

import type { FormTheme, StyleValue } from "../../../types";
import { resolveFormTheme, resolveFormStyles } from "../../../core/theme";
import { useBuilder } from "../../hooks/useBuilder";
import { StyleValueInput } from "../controls/StyleValueInput";
import { StyleColorInput } from "../controls/StyleColorInput";

const colors = [
  ["primaryColor", "Primary color"],
  ["backgroundColor", "Background color"],
  ["textColor", "Text color"],
  ["borderColor", "Border color"],
  ["errorColor", "Error color"],
] as const;

const layout = [
  ["width", "Width"],
  ["maxWidth", "Maximum width"],
  ["minHeight", "Minimum height"],
  ["padding", "Padding"],
  ["gap", "Component spacing"],
  ["margin", "Margin"],
] as const;

export const FormAppearanceProperties = () => {
  const { state, updateForm } = useBuilder();
  const { settings } = state.schema;
  const theme = resolveFormTheme(settings.theme);
  const styles = resolveFormStyles(settings);

  const updateTheme = (value: Partial<FormTheme>) => updateForm({ settings: { theme: value } });
  const updateStyle = (property: string, value: StyleValue | undefined) =>
    updateForm({ settings: { styles: { [property]: value } } });

  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-5">
      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs">Colors</h4>
        {colors.map(([key, label]) => (
          <label key={key} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
            {label}
            <StyleColorInput value={theme[key]} onChange={(value) => updateTheme({ [key]: value === undefined ? undefined : String(value) })} />
          </label>
        ))}
      </section>
      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs">Layout</h4>
        {layout.map(([key, label]) => (
          <label key={key} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
            {label}
            <StyleValueInput value={styles[key]} onChange={(value) => updateStyle(key, value)} />
          </label>
        ))}
      </section>
      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs">Typography</h4>
        <label className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          Font family
          <select aria-label="Font family" value={theme.fontFamily} onChange={(event) => updateTheme({ fontFamily: event.target.value })} className="rfn:w-full rfn:p-2 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:text-editor-text">
            {["Arial, sans-serif", "Inter, sans-serif", "Roboto, sans-serif", "Georgia, serif", "Verdana, sans-serif", "system-ui, sans-serif", "monospace"].map((font) => <option key={font} value={font}>{font}</option>)}
          </select>
        </label>
        <label className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          Font size
          <StyleValueInput value={theme.fontSize} onChange={(value) => updateTheme({ fontSize: value })} />
        </label>
        <label className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          Border radius
          <StyleValueInput value={theme.borderRadius} onChange={(value) => updateTheme({ borderRadius: value })} />
        </label>
      </section>
    </div>
  );
};
