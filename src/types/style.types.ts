export type StyleValue = string | number;

export interface NodeStyle {
  [property: string]: StyleValue | undefined;

  // Dimensions
  width?: StyleValue;
  height?: StyleValue;
  minWidth?: StyleValue;
  maxWidth?: StyleValue;
  minHeight?: StyleValue;
  maxHeight?: StyleValue;

  // Spacing
  margin?: StyleValue;
  marginTop?: StyleValue;
  marginRight?: StyleValue;
  marginBottom?: StyleValue;
  marginLeft?: StyleValue;

  padding?: StyleValue;
  paddingTop?: StyleValue;
  paddingRight?: StyleValue;
  paddingBottom?: StyleValue;
  paddingLeft?: StyleValue;

  // Layout
  display?: string;
  flexDirection?: string;
  flexWrap?: string;
  justifyContent?: string;
  alignItems?: string;
  gap?: StyleValue;

  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridColumn?: string;
  gridRow?: string;

  // Background
  background?: string;
  backgroundColor?: string;

  // Typography
  color?: string;
  fontSize?: StyleValue;
  fontWeight?: StyleValue;
  fontFamily?: string;
  lineHeight?: StyleValue;
  textAlign?: string;
  letterSpacing?: StyleValue;

  // Border
  border?: string;
  borderWidth?: StyleValue;
  borderColor?: string;
  borderStyle?: string;
  borderRadius?: StyleValue;

  // Appearance
  boxShadow?: string;
  opacity?: number;
  overflow?: string;

  // Images
  objectFit?: string;
  objectPosition?: string;
}

export interface NodeStyles {
  root?: NodeStyle;

  slots?: Record<string, NodeStyle>;

  states?: {
    hover?: NodeStyle;
    focus?: NodeStyle;
    disabled?: NodeStyle;
    error?: NodeStyle;
  };
}
