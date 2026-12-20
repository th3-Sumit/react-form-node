import type { ComponentDefinition } from "../../../core/registry";
import { SignatureField } from "./SignatureField";

export const signatureFieldDefinition: ComponentDefinition = {
  type: "signature", category: "field", group: "advanced-fields", label: "Signature", icon: "pen-line",
  component: SignatureField, defaultValue: null,
  defaultProps: { label: "Signature", helpText: "", showLabel: true, readOnly: false, penColor: "#111827", penWidth: 2, showClearButton: true },
  properties: [{ key: "label", label: "Label", type: "text" }, { key: "helpText", label: "Help text", type: "textarea" },
    { key: "penColor", label: "Pen color", type: "color" }, { key: "penWidth", label: "Pen width", type: "number", min: 1, max: 10 },
    { key: "showClearButton", label: "Show clear button", type: "boolean" }],
  styleSlots: [{ key: "label", label: "Label" }, { key: "canvas", label: "Canvas" }, { key: "clearButton", label: "Clear button" },
    { key: "helpText", label: "Help text" }, { key: "error", label: "Error" }],
  supportedEvents: ["change", "blur", "focus"], supportedValidation: ["required", "signature", "custom"],
};
