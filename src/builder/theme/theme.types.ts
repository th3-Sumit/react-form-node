export type EditorThemeMode = "light" | "dark";

export interface EditorThemeColors {
  primary: string;
  primaryForeground: string;

  background: string;
  surface: string;

  text: string;
  muted: string;
  border: string;

  hover: string;
  selection: string;

  danger: string;
}

export interface EditorTheme {
  mode: EditorThemeMode;

  colors: EditorThemeColors;

  borderRadius: string;

  fontFamily: string;

  fontSize: string;
}

export interface EditorThemeOptions {
  mode?: EditorThemeMode;

  colors?: Partial<EditorThemeColors>;

  borderRadius?: string;

  fontFamily?: string;

  fontSize?: string;
}