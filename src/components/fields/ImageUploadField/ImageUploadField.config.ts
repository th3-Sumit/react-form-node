import type { ComponentDefinition } from "../../../core/registry";
import { ImageUploadField } from "./ImageUploadField";

export const imageUploadFieldDefinition: ComponentDefinition = {
  type: "imageUpload", label: "Image Upload", category: "field", group: "advanced-fields", icon: "image",
  component: ImageUploadField, defaultValue: null,
  defaultProps: { label: "Image Upload", helpText: "", showLabel: true, readOnly: false, multiple: false,
    accept: "image/png,image/jpeg,image/webp,image/gif", maxFiles: 1, maxFileSize: 10485760 },
  properties: [
    { key: "label", label: "Label", type: "text" }, { key: "helpText", label: "Help text", type: "textarea" },
    { key: "multiple", label: "Allow multiple", type: "boolean" }, { key: "accept", label: "Accepted file types", type: "fileTypes" },
    { key: "maxFiles", label: "Maximum files", type: "number", min: 1 },
    { key: "maxFileSize", label: "Maximum file size (bytes)", type: "number", min: 1 },
  ],
  styleSlots: [{ key: "label", label: "Label" }, { key: "dropzone", label: "Dropzone" },
    { key: "uploadButton", label: "Upload button" }, { key: "fileItem", label: "File item" },
    { key: "removeButton", label: "Remove button" }, { key: "preview", label: "Preview" }, 
    { key: "helpText", label: "Help text" }, { key: "error", label: "Error" }],
  supportedEvents: ["change", "blur", "focus", "uploadSuccess", "uploadError", "fileRemove"], supportedValidation: ["required", "minFiles", "maxFiles", "maxFileSize", "fileTypes", "custom"],
};
