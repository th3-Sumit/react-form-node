"use client";

import { Fragment } from "react";

import type { AnyFormNode, NodeId } from "../../types";

import { CanvasNode } from "./CanvasNode";
import { DropZone } from "./DropZone";

interface CanvasChildrenProps {
  nodes: AnyFormNode[];
  parentId: NodeId | null;
  grid?: boolean;
}

export const CanvasChildren = ({
  nodes,
  parentId,
  grid = false,
}: CanvasChildrenProps) => {
  if (nodes.length === 0) {
    return (
      <div
        style={{
          gridColumn: grid ? "1 / -1" : undefined,
        }}
      >
        <DropZone parentId={parentId} index={0} empty />
      </div>
    );
  }

  return (
    <>
      {nodes.map((node, index) => (
        <Fragment key={node.id}>
          {grid ? (
            <div className="rfn:min-w-0">
              <DropZone parentId={parentId} index={index} />

              <CanvasNode node={node} />
            </div>
          ) : (
            <>
              <DropZone parentId={parentId} index={index} />

              <CanvasNode node={node} />
            </>
          )}
        </Fragment>
      ))}

      <div
        style={{
          gridColumn: grid ? "1 / -1" : undefined,
        }}
      >
        <DropZone parentId={parentId} index={nodes.length} />
      </div>
    </>
  );
};
