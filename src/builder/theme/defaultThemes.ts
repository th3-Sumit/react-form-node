import type { EditorTheme } from "./theme.types";

export const lightEditorTheme: EditorTheme = {
  mode: "light",

  colors: {
    primary: "#0d9488",
    primaryForeground: "#ffffff",

    background: "#f1f5f9",
    surface: "#ffffff",

    text: "#111827",
    muted: "#64748b",
    border: "#e2e8f0",

    hover: "#f8fafc",
    selection: "#f0fdfa",

    danger: "#dc2626",
  },

  borderRadius: "6px",

  fontFamily:
    "Inter, system-ui, -apple-system, sans-serif",

  fontSize: "14px",
};

export const darkEditorTheme: EditorTheme = {
  mode: "dark",

  colors: {
    primary: "#14b8a6",
    primaryForeground: "#042f2e",

    background: "#09090b",
    surface: "#18181b",

    text: "#f4f4f5",
    muted: "#a1a1aa",
    border: "#3f3f46",

    hover: "#27272a",
    selection: "#134e4a",

    danger: "#f87171",
  },

  borderRadius: "6px",

  fontFamily:
    "Inter, system-ui, -apple-system, sans-serif",

  fontSize: "14px",
};