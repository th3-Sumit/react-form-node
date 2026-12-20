import { createBasicFieldDefinition } from "../../shared/createBasicFieldDefinition";
import { OTPField } from "./OTPField";

export const otpFieldDefinition = {
  ...createBasicFieldDefinition({
    type: "otp", label: "OTP Field", group: "advanced-fields", icon: "key-round", defaultValue: "",
    properties: [{ key: "length", label: "Code length", type: "number", min: 1, max: 12, group: "Behavior" }, { key: "numericOnly", label: "Numbers only", type: "boolean", group: "Behavior" }],
    validation: ["required", "minLength", "maxLength", "custom"], defaultProps: { length: 6, numericOnly: true, autoComplete: "one-time-code" },
  }),
  component: OTPField,
  supportedValidation: ["required","length","pattern","custom"],
};
