import {
  TextCursorInput,
  Mail,
  Hash,
  Lock,
  AlignLeft,
  List,
  SquareCheck,
  CircleDot,
  CalendarDays,
  Clock,
  Upload,
  ToggleLeft,
  LayoutTemplate,
  Box,
  Grid2X2,
  Columns2,
  Layers,
  Heading,
  Type,
  Image,
  Smile,
  Minus,
  MoveVertical,
  MousePointerClick,
  Puzzle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

const componentIcons: Record<string, LucideIcon> = {
  text: TextCursorInput,
  email: Mail,
  number: Hash,
  password: Lock,
  textarea: AlignLeft,
  select: List,
  checkbox: SquareCheck,
  radio: CircleDot,
  date: CalendarDays,
  time: Clock,
  file: Upload,
  switch: ToggleLeft,

  section: LayoutTemplate,
  container: Box,
  grid: Grid2X2,
  flex: Columns2,
  step: Layers,

  heading: Heading,
  paragraph: Type,
  image: Image,
  icon: Smile,
  divider: Minus,
  spacer: MoveVertical,

  button: MousePointerClick,
};

export const getComponentIcon = (type: string): LucideIcon => {
  return componentIcons[type] ?? Puzzle;
};
