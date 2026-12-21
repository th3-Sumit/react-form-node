"use client";

import type { ReactNode } from "react";
import type { FormBuilderProps } from "./builder.types";
import { BuilderProvider } from "./provider/BuilderProvider";

/** Uses the standard builder state engine without rendering the default editor. */
export const BuilderRoot = ({ children, ...props }: FormBuilderProps & { children: ReactNode }) =>
  <BuilderProvider {...props}>{children}</BuilderProvider>;
