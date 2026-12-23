"use client";

import { Pencil } from "lucide-react";
import type { ComponentRegistry } from "../../core/registry";
import type { JsonValue } from "../../types";
import { useFormContext } from "../hooks/useFormContext";
import { formatReviewValue, getReviewEntries } from "./review";
import type { ReviewEntry } from "./review";

const reviewValue = (entry: ReviewEntry, registry: ComponentRegistry): string => {
  const formatter = registry.get(entry.node.type)?.formatValue;
  if (!formatter) return entry.value;
  try {
    const formatted = formatter({ node: entry.node, value: entry.rawValue as JsonValue | undefined });
    return typeof formatted === "string" ? formatted : formatReviewValue(entry.node, entry.rawValue);
  } catch { return entry.value; }
};

export const ReviewSummary = ({ reviewStepId }: { reviewStepId: string }) => {
  const form = useFormContext();
  const state = form.getStepState();
  const steps = form.schema.nodes.filter((node) => node.type === "step" && node.id !== reviewStepId &&
    state.eligibleStepIds.includes(node.id));

  return <section className="rfn-review" aria-label="Review your answers">
    <h3>Review your answers</h3>
    <p className="rfn-review-intro">Check your details before submitting. Use Edit to change an earlier step.</p>
    {steps.map((step) => {
      const title = String(step.props.title ?? step.name ?? "Step");
      const entries = step.category === "layout" ? getReviewEntries(step, form.values, form.runtime, form.device,
        form.conditionOperators) : [];
      return <section key={step.id} className="rfn-review-card" aria-label={`${title} answers`}>
        <div className="rfn-review-card-header">
          <h4>{title}</h4>
          <button type="button" className="rfn-review-edit" aria-label={`Edit ${title}`}
            disabled={state.isNavigating || form.isSubmitting}
            onClick={() => { void form.goToStep(step.id); }}>
            <Pencil size={15} aria-hidden="true" /><span>Edit</span>
          </button>
        </div>
        {entries.length ? <dl className="rfn-review-entries">{entries.map((entry) =>
          <div key={entry.key} className="rfn-review-entry"><dt>{entry.label}</dt>
            <dd>{reviewValue(entry, form.registry)}</dd></div>)}</dl>
          : <p className="rfn-review-empty">No answers to review in this step.</p>}
      </section>;
    })}
  </section>;
};
