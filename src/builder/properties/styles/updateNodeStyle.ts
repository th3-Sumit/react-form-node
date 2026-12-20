import type { NodeStyles, NodeStyle, StyleValue } from "../../../types";

export const updateNodeStyle = (
  styles: NodeStyles = {},
  target: string,
  property: string,
  value: StyleValue | undefined,
): NodeStyles => {
  const currentStyle: NodeStyle = {
    ...(target === "root" ? styles.root : styles.slots?.[target]),
  };

  if (value === undefined || value === "") {
    delete currentStyle[property];
  } else {
    currentStyle[property] = value;
  }

  if (target === "root") {
    return {
      ...styles,
      root: currentStyle,
    };
  }

  return {
    ...styles,
    slots: {
      ...styles.slots,
      [target]: currentStyle,
    },
  };
};
