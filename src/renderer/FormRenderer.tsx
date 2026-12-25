"use client";

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";

import type { FormRendererProps, FormRendererRef } from "./renderer.types";

import { FormProvider } from "./providers/FormProvider";

import { useFormContext } from "./hooks/useFormContext";

import { RenderNode } from "./RenderNode";
import { StepNavigation } from "./steps/StepNavigation";
import { ReviewSummary } from "./steps/ReviewSummary";
import { resolveFormStyles } from "../core/theme";
import { useResponsiveDevice } from "../hooks/useResponsiveDevice";
import type { CSSProperties } from "react";

type RendererContentProps = Pick<FormRendererProps, "className" | "style" | "slots">;

const RendererContent = forwardRef<FormRendererRef, RendererContentProps>(
  ({ className, style, slots }, ref) => {
    const form = useFormContext();
    const activeStepId = form.getStepState().activeStepId;
    const previousStepId = useRef(activeStepId);
    useLayoutEffect(() => {
      if (activeStepId && previousStepId.current !== activeStepId) {
        const steps = form.formRootRef.current?.querySelectorAll<HTMLElement>("[data-rfn-step]");
        Array.from(steps ?? []).find((step) => step.getAttribute("data-rfn-step") === activeStepId)?.focus();
      }
      previousStepId.current = activeStepId;
    }, [activeStepId, form.formRootRef]);

    useImperativeHandle(
      ref,
      () => ({
        getValues: form.getValues,

        getValue: form.getValue,
        getStepValues: form.getStepValues,

        setValue: form.setValue,

        setValues: form.setValues,

        setError: form.setError,

        clearErrors: form.clearErrors,
        getErrors: form.getErrors,
        validate: form.validate,
        validateField: form.validateField,
        isValid: form.isValid,

        reset: form.reset,

        submit: form.submit,
        executeActions: form.executeActions,
        getActionState: form.getActionState,
        setFieldOptions: form.setFieldOptions,
        clearFieldOptions: form.clearFieldOptions,
        reloadDataSource: form.reloadDataSource,
        getSteps: form.getSteps,
        getCurrentStep: form.getCurrentStep,
        getStepState: form.getStepState,
        nextStep: form.nextStep,
        previousStep: form.previousStep,
        goToStep: form.goToStep,
      }),
      [
        form.getValues,
        form.getValue,
        form.getStepValues,
        form.setValue,
        form.setValues,
        form.setError,
        form.clearErrors,
        form.getErrors,
        form.validate,
        form.validateField,
        form.isValid,
        form.reset,
        form.submit,
        form.executeActions,
        form.getActionState,
        form.setFieldOptions,
        form.clearFieldOptions,
        form.reloadDataSource,
        form.getSteps,
        form.getCurrentStep,
        form.getStepState,
        form.nextStep,
        form.previousStep,
        form.goToStep,
      ],
    );

    return (
      <form
        ref={form.formRootRef}
        className={className}
        aria-busy={form.isSubmitting}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();

          void form.submit().catch(() => {
            // Already reported through onSubmitError.
          });
        }}
        style={{
          ...(resolveFormStyles(form.effectiveSettings) as CSSProperties),
          ...style,
        }}
      >
        {form.validationSummary && (slots?.validationSummary
          ? <slots.validationSummary message={form.validationSummary} /> :
          <div role="alert" tabIndex={-1} style={{ color: "var(--rfn-error-color, #b42318)", marginBlockEnd: 12 }}>
            {form.validationSummary}
          </div>
        )}
        {form.schema.settings.mode === "multiStep" ? <>
          {form.getCurrentStep() ? <>
            {slots?.stepProgress ? <slots.stepProgress state={form.getStepState()} /> : <StepNavigation part="progress" />}
            {form.schema.nodes.filter((node) => node.type === "step" && form.getStepState().eligibleStepIds.includes(node.id))
              .map((step) => <div key={step.id} data-rfn-step-host={step.id}
                hidden={step.id !== form.getCurrentStep()!.id}>
                <RenderNode node={step} />
            {step.id === form.getCurrentStep()!.id && form.getCurrentStep()!.kind === "review" &&
              <ReviewSummary reviewStepId={step.id} />}
              </div>)}
            {slots?.stepNavigation ? <slots.stepNavigation state={form.getStepState()} /> : <StepNavigation part="buttons" />}
          </> : <p role="status">No available steps.</p>}
        </> : form.schema.nodes.map((node) => (
          <RenderNode key={node.id} node={node} />
        ))}
      </form>
    );
  },
);

RendererContent.displayName = "RendererContent";

export const FormRenderer = forwardRef<FormRendererRef, FormRendererProps>(
  (props, ref) => {
    const { ref: hostRef, device } = useResponsiveDevice(props.schema.settings.breakpoints, props.device);
    return (
      <div ref={hostRef} data-rfn-form-host="" style={{ width: "100%", minWidth: 0 }}>
        <FormProvider {...props} device={device}
          renderUnknownComponent={props.renderUnknownComponent ?? (props.slots?.unknownComponent
            ? (node) => { const Unknown = props.slots!.unknownComponent!; return <Unknown node={node} />; }
            : undefined)}>
          <RendererContent
            ref={ref}
            className={props.className}
            style={props.style}
            slots={props.slots}
          />
        </FormProvider>
      </div>
    );
  },
);

FormRenderer.displayName = "FormRenderer";
