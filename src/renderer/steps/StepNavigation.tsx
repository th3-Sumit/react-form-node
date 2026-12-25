"use client";

import { useFormContext } from "../hooks/useFormContext";

export const StepNavigation = ({ part }: { part: "progress" | "buttons" }) => {
  const form = useFormContext();
  const state = form.getStepState();
  const settings = form.schema.settings.multiStep;
  const steps = form.getSteps().filter((step) => state.eligibleStepIds.includes(step.id));
  const index = steps.findIndex((step) => step.id === state.activeStepId);
  const current = steps[index];
  if (!current) return null;
  const variant = settings?.progressVariant ?? "stepper";
  const buttonPosition = settings?.navigation?.buttonPosition;
  const progressColor = settings?.theme?.progressColor ?? settings?.theme?.primaryColor ?? "var(--rfn-primary-color, #0d9488)";
  const trackColor = settings?.theme?.progressTrackColor ?? "#e2e8f0";
  const primaryColor = settings?.theme?.primaryColor ?? "var(--rfn-primary-color, #0d9488)";
  const primaryText = settings?.theme?.primaryText ?? "#fff";
  const buttonBackground = settings?.theme?.buttonBackgroundColor ?? "#fff";
  const buttonText = settings?.theme?.buttonTextColor ?? "inherit";
  const buttonStyle = { padding: "9px 16px", borderRadius: 6, border: `1px solid ${trackColor}`,
    background: buttonBackground, color: buttonText, cursor: "pointer" };
  return <div style={{ display: "grid", gap: 20, marginBlock: 20 }}>
    {part === "progress" && settings?.showProgress !== false && <div aria-label={`Step ${index + 1} of ${steps.length}`}>
      {variant === "bar" && <div style={{ height: 8, background: trackColor, borderRadius: 99 }}>
        <div style={{ width: `${(index + 1) / steps.length * 100}%`, height: "100%", background: progressColor, borderRadius: 99 }} />
      </div>}
      {variant === "fraction" && <span style={{ color: progressColor }}>{index + 1} / {steps.length}{settings?.showStepTitles !== false ? ` · ${current.title}` : ""}</span>}
      {variant === "dots" && <div style={{ display: "flex", gap: 8 }}>
        {steps.map((step, position) => <button key={step.id} type="button" aria-label={`Go to ${step.title}`}
          aria-current={position === index ? "step" : undefined} onClick={() => void form.goToStep(step.id)}
          style={{ width: 12, height: 12, borderRadius: 99, border: 0, cursor: "pointer",
            background: position <= index ? progressColor : trackColor }} />)}
      </div>}
      {variant === "stepper" && <ol style={{ display: "flex", flexWrap: "wrap", gap: 12, listStyle: "none", padding: 0, margin: 0 }}>
        {steps.map((step, position) => <li key={step.id}><button type="button" onClick={() => void form.goToStep(step.id)}
          aria-current={position === index ? "step" : undefined}
          style={{ ...buttonStyle, background: position === index ? progressColor : buttonBackground,
            color: position === index ? primaryText : buttonText }}>
          {settings?.showStepNumbers !== false && `${position + 1}. `}{settings?.showStepTitles !== false && step.title}
        </button></li>)}
      </ol>}
    </div>}
    {part === "buttons" && <div style={{ display: "flex", justifyContent: buttonPosition === "left" ? "flex-start" : buttonPosition === "center" ? "center" : buttonPosition === "right" ? "flex-end" : "space-between", gap: 12, flexWrap: "wrap" }}>
      {index > 0 && settings?.navigation?.showPrevious !== false && <button type="button"
        disabled={state.isNavigating || form.isSubmitting} style={buttonStyle} onClick={() => void form.previousStep()}>
        {String(form.schema.nodes.find((node) => node.id === current.id)?.props.previousLabel ?? settings?.navigation?.previousLabel ?? "Previous")}
      </button>}
      {index < steps.length - 1 && settings?.navigation?.showNext !== false && <button type="button"
        disabled={state.isNavigating || form.isSubmitting} style={{ ...buttonStyle, marginInlineStart: buttonPosition ? undefined : "auto", background: primaryColor, color: primaryText }}
        onClick={() => void form.nextStep()}>{String(form.schema.nodes.find((node) => node.id === current.id)?.props.nextLabel ?? settings?.navigation?.nextLabel ?? "Next")}</button>}
      {index === steps.length - 1 && settings?.navigation?.showSubmit !== false && <button type="submit"
        disabled={state.isNavigating || form.isSubmitting} style={{ ...buttonStyle, marginInlineStart: buttonPosition ? undefined : "auto", background: primaryColor, color: primaryText }}>
        {String(form.schema.nodes.find((node) => node.id === current.id)?.props.submitLabel ?? settings?.navigation?.submitLabel ?? "Submit")}
      </button>}
    </div>}
    {part === "buttons" && state.navigationError && <p role="alert" style={{ color: "var(--rfn-error-color, #b42318)", margin: 0 }}>{state.navigationError}</p>}
  </div>;
};
