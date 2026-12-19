"use client";

import { Monitor, Tablet, Smartphone } from "lucide-react";

import type { DeviceType } from "../../types";

import { useBuilder } from "../hooks/useBuilder";
import { Button } from "../ui";

const devices = [
  {
    value: "desktop",
    label: "Desktop",
    icon: Monitor,
  },
  {
    value: "tablet",
    label: "Tablet",
    icon: Tablet,
  },
  {
    value: "mobile",
    label: "Mobile",
    icon: Smartphone,
  },
] as const;

export const DeviceSwitcher = () => {
  const { state, setDevice } = useBuilder();

  return (
    <div
      className="
        rfn:flex
        rfn:items-center
        rfn:gap-1
        rfn:p-1
        rfn:bg-editor-background
        rfn:rounded-editor
      "
    >
      {devices.map((device) => {
        const Icon = device.icon;

        const active = state.device === device.value;

        return (
          <Button
            key={device.value}
            size="sm"
            variant={active ? "primary" : "ghost"}
            title={device.label}
            aria-label={device.label}
            aria-pressed={active}
            onClick={() => setDevice(device.value as DeviceType)}
          >
            <Icon size={17} />
          </Button>
        );
      })}
    </div>
  );
};
