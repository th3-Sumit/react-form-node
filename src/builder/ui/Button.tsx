import type {
  ButtonHTMLAttributes,
} from "react";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "outline"
    | "ghost"
    | "danger";

  size?: "sm" | "md" | "lg";
}

const variants = {
  primary: `
    rfn:bg-editor-primary
    rfn:text-editor-primary-foreground
    rfn:border-transparent
    rfn:hover:opacity-90
  `,

  outline: `
    rfn:bg-editor-surface
    rfn:text-editor-text
    rfn:border-editor-border
    rfn:hover:bg-editor-hover
  `,

  ghost: `
    rfn:bg-transparent
    rfn:text-editor-text
    rfn:border-transparent
    rfn:hover:bg-editor-hover
  `,

  danger: `
    rfn:bg-transparent
    rfn:text-editor-danger
    rfn:border-editor-border
    rfn:hover:bg-editor-hover
  `,
};

const sizes = {
  sm: "rfn:px-2.5 rfn:py-1.5 rfn:text-xs",

  md: "rfn:px-3 rfn:py-2 rfn:text-sm",

  lg: "rfn:px-4 rfn:py-2.5 rfn:text-base",
};

export const Button = ({
  variant = "outline",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      className={[
        "rfn:inline-flex",
        "rfn:items-center",
        "rfn:justify-center",
        "rfn:gap-2",
        "rfn:border",
        "rfn:border-solid",
        "rfn:rounded-editor",
        "rfn:font-medium",
        "rfn:cursor-pointer",
        "rfn:transition-colors",
        "rfn:focus-visible:outline-2",
        "rfn:focus-visible:outline-editor-primary",
        "rfn:disabled:opacity-50",
        "rfn:disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className,
      ].join(" ")}
    >
      {children}
    </button>
  );
};