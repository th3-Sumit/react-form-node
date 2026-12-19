import type { JsonObject } from "./common.types";
import type { NodeStyles } from "./style.types";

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
