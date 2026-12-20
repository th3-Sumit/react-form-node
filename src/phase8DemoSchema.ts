import { createNode, createSchema } from "./core/schema";

const schema = createSchema({ name: "Validation and conditions demo" });
schema.settings.validationMode = "onBlur";
schema.nodes = [
  createNode({ id: "account-type", type: "select", category: "field", fieldName: "accountType",
    props: { label: "Account type", options: [
      { label: "Personal", value: "personal" }, { label: "Business", value: "business" },
    ] }, validation: [{ id: "account-required", type: "required" }, { id: "account-option", type: "allowedOption" }] }),
  createNode({ id: "business-name", type: "text", category: "field", fieldName: "businessName",
    props: { label: "Business name", placeholder: "Company name" },
    conditions: [{ id: "business-only", effect: "show", when: { logic: "and", conditions: [
      { field: "accountType", operator: "equals", value: "business" },
    ] } }, { id: "business-required", effect: "require", when: { logic: "and", conditions: [
      { field: "accountType", operator: "equals", value: "business" },
    ] } }], validation: [{ id: "business-min", type: "minLength", value: 2 }] }),
  createNode({ id: "email", type: "email", category: "field", fieldName: "email",
    props: { label: "Email" }, validation: [{ id: "email-required", type: "required" }, { id: "email-format", type: "email" }] }),
  createNode({ id: "confirm-email", type: "email", category: "field", fieldName: "confirmEmail",
    props: { label: "Confirm email" }, validation: [{ id: "confirm-required", type: "required" },
      { id: "confirm-match", type: "matchesField", value: "email", message: "Email addresses must match." }] }),
  createNode({ id: "phone", type: "phone", category: "field", fieldName: "phone",
    props: { label: "Phone" }, validation: [{ id: "phone-custom", type: "custom", value: "tenDigitPhone" }] }),
  createNode({ id: "submit", type: "button", category: "action", props: { label: "Submit", buttonType: "submit" } }),
];

export const demoValidators = {
  tenDigitPhone: ({ value }: { value: unknown }) => typeof value !== "string" || /^[0-9]{10}$/.test(value)
    ? undefined : "Enter a 10 digit phone number.",
};

export default schema;
