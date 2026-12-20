import type {
  AnyFormNode,
  FormTheme,
  NodeStyles,
} from "../../types";

import type {
  ComponentDefinition,
} from "../registry/registry.types";

import { resolveFormTheme } from "./resolveFormTheme";

export const mergeNodeStyles = (
  ...sources: (NodeStyles | undefined)[]
): NodeStyles => {
  const result: NodeStyles = {
    root: {},
    slots: {},
    states: {},
  };

  for (const source of sources) {
    if (!source) {
      continue;
    }

    result.root = {
      ...result.root,
      ...source.root,
    };

    for (const [key, styles] of Object.entries(
      source.slots ?? {}
    )) {
      result.slots![key] = {
        ...result.slots![key],
        ...styles,
      };
    }

    result.states = {
      hover: {
        ...result.states?.hover,
        ...source.states?.hover,
      },

      focus: {
        ...result.states?.focus,
        ...source.states?.focus,
      },

      disabled: {
        ...result.states?.disabled,
        ...source.states?.disabled,
      },

      error: {
        ...result.states?.error,
        ...source.states?.error,
      },
    };
  }

  return result;
};

export const getThemeNodeStyles = (
  node: AnyFormNode,
  formTheme?: FormTheme
): NodeStyles => {
  const theme = resolveFormTheme(formTheme);

  switch (node.type) {
    case "text":
    case "email":
      return {
        slots: {
          label: {
            color: theme.textColor,
            fontFamily: theme.fontFamily,
            fontSize: theme.fontSize,
          },

          input: {
            color: theme.textColor,
            backgroundColor: theme.backgroundColor,
            borderColor: theme.borderColor,
            borderRadius: theme.borderRadius,
            fontFamily: theme.fontFamily,
            fontSize: theme.fontSize,
          },

          error: {
            color: theme.errorColor,
          },
        },
      };

    case "button":
      return {
        root: {
          backgroundColor: theme.primaryColor,
          borderRadius: theme.borderRadius,
          fontFamily: theme.fontFamily,
          fontSize: theme.fontSize,
        },
      };

    case "heading":
      return {
        root: {
          color: theme.textColor,
          fontFamily: theme.fontFamily,
        },
      };

    case "section":
      return {
        root: {
          backgroundColor: theme.backgroundColor,
          borderColor: theme.borderColor,
          borderRadius: theme.borderRadius,
          color: theme.textColor,
        },

        slots: {
          title: {
            color: theme.textColor,
            fontFamily: theme.fontFamily,
          },

          description: {
            color: theme.textColor,
            fontFamily: theme.fontFamily,
          },
        },
      };

    default:
      if (node.category === "field") {
        return {
          slots: {
            label: { color: theme.textColor, fontFamily: theme.fontFamily, fontSize: theme.fontSize },
            input: { color: theme.textColor, backgroundColor: theme.backgroundColor,
              borderColor: theme.borderColor, borderRadius: theme.borderRadius,
              fontFamily: theme.fontFamily, fontSize: theme.fontSize },
            error: { color: theme.errorColor },
            optionControl: { accentColor: theme.primaryColor },
            control: { accentColor: theme.primaryColor },
            activeIcon: { color: theme.primaryColor },
            track: { backgroundColor: theme.primaryColor },
          },
        };
      }
      if (node.category === "content") {
        return { root: { color: theme.textColor, fontFamily: theme.fontFamily } };
      }
      return {};
  }
};

export const resolveNodeStyles = (
  node: AnyFormNode,
  definition?: ComponentDefinition,
  formTheme?: FormTheme
): NodeStyles => {
  return mergeNodeStyles(
    definition?.defaultStyles,
    getThemeNodeStyles(node, formTheme),
    node.styles
  );
};
