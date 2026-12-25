"use client";

import { useBuilder } from "../hooks/useBuilder";
import { getStepFields } from "../../core/steps";

export const StepManager = () => {
  const {
    state,
    addComponent,
    selectNode,
    moveComponent,
    removeComponent,
    duplicateComponent,
  } = useBuilder();
  if (state.schema.settings.mode !== "multiStep") return null;
  const steps = state.schema.nodes.filter((node) => node.type === "step");
  return (
    <nav
      aria-label="Form steps"
      onClick={(event) => event.stopPropagation()}
      className="rfn:flex rfn:flex-wrap rfn:items-center rfn:gap-2 rfn:mb-4"
    >
      {steps.map((step, index) => (
        <div
          key={step.id}
          className="rfn:flex rfn:items-center rfn:gap-1 rfn:border rfn:border-solid rfn:border-editor-border rfn:rounded-editor rfn:bg-editor-surface rfn:p-1"
        >
          <button
            type="button"
            aria-current={state.activeStepId === step.id ? "step" : undefined}
            onClick={() => selectNode(step.id)}
            className="rfn:px-2 rfn:py-1 rfn:text-xs rfn:bg-transparent rfn:border-0 rfn:cursor-pointer"
          >
            {index + 1}. {String(step.props.title ?? step.name ?? "Step")}
          </button>
          {step.category === "layout" && (
            <span className="rfn:text-xs rfn:text-editor-muted">
              {getStepFields(step).length} fields
            </span>
          )}
          <button
            type="button"
            aria-label={`Move ${String(step.props.title ?? step.name)} left`}
            disabled={index === 0}
            className="rfn:bg-transparent rfn:border-0 rfn:cursor-pointer"
            onClick={() =>
              moveComponent(step.id, { parentId: null, index: index - 1 })
            }
          >
            ←
          </button>
          <button
            type="button"
            aria-label={`Move ${String(step.props.title ?? step.name)} right`}
            disabled={index === steps.length - 1}
            className="rfn:bg-transparent rfn:border-0 rfn:cursor-pointer"
            onClick={() =>
              moveComponent(step.id, { parentId: null, index: index + 1 })
            }
          >
            →
          </button>
          <button
            type="button"
            aria-label={`Remove ${String(step.props.title ?? step.name)}`}
            disabled={steps.length === 1}
            onClick={() => removeComponent(step.id)}
            className="rfn:bg-transparent rfn:border-0 rfn:cursor-pointer"
          >
            ×
          </button>
          <button
            type="button"
            aria-label={`Duplicate ${String(step.props.title ?? step.name)}`}
            onClick={() => duplicateComponent(step.id)}
            className="rfn:bg-transparent rfn:border-0 rfn:cursor-pointer"
          >
            ⧉
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          addComponent("step", { parentId: null, index: steps.length })
        }
        className="rfn:px-3 rfn:py-2 rfn:rounded-editor rfn:border rfn:border-solid rfn:border-editor-border rfn:bg-editor-surface rfn:cursor-pointer"
      >
        Add step
      </button>
    </nav>
  );
};
