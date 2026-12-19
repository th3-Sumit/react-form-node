import type { CSSProperties } from "react";
import type { EditorTheme } from "./theme.types";

export type EditorThemeVariables =
  CSSProperties &
  Record<`--rfn-editor-${string}`, string>;

export const getThemeVariables = (
  theme: EditorTheme
): EditorThemeVariables => {
  return {
    "--rfn-editor-primary":
      theme.colors.primary,

    "--rfn-editor-primary-foreground":
      theme.colors.primaryForeground,

    "--rfn-editor-background":
      theme.colors.background,

    "--rfn-editor-surface":
      theme.colors.surface,

    "--rfn-editor-text":
      theme.colors.text,

    "--rfn-editor-muted":
      theme.colors.muted,

    "--rfn-editor-border":
      theme.colors.border,

    "--rfn-editor-hover":
      theme.colors.hover,

    "--rfn-editor-selection":
      theme.colors.selection,

    "--rfn-editor-danger":
      theme.colors.danger,

    "--rfn-editor-radius":
      theme.borderRadius,

    "--rfn-editor-font-family":
      theme.fontFamily,

    "--rfn-editor-font-size":
      theme.fontSize,
  };
};