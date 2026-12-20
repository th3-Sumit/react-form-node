import { AlertCircle, CheckCircle2, Info, TriangleAlert, Star, Heart, Mail, CalendarDays } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const curatedIcons: Record<string, LucideIcon> = {
  star: Star, heart: Heart, mail: Mail, calendar: CalendarDays, info: Info,
  success: CheckCircle2, warning: TriangleAlert, error: AlertCircle,
};

export const safeUrl = (value: string): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") || trimmed.startsWith("#")) return trimmed;
  if (!trimmed.includes(":") && !trimmed.startsWith("//") && !trimmed.startsWith("\\")) return trimmed;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:" ? trimmed : undefined;
  } catch { return undefined; }
};
