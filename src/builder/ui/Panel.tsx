import type { ReactNode } from "react";

interface PanelProps {
  title: string;

  description?: string;

  children: ReactNode;

  className?: string;

  position?: "left" | "right";
}

export const Panel = ({
  title,
  description,
  children,
  className = "",
  position = "left",
}: PanelProps) => {
  return (
    <aside
      className={[
        "rfn:min-w-0",
        "rfn:min-h-0",
        "rfn:overflow-y-auto",
        "rfn:p-4",
        "rfn:bg-editor-surface",
        "rfn:border-solid",
        "rfn:border-editor-border",

        position === "left"
          ? "rfn:border-r"
          : "rfn:border-l",

        className,
      ].join(" ")}
    >
      <div className="rfn:mb-4">
        <h3
          className="
            rfn:m-0
            rfn:text-sm
            rfn:font-semibold
            rfn:text-editor-text
          "
        >
          {title}
        </h3>

        {description && (
          <p
            className="
              rfn:mt-1
              rfn:mb-0
              rfn:text-xs
              rfn:text-editor-muted
            "
          >
            {description}
          </p>
        )}
      </div>

      {children}
    </aside>
  );
};