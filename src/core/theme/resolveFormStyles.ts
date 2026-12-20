import type { FormSettings, NodeStyle } from "../../types";

import { resolveFormTheme } from "./resolveFormTheme";

export const resolveFormStyles = (
  settings: FormSettings
): NodeStyle => {
  const theme = resolveFormTheme(settings.theme);

  const overrides = Object.fromEntries(
    Object.entries(settings.styles ?? {}).filter(([, value]) => value !== undefined)
  );

  return {
    display: "flex",
    flexDirection: "column",

    width: "100%",
    maxWidth: "100%",

    padding: 24,
    gap: 16,

    boxSizing: "border-box",
    margin: "0 auto",

    backgroundColor: theme.backgroundColor,
    color: theme.textColor,

    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize,

    borderRadius: theme.borderRadius,

    ...overrides,
  };
};
