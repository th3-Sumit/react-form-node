"use client";

import type { FormHTMLAttributes, ReactNode } from "react";
import type { FormRendererProps } from "./renderer.types";
import { FormProvider } from "./providers/FormProvider";
import { useFormContext } from "./hooks/useFormContext";

/** Provides the standard runtime without rendering a native form. */
export const FormRoot = ({ children, ...props }: FormRendererProps & { children: ReactNode }) =>
  <FormProvider {...props}>{children}</FormProvider>;

/** Optional native form surface for headless consumers. */
export const FormElement = ({ children, onSubmit, ...props }: FormHTMLAttributes<HTMLFormElement>) => {
  const { setFormRoot, submit } = useFormContext();
  return <form {...props} ref={setFormRoot} onSubmit={(event) => {
    onSubmit?.(event);
    if (!event.defaultPrevented) { event.preventDefault(); void submit(); }
  }}>{children}</form>;
};
