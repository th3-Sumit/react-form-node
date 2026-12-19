"use client";

import { forwardRef, useImperativeHandle } from "react";

import type { FormRendererProps, FormRendererRef } from "./renderer.types";

import { FormProvider } from "./providers/FormProvider";

import { useFormContext } from "./hooks/useFormContext";

import { RenderNode } from "./RenderNode";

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

        reset: form.reset,

        submit: form.submit,
      }),
      [
        form.getValues,
        form.getValue,
        form.setValue,
        form.setValues,
        form.setError,
        form.clearErrors,
        form.reset,
        form.submit,
      ],
    );

    return (
      <form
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
          display: "flex",
          flexDirection: "column",
          gap: 16,
          width: "100%",
          boxSizing: "border-box",
          ...style,
        }}
      >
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
    return (
      <FormProvider {...props}>
        <RendererContent
          ref={ref}
          className={props.className}
          style={props.style}
        />
      </FormProvider>
    );
  },
);

FormRenderer.displayName = "FormRenderer";
