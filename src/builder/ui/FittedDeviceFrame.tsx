"use client";

import type { CSSProperties, ReactNode } from "react";
import { useContainerWidth } from "../../hooks/useContainerWidth";

interface FittedDeviceFrameProps {
  deviceWidth: string;
  fluid?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export const FittedDeviceFrame = ({
  deviceWidth,
  fluid = false,
  className,
  style,
  children,
}: FittedDeviceFrameProps) => {
  const { ref, width } = useContainerWidth();
  const targetWidth = Number.parseFloat(deviceWidth);
  const scale = fluid || width === null || targetWidth <= 0
    ? 1
    : Math.min(1, width / targetWidth);

  return (
    <div ref={ref} className="rfn:w-full rfn:min-w-0">
      <div
        className={className}
        data-rfn-preview-scale={scale}
        style={{
          ...style,
          width: fluid ? "100%" : deviceWidth,
          zoom: scale,
          marginInline: "auto",
        }}
      >
        {children}
      </div>
    </div>
  );
};
