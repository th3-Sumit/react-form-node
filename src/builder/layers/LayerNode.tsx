"use client";

import { useState } from "react";

import {
  ChevronRight,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
} from "lucide-react";

import type { AnyFormNode } from "../../types";

import { useBuilder } from "../hooks/useBuilder";
import { renderComponentIcon } from "../utils/componentIcons";
import { displayNodeLabel } from "../utils/displayNodeLabel";

interface LayerNodeProps {
  node: AnyFormNode;
  depth?: number;
  inheritedLocked?: boolean;
}

export const LayerNode = ({
  node,
  depth = 0,
  inheritedLocked = false,
}: LayerNodeProps) => {
  const [expanded, setExpanded] = useState(true);

  const {
    state,
    registry,
    selectNode,
    updateComponent,
  } = useBuilder();

  const definition = registry.get(node.type);

  const isSelected =
    state.selectedNodeId === node.id;

  const isLayout = node.category === "layout";

  const isLocked =
    inheritedLocked || Boolean(node.locked);

  const children = node.children ?? [];

  const hasChildren = children.length > 0;

  const label = displayNodeLabel(node) || definition?.label || node.type;

  return (
    <div>
      <div
        className={[
          "rfn:group",
          "rfn:flex",
          "rfn:items-center",
          "rfn:gap-1",
          "rfn:min-h-9",
          "rfn:pr-1",
          "rfn:rounded-editor",
          "rfn:transition-colors",

          isSelected
            ? "rfn:bg-editor-selection rfn:text-editor-primary"
            : "rfn:text-editor-text rfn:hover:bg-editor-background",
        ].join(" ")}
        style={{
          paddingLeft: depth * 14 + 4,
        }}
      >
        {/* Expand or collapse layout */}
        {isLayout ? (
          <button
            type="button"
            aria-label={
              expanded
                ? `Collapse ${label}`
                : `Expand ${label}`
            }
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="
              rfn:flex
              rfn:items-center
              rfn:justify-center
              rfn:size-5
              rfn:shrink-0
              rfn:border-0
              rfn:bg-transparent
              rfn:text-inherit
              rfn:cursor-pointer
            "
          >
            {expanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        ) : (
          <span className="rfn:w-5 rfn:shrink-0" />
        )}

        {/* Component selection */}
        <button
          type="button"
          aria-pressed={isSelected}
          title={label}
          onClick={(event) => {
            selectNode(node.id);
            const root = event.currentTarget.closest(".rfn-root");
            window.requestAnimationFrame(() => {
              const canvas = root?.querySelector<HTMLElement>('[data-pane="canvas"] main');
              const target = Array.from(canvas?.querySelectorAll<HTMLElement>("[data-node-id]") ?? [])
                .find((element) => element.dataset.nodeId === node.id);
              if (canvas && target) {
                const canvasRect = canvas.getBoundingClientRect();
                const targetRect = target.getBoundingClientRect();
                canvas.scrollBy({ top: targetRect.top + targetRect.height / 2 - canvasRect.top - canvasRect.height / 2,
                  left: targetRect.left + targetRect.width / 2 - canvasRect.left - canvasRect.width / 2,
                  behavior: "smooth" });
              }
            });
          }}
          className={[
            "rfn:flex",
            "rfn:items-center",
            "rfn:gap-2",
            "rfn:flex-1",
            "rfn:min-w-0",
            "rfn:p-0",
            "rfn:border-0",
            "rfn:bg-transparent",
            "rfn:text-inherit",
            "rfn:text-left",
            "rfn:cursor-pointer",

            node.hidden
              ? "rfn:opacity-50"
              : "rfn:opacity-100",
          ].join(" ")}
        >
          {renderComponentIcon(node.type, { size: 15, className: "rfn:shrink-0" })}

          <span className="rfn:truncate rfn:text-xs">
            {label}
          </span>
        </button>

        {/* Visibility and lock controls */}
        <div
          className="
            rfn:flex
            rfn:items-center
            rfn:gap-1
            rfn:shrink-0
          "
        >
          <button
            type="button"
            disabled={isLocked}
            aria-label={
              node.hidden
                ? `Show ${label}`
                : `Hide ${label}`
            }
            title={
              node.hidden
                ? "Show component"
                : "Hide component"
            }
            onClick={() =>
              updateComponent(node.id, {
                hidden: !node.hidden,
              })
            }
            className="
              rfn:flex
              rfn:items-center
              rfn:justify-center
              rfn:size-6
              rfn:border-0
              rfn:bg-transparent
              rfn:text-editor-muted
              rfn:cursor-pointer
              rfn:hover:text-editor-primary
              rfn:disabled:opacity-40
              rfn:disabled:cursor-not-allowed
            "
          >
            {node.hidden ? (
              <EyeOff size={13} />
            ) : (
              <Eye size={13} />
            )}
          </button>

          <button
            type="button"
            disabled={inheritedLocked}
            aria-label={
              node.locked
                ? `Unlock ${label}`
                : `Lock ${label}`
            }
            title={
              inheritedLocked
                ? "Parent layout is locked"
                : node.locked
                  ? "Unlock component"
                  : "Lock component"
            }
            onClick={() =>
              updateComponent(node.id, {
                locked: !node.locked,
              })
            }
            className="
              rfn:flex
              rfn:items-center
              rfn:justify-center
              rfn:size-6
              rfn:border-0
              rfn:bg-transparent
              rfn:text-editor-muted
              rfn:cursor-pointer
              rfn:hover:text-editor-primary
              rfn:disabled:opacity-40
            "
          >
            {isLocked ? (
              <Lock size={13} />
            ) : (
              <LockOpen size={13} />
            )}
          </button>
        </div>
      </div>

      {/* Recursively render nested components */}
      {expanded && hasChildren && (
        <div>
          {children.map((child) => (
            <LayerNode
              key={child.id}
              node={child}
              depth={depth + 1}
              inheritedLocked={isLocked}
            />
          ))}
        </div>
      )}
    </div>
  );
};
