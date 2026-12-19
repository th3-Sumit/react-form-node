import type { DeviceType } from "../../types";

export const getDeviceWidth = (
  device: DeviceType
): string => {
  switch (device) {
    case "mobile":
      return "375px";

    case "tablet":
      return "768px";

    case "desktop":
    default:
      return "100%";
  }
};