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
  Phone,
  Link,
  Search,
  ListChecks,
  CalendarClock,
  CalendarRange,
  SlidersHorizontal,
  Palette,
  EyeOff,
  KeyRound,
  Star,
  PenLine,
  Info,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { LucideProps } from "lucide-react";
import { createElement } from "react";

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
  phone: Phone,
  url: Link,
  search: Search,
  multiSelect: ListChecks,
  checkboxGroup: ListChecks,
  datetime: CalendarClock,
  dateRange: CalendarRange,
  imageUpload: Image,
  rating: Star,
  range: SlidersHorizontal,
  color: Palette,
  signature: PenLine,
  hidden: EyeOff,
  otp: KeyRound,

  section: LayoutTemplate,
  container: Box,
  grid: Grid2X2,
  flex: Columns2,
  buttonGroup: MousePointerClick,
  step: Layers,

  heading: Heading,
  paragraph: Type,
  image: Image,
  icon: Smile,
  divider: Minus,
  spacer: MoveVertical,
  link: Link,
  alert: Info,
  list: List,

  button: MousePointerClick,
};

const iconNames: Record<string, LucideIcon> = {
  "text-cursor-input": TextCursorInput, mail: Mail, hash: Hash, lock: Lock,
  "align-left": AlignLeft, list: List, "square-check": SquareCheck,
  "circle-dot": CircleDot, "calendar-days": CalendarDays, clock: Clock,
  upload: Upload, "toggle-left": ToggleLeft, "layout-template": LayoutTemplate,
  box: Box, "grid-2x2": Grid2X2, "columns-2": Columns2, heading: Heading,
  type: Type, image: Image, smile: Smile, minus: Minus,
  "move-vertical": MoveVertical, "mouse-pointer-click": MousePointerClick,
  phone: Phone, link: Link, search: Search, "list-checks": ListChecks,
  "calendar-clock": CalendarClock, "calendar-range": CalendarRange,
  "sliders-horizontal": SlidersHorizontal, palette: Palette, "eye-off": EyeOff,
  "key-round": KeyRound, star: Star, "pen-line": PenLine, info: Info,
};

export const getComponentIcon = (type: string, icon?: string): LucideIcon => {
  return icon && iconNames[icon] || componentIcons[type] || Puzzle;
};

export const renderComponentIcon = (type: string, props: LucideProps, icon?: string) =>
  createElement(getComponentIcon(type, icon), props);
