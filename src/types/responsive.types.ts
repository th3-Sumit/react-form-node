import type { JsonObject } from "./common.types";
import type { NodeStyles } from "./style.types";
import type { NodeStyle } from "./style.types";
import type { FormTheme } from "./schema.types";

export type DeviceType = "desktop" | "tablet" | "mobile";

export interface Breakpoints {
  tablet: number;
  desktop: number;
}

export interface ResponsiveOverride {
  styles?: NodeStyles;

  props?: JsonObject;

  hidden?: boolean;
}

export type ResponsiveConfig = Partial<Record<DeviceType, ResponsiveOverride>>;

export interface ResponsiveFormOverride {
  styles?: NodeStyle;
  theme?: FormTheme;
}

export type ResponsiveFormConfig = Partial<Record<DeviceType, ResponsiveFormOverride>>;
