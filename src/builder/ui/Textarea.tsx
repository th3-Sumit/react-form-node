import type {
  TextareaHTMLAttributes,
} from "react";

export const Textarea = ({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  return (
    <textarea
      rows={3}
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
        "rfn:resize-y",
        "rfn:outline-none",
        "rfn:focus:border-editor-primary",
        className,
      ].join(" ")}
    />
  );
};