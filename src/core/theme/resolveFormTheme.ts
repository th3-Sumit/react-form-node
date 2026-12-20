import type { FormTheme } from "../../types";

import { DEFAULT_FORM_THEME } from "./defaultFormTheme";

export const resolveFormTheme = (
  theme?: FormTheme
): Required<FormTheme> => {
  return {
    primaryColor:
      theme?.primaryColor ??
      DEFAULT_FORM_THEME.primaryColor,

    backgroundColor:
      theme?.backgroundColor ??
      DEFAULT_FORM_THEME.backgroundColor,

    textColor:
      theme?.textColor ??
      DEFAULT_FORM_THEME.textColor,

    errorColor:
      theme?.errorColor ??
      DEFAULT_FORM_THEME.errorColor,

    borderColor:
      theme?.borderColor ??
      DEFAULT_FORM_THEME.borderColor,

    borderRadius:
      theme?.borderRadius ??
      DEFAULT_FORM_THEME.borderRadius,

    fontFamily:
      theme?.fontFamily ??
      DEFAULT_FORM_THEME.fontFamily,

    fontSize:
      theme?.fontSize ??
      DEFAULT_FORM_THEME.fontSize,
  };
};