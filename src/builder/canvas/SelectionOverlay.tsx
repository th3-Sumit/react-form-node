"use client";

import {
  Copy,
  Trash2,
  ArrowUp,
  Lock,
} from "lucide-react";

import type { AnyFormNode } from "../../types";

import { getParentNode } from "../../core/engine";

import { useBuilder } from "../hooks/useBuilder";
import { displayNodeLabel } from "../utils/displayNodeLabel";

interface SelectionOverlayProps {
  node: AnyFormNode;
}

export const SelectionOverlay = ({
  node,
}: SelectionOverlayProps) => {
  const {
    state,
    selectNode,
    duplicateComponent,
    removeComponent,
  } = useBuilder();

  const parent = getParentNode(
    state.schema,
    node.id
  );

  return (
    <div
      onClick={(event) => event.stopPropagation()}
      className="
        rfn:flex
        rfn:items-center
        rfn:justify-between
        rfn:gap-2
        rfn:px-2
        rfn:py-1
        rfn:bg-editor-primary
        rfn:text-editor-primary-foreground
        rfn:rounded-t-editor
      "
    >
      <span
        className="
          rfn:flex
          rfn:items-center
          rfn:gap-1
          rfn:text-xs
          rfn:font-medium
        "
      >
        {node.locked && <Lock size={12} />}

        {displayNodeLabel(node)}
      </span>

      <div className="rfn:flex rfn:items-center rfn:gap-1">
        {parent && (
          <button
            type="button"
            title="Select parent"
            aria-label="Select parent"
            onClick={() => selectNode(parent.id)}
            className="
              rfn:flex
              rfn:p-1
              rfn:border-0
              rfn:bg-transparent
              rfn:text-inherit
              rfn:cursor-pointer
            "
          >
            <ArrowUp size={15} />
          </button>
        )}

        <button
          type="button"
          title="Duplicate component"
          aria-label="Duplicate component"
          disabled={node.locked}
          onClick={() =>
            duplicateComponent(node.id)
          }
          className="
            rfn:flex
            rfn:p-1
            rfn:border-0
            rfn:bg-transparent
            rfn:text-inherit
            rfn:cursor-pointer
            rfn:disabled:opacity-40
          "
        >
          <Copy size={15} />
        </button>

        <button
          type="button"
          title="Delete component"
          aria-label="Delete component"
          disabled={node.locked}
          onClick={() =>
            removeComponent(node.id)
          }
          className="
            rfn:flex
            rfn:p-1
            rfn:border-0
            rfn:bg-transparent
            rfn:text-inherit
            rfn:cursor-pointer
            rfn:disabled:opacity-40
          "
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};
