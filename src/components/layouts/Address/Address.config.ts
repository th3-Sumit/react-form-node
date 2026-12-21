import type { ComponentDefinition } from "../../../core/registry";
import { createNodeFromRegistry } from "../../../core/registry/createNodeFromRegistry";
import { generateId } from "../../../generateId";
import { Address } from "./Address";
import type { AddressPart } from "./addressMaps";

const parts: Array<{ part: AddressPart; label: string; required: boolean }> = [
  { part: "line1", label: "Address line 1", required: true },
  { part: "line2", label: "Address line 2", required: false },
  { part: "city", label: "City", required: true },
  { part: "state", label: "State / Province", required: false },
  { part: "country", label: "Country", required: true },
  { part: "postalCode", label: "Postal / PIN code", required: true },
];

export const addressDefinition: ComponentDefinition = {
  type: "address", label: "Address", category: "layout", group: "advanced-fields", icon: "map-pin",
  component: Address,
  defaultProps: { title: "Address", description: "", showTitle: true, enableAutocomplete: true,
    countryRestrictions: "" },
  properties: [
    { key: "title", label: "Title", type: "text", group: "General" },
    { key: "description", label: "Description", type: "textarea", group: "General" },
    { key: "showTitle", label: "Show title", type: "boolean", group: "Appearance" },
    { key: "enableAutocomplete", label: "Google address suggestions", type: "boolean", group: "Behavior" },
    { key: "countryRestrictions", label: "Limit suggestions to country codes (comma separated)", type: "text", group: "Behavior" },
  ],
  styleSlots: [{ key: "title", label: "Title" }, { key: "description", label: "Description" },
    { key: "content", label: "Fields" }],
  nesting: { allowedCategories: ["field", "content", "layout"] },
  createChildren: (parentId, registry) => parts.map(({ part, label, required }) => {
    const field = createNodeFromRegistry(registry, "text", {
      fieldName: `address_${parentId.replace(/[^a-zA-Z0-9_]/g, "_")}_${part}`,
      name: label,
      props: { label, addressPart: part, placeholder: label },
    });
    if (field.category === "field" && required) field.validation = [...(field.validation ?? []),
      { id: generateId("rule"), type: "required", message: `${label} is required.` }];
    return field;
  }),
};
