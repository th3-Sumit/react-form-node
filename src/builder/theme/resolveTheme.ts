import type {
  EditorTheme,
  EditorThemeOptions,
} from "./theme.types";

import {
  lightEditorTheme,
  darkEditorTheme,
} from "./defaultThemes";

export const resolveTheme = (
  options: EditorThemeOptions = {}
): EditorTheme => {
  const defaultTheme =
    options.mode === "dark"
      ? darkEditorTheme
      : lightEditorTheme;

  return {
    mode: options.mode ?? defaultTheme.mode,

    colors: {
      ...defaultTheme.colors,
      ...options.colors,
    },

    borderRadius:
      options.borderRadius ??
      defaultTheme.borderRadius,

    fontFamily:
      options.fontFamily ??
      defaultTheme.fontFamily,

    fontSize:
      options.fontSize ??
      defaultTheme.fontSize,
  };
};