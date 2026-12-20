"use client";

import type { FormTheme, StyleValue } from "../../../types";
import { resolveResponsiveFormSettings } from "../../../core/responsive";
import { resolveFormTheme, resolveFormStyles } from "../../../core/theme";
import { useBuilder } from "../../hooks/useBuilder";
import { StyleColorInput } from "../controls/StyleColorInput";
import { StyleValueInput } from "../controls/StyleValueInput";

const colors = ["primaryColor", "backgroundColor", "textColor", "borderColor", "errorColor"] as const;
const layout = ["width", "maxWidth", "minHeight", "padding", "gap", "margin"] as const;

export const ResponsiveFormProperties = () => {
  const { state, updateResponsiveForm, removeResponsiveForm } = useBuilder();
  const device = state.device;
  const effective = resolveResponsiveFormSettings(state.schema.settings, device);
  const theme = resolveFormTheme(effective.theme);
  const styles = resolveFormStyles(effective);
  const override = state.schema.settings.responsive?.[device];
  const setTheme = (key: keyof FormTheme, value: StyleValue | undefined) => {
    if (value === undefined) removeResponsiveForm(device, { kind: "theme", key });
    else updateResponsiveForm(device, { theme: { [key]: value } });
  };
  const setStyle = (key: string, value: StyleValue | undefined) => {
    if (value === undefined) removeResponsiveForm(device, { kind: "style", key });
    else updateResponsiveForm(device, { styles: { [key]: value } });
  };
  return (
    <div className="rfn:flex rfn:flex-col rfn:gap-5">
      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs">{device} colors</h4>
        {colors.map((key) => <div key={key} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          <div className="rfn:flex rfn:justify-between"><span>{key}</span>
            {override?.theme?.[key] !== undefined && <button type="button" onClick={() => setTheme(key, undefined)} className="rfn:text-editor-primary">Reset</button>}
          </div>
          <StyleColorInput value={theme[key]} onChange={(value) => setTheme(key, value)} />
        </div>)}
      </section>
      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs">Layout</h4>
        {layout.map((key) => <div key={key} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          <div className="rfn:flex rfn:justify-between"><span>{key}</span>
            {override?.styles?.[key] !== undefined && <button type="button" onClick={() => setStyle(key, undefined)} className="rfn:text-editor-primary">Reset</button>}
          </div>
          <StyleValueInput value={styles[key]} onChange={(value) => setStyle(key, value)} />
        </div>)}
      </section>
      <section className="rfn:flex rfn:flex-col rfn:gap-3">
        <h4 className="rfn:m-0 rfn:text-xs">Typography</h4>
        {(["fontFamily", "fontSize", "borderRadius"] as const).map((key) => <div key={key} className="rfn:flex rfn:flex-col rfn:gap-1 rfn:text-xs">
          <div className="rfn:flex rfn:justify-between"><span>{key}</span>
            {override?.theme?.[key] !== undefined && <button type="button" onClick={() => setTheme(key, undefined)} className="rfn:text-editor-primary">Reset</button>}
          </div>
          <StyleValueInput value={theme[key]} onChange={(value) => setTheme(key, value)} />
        </div>)}
      </section>
      <button type="button" disabled={!override} onClick={() => removeResponsiveForm(device, { kind: "device" })} className="rfn:text-left rfn:text-xs rfn:text-editor-primary">Reset all {device} form overrides</button>
    </div>
  );
};
