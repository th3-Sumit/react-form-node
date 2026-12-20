"use client";

import type { Breakpoints, DeviceType } from "../types";
import { getDeviceFromWidth } from "../core/responsive";
import { useContainerWidth } from "./useContainerWidth";

export const useResponsiveDevice = (breakpoints: Breakpoints, forced?: DeviceType) => {
  const { ref, width } = useContainerWidth();
  return { ref, width, device: forced ?? (width === null ? "mobile" : getDeviceFromWidth(width, breakpoints)) };
};
