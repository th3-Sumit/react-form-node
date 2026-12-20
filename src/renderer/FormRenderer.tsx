"use client";

import { forwardRef, useImperativeHandle } from "react";

import type { FormRendererProps, FormRendererRef } from "./renderer.types";

import { FormProvider } from "./providers/FormProvider";

import { useFormContext } from "./hooks/useFormContext";

import { RenderNode } from "./RenderNode";
import { resolveFormStyles } from "../core/theme";
import { useResponsiveDevice } from "../hooks/useResponsiveDevice";
import type { CSSProperties } from "react";

type RendererContentProps = Pick<FormRendererProps, "className" | "style">;

const RendererContent = forwardRef<FormRendererRef, RendererContentProps>(
  ({ className, style }, ref) => {
    const form = useFormContext();

    useImperativeHandle(
      ref,
      () => ({
        getValues: form.getValues,

        getValue: form.getValue,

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
      }),
      [
        form.getValues,
        form.getValue,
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
        {form.validationSummary && (
          <div role="alert" tabIndex={-1} style={{ color: "var(--rfn-error-color, #b42318)", marginBlockEnd: 12 }}>
            {form.validationSummary}
          </div>
        )}
        {form.schema.nodes.map((node) => (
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
        <FormProvider {...props} device={device}>
          <RendererContent
            ref={ref}
            className={props.className}
            style={props.style}
          />
        </FormProvider>
      </div>
    );
  },
);

FormRenderer.displayName = "FormRenderer";
