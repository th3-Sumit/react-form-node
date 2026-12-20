import type { FormTheme } from "../../types";

export const DEFAULT_FORM_THEME: Readonly<
  Required<FormTheme>
> = {
  primaryColor: "#0d9488",
  backgroundColor: "#ffffff",
  textColor: "#111827",
  errorColor: "#dc2626",
  borderColor: "#d1d5db",
  borderRadius: 6,
  fontFamily: "Arial, sans-serif",
  fontSize: 14,
};