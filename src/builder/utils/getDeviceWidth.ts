import type { DeviceType, Breakpoints } from "../../types";
import { resolveBreakpoints } from "../../core/responsive";

export const getDeviceWidth = (
  device: DeviceType,
  breakpoints?: Breakpoints,
): string => {
  const limits = resolveBreakpoints(breakpoints);
  switch (device) {
    case "mobile":
      return `${Math.min(375, limits.tablet * 0.8)}px`;

    case "tablet":
      return `${Math.min(Math.max(limits.tablet, 768), (limits.tablet + limits.desktop) / 2)}px`;

    case "desktop":
    default:
      return `${Math.max(limits.desktop, 1200)}px`;
  }
};
