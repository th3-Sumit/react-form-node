import type {
  AnyFormNode, DeviceType, FormSchema, NodeStyle, NodeStyles,
  ResponsiveFormOverride, ResponsiveOverride,
} from "../../types";
import { resolveBreakpoints } from "./resolve";

const clean = <T extends object>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as T;
const nonempty = (value: object) => Object.keys(value).length > 0;

const mergeStyles = (old: NodeStyles | undefined, patch: NodeStyles | undefined): NodeStyles | undefined => {
  if (!patch) return old;
  const root = clean({ ...old?.root, ...patch.root });
  const slots: Record<string, NodeStyle> = {};
  for (const key of Object.keys({ ...old?.slots, ...patch.slots })) {
    const value = clean({ ...old?.slots?.[key], ...patch.slots?.[key] });
    if (nonempty(value)) slots[key] = value;
  }
  const states: NonNullable<NodeStyles["states"]> = {};
  for (const key of ["hover", "focus", "disabled", "error"] as const) {
    const value = clean({ ...old?.states?.[key], ...patch.states?.[key] });
    if (nonempty(value)) states[key] = value;
  }
  return {
    ...(nonempty(root) ? { root } : {}),
    ...(nonempty(slots) ? { slots } : {}),
    ...(nonempty(states) ? { states } : {}),
  };
};

export const updateResponsiveOverride = (
  node: AnyFormNode, device: DeviceType, patch: ResponsiveOverride,
): AnyFormNode => {
  const previous = node.responsive?.[device];
  const next: ResponsiveOverride = {
    ...previous,
    ...patch,
    props: patch.props ? clean({ ...previous?.props, ...patch.props }) : previous?.props,
    styles: mergeStyles(previous?.styles, patch.styles),
  };
  if (!next.props || !nonempty(next.props)) delete next.props;
  if (!next.styles || !nonempty(next.styles)) delete next.styles;
  if (!nonempty(next)) return node;
  const responsive = { ...node.responsive, [device]: next };
  return { ...node, responsive };
};

export type ResponsiveNodeTarget =
  | { kind: "device" | "visibility" }
  | { kind: "prop" | "rootStyle"; key: string }
  | { kind: "slotStyle" | "stateStyle"; slot: string; key: string };

export const removeResponsiveOverride = (
  node: AnyFormNode, device: DeviceType, target: ResponsiveNodeTarget,
): AnyFormNode => {
  if (!node.responsive?.[device]) return node;
  const responsive = structuredClone(node.responsive);
  if (target.kind === "device") {
    delete responsive[device];
  } else {
    const override = responsive[device]!;
    if (target.kind === "visibility") delete override.hidden;
    if (target.kind === "prop") delete override.props?.[target.key];
    if (target.kind === "rootStyle") delete override.styles?.root?.[target.key];
    if (target.kind === "slotStyle") delete override.styles?.slots?.[target.slot]?.[target.key];
    if (target.kind === "stateStyle" && (target.slot === "hover" || target.slot === "focus" || target.slot === "disabled" || target.slot === "error")) {
      delete override.styles?.states?.[target.slot]?.[target.key];
    }
    if (override.props && !nonempty(override.props)) delete override.props;
    if (override.styles) {
      if (override.styles.root && !nonempty(override.styles.root)) delete override.styles.root;
      for (const key of Object.keys(override.styles.slots ?? {})) {
        if (!nonempty(override.styles.slots![key])) delete override.styles.slots![key];
      }
      if (override.styles.slots && !nonempty(override.styles.slots)) delete override.styles.slots;
      for (const key of ["hover", "focus", "disabled", "error"] as const) {
        if (override.styles.states?.[key] && !nonempty(override.styles.states[key]!)) delete override.styles.states[key];
      }
      if (override.styles.states && !nonempty(override.styles.states)) delete override.styles.states;
      if (!nonempty(override.styles)) delete override.styles;
    }
    if (!nonempty(override)) delete responsive[device];
  }
  return { ...node, responsive: nonempty(responsive) ? responsive : undefined };
};

export const updateResponsiveFormOverride = (
  schema: FormSchema, device: DeviceType, patch: ResponsiveFormOverride,
): FormSchema => {
  const previous = schema.settings.responsive?.[device];
  const theme = patch.theme ? clean({ ...previous?.theme, ...patch.theme }) : previous?.theme;
  const styles = patch.styles ? clean({ ...previous?.styles, ...patch.styles }) : previous?.styles;
  const next: ResponsiveFormOverride = {
    ...(theme && nonempty(theme) ? { theme } : {}),
    ...(styles && nonempty(styles) ? { styles } : {}),
  };
  if (!nonempty(next)) return schema;
  return {
    ...schema,
    settings: {
      ...schema.settings,
      responsive: {
        ...schema.settings.responsive,
        [device]: next,
      },
    },
  };
};

export type ResponsiveFormTarget = { kind: "device" } | { kind: "style" | "theme"; key: string };
export const removeResponsiveFormOverride = (
  schema: FormSchema, device: DeviceType, target: ResponsiveFormTarget,
): FormSchema => {
  if (!schema.settings.responsive?.[device]) return schema;
  const responsive = structuredClone(schema.settings.responsive);
  if (target.kind === "device") delete responsive[device];
  else {
    const override = responsive[device]!;
    if (target.kind === "style") delete override.styles?.[target.key];
    else delete (override.theme as Record<string, string | number | undefined> | undefined)?.[target.key];
    if (override.styles && !nonempty(override.styles)) delete override.styles;
    if (override.theme && !nonempty(override.theme)) delete override.theme;
    if (!nonempty(override)) delete responsive[device];
  }
  return { ...schema, settings: { ...schema.settings, responsive: nonempty(responsive) ? responsive : undefined } };
};

export const updateBreakpoints = (schema: FormSchema, patch: Partial<{ tablet: number; desktop: number }>): FormSchema => ({
  ...schema,
  settings: { ...schema.settings, breakpoints: resolveBreakpoints({ ...schema.settings.breakpoints, ...patch }) },
});

export const updateResponsiveNodeStyle = (
  node: AnyFormNode, device: DeviceType, target: string, key: string, value: string | number,
): AnyFormNode => updateResponsiveOverride(node, device, { styles: target === "root"
  ? { root: { [key]: value } }
  : { slots: { [target]: { [key]: value } } } });

export const updateResponsiveFormStyle = (
  schema: FormSchema, device: DeviceType, key: string, value: string | number,
): FormSchema => updateResponsiveFormOverride(schema, device, { styles: { [key]: value } as NodeStyle });
