import type {
  SelectHTMLAttributes,
} from "react";

export const Select = ({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) => {
  return (
    <select
      {...props}
      className={[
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
        "rfn:outline-none",
        "rfn:focus:border-editor-primary",
        className,
      ].join(" ")}
    >
      {children}
    </select>
  );
};