import { LayoutTemplate } from "lucide-react";

import { Button } from "../ui";
import { ImportFormButton } from "../ui/ImportFormButton";
import { useBuilder } from "../hooks/useBuilder";

export const EmptyCanvas = () => {
  const { addComponent, registry } = useBuilder();

  return (
    <div
      className="
        rfn:flex
        rfn:flex-col
        rfn:items-center
        rfn:justify-center
        rfn:min-h-87.5
        rfn:p-8
        rfn:border-2
        rfn:border-dashed
        rfn:border-editor-border
        rfn:rounded-editor
        rfn:text-center
      "
    >
      <div
        className="
          rfn:flex
          rfn:items-center
          rfn:justify-center
          rfn:size-16
          rfn:rounded-editor
          rfn:bg-editor-selection
          rfn:text-editor-primary
        "
      >
        <LayoutTemplate size={30} />
      </div>

      <h3 className="rfn:mt-4 rfn:mb-1 rfn:text-lg">
        Start building your form
      </h3>

      <p className="rfn:text-editor-muted rfn:mb-5">
        Choose a component from the sidebar
        to start designing your form.
      </p>

      {registry.has("section") && (
        <Button
          variant="primary"
          onClick={() =>
            addComponent("section", {
              parentId: null,
            })
          }
        >
          Add your first section
        </Button>
      )}

      <div className="rfn:mt-3">
        <ImportFormButton />
      </div>
    </div>
  );
};
