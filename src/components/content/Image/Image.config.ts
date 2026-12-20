import type { ComponentDefinition } from "../../../core/registry";
import { Image } from "./Image";

export const imageDefinition: ComponentDefinition = {
  type: "image", label: "Image", category: "content", group: "content", icon: "image",
  component: Image, defaultProps: { src: "", alt: "", title: "", showCaption: false, caption: "", loading: "lazy" }, properties: [{ key: "src", label: "Image URL", type: "image" }, { key: "alt", label: "Alternative text", type: "text" }, { key: "title", label: "Title", type: "text" }, { key: "showCaption", label: "Show caption", type: "boolean", responsive: true }, { key: "caption", label: "Caption", type: "text" }], styleSlots: [{ key: "image", label: "Image" }, { key: "caption", label: "Caption" }],
};
