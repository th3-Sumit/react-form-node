import { forwardRef } from "react";

import type {
  InputHTMLAttributes,
} from "react";

export type InputProps =
  InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<
  HTMLInputElement,
  InputProps
>(
  (
    {
      className = "",
      type = "text",
      ...props
    },
    ref
  ) => {
    return (
      <input
        {...props}
        ref={ref}
        type={type}
        className={[
          "rfn:block",
          "rfn:w-full",
          "rfn:min-w-0",
          "rfn:px-3",
          "rfn:py-2",
          "rfn:border",
          "rfn:border-solid",
          "rfn:border-editor-border",
          "rfn:rounded-editor",
          "rfn:bg-editor-surface",
          "rfn:text-editor-text",
          "rfn:placeholder:text-editor-muted",
          "rfn:outline-none",
          "rfn:focus:border-editor-primary",
          "rfn:focus:ring-1",
          "rfn:focus:ring-editor-primary",
          "rfn:disabled:opacity-50",
          className,
        ].join(" ")}
      />
    );
  }
);

Input.displayName = "Input";