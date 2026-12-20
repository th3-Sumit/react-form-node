import type {
  AnyFormNode, Breakpoints, DeviceType, FormSettings, FormTheme,
  JsonObject, NodeStyles, ResponsiveConfig, ResponsiveOverride,
} from "../../types";
import type { ComponentDefinition } from "../registry";
import { DEFAULT_BREAKPOINTS } from "../../types/schema.constants";
import { mergeNodeStyles, resolveFormStyles, resolveNodeStyles } from "../theme";

export const resolveBreakpoints = (value?: Partial<Breakpoints>): Breakpoints => {
  const result = { ...DEFAULT_BREAKPOINTS, ...value };
  if (!Number.isFinite(result.tablet) || !Number.isFinite(result.desktop) ||
      result.tablet <= 0 || result.desktop <= result.tablet) {
    throw new RangeError("Breakpoints must be positive, finite, and tablet must be below desktop");
  }
  return result;
};

export const getDeviceFromWidth = (width: number, breakpoints?: Breakpoints): DeviceType => {
  const limits = resolveBreakpoints(breakpoints);
  if (!Number.isFinite(width) || width < 0) throw new RangeError("Width must be finite and nonnegative");
  return width < limits.tablet ? "mobile" : width < limits.desktop ? "tablet" : "desktop";
};

export const getResponsiveDevices = (device: DeviceType): DeviceType[] => {
  if (device === "mobile") return ["mobile"];
  if (device === "tablet") return ["mobile", "tablet"];
  return ["mobile", "tablet", "desktop"];
};

const omitUndefined = <T extends object>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as T;

export const resolveResponsiveStyles = (
  base: NodeStyles | undefined,
  responsive: ResponsiveConfig | undefined,
  device: DeviceType,
): NodeStyles => mergeNodeStyles(
  base,
  ...getResponsiveDevices(device).map((current) => responsive?.[current]?.styles),
);

export const resolveResponsiveProps = (
  defaults: JsonObject | undefined,
  base: JsonObject,
  responsive: ResponsiveConfig | undefined,
  device: DeviceType,
): JsonObject => ({
  ...defaults,
  ...base,
  ...Object.assign({}, ...getResponsiveDevices(device).map((current) => responsive?.[current]?.props ?? {})),
});

export const resolveResponsiveVisibility = (
  hidden: boolean | undefined,
  responsive: ResponsiveConfig | undefined,
  device: DeviceType,
): boolean => getResponsiveDevices(device).reduce(
  (current, key) => responsive?.[key]?.hidden ?? current,
  Boolean(hidden),
);

export interface ResolvedResponsiveNode {
  node: AnyFormNode;
  styles: NodeStyles;
  hidden: boolean;
}

export const resolveResponsiveNode = (
  node: AnyFormNode,
  device: DeviceType,
  definition?: ComponentDefinition,
  formTheme?: FormTheme,
): ResolvedResponsiveNode => ({
  node: {
    ...node,
    props: resolveResponsiveProps(definition?.defaultProps, node.props, node.responsive, device),
  },
  styles: resolveResponsiveStyles(resolveNodeStyles(node, definition, formTheme), node.responsive, device),
  hidden: resolveResponsiveVisibility(node.hidden, node.responsive, device),
});

export const resolveResponsiveFormSettings = (
  settings: FormSettings,
  device: DeviceType,
): FormSettings => {
  const theme = { ...settings.theme };
  const styles = { ...settings.styles };
  for (const key of getResponsiveDevices(device)) {
    Object.assign(theme, omitUndefined(settings.responsive?.[key]?.theme ?? {}));
    Object.assign(styles, omitUndefined(settings.responsive?.[key]?.styles ?? {}));
  }
  return { ...settings, theme, styles };
};

export const resolveResponsiveFormStyles = (settings: FormSettings, device: DeviceType) =>
  resolveFormStyles(resolveResponsiveFormSettings(settings, device));

export const getDeviceOverride = (node: AnyFormNode, device: DeviceType): ResponsiveOverride | undefined =>
  node.responsive?.[device];
