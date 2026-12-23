export const formatDateValue = (value: string, format: unknown): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(value);
  if (!match) return value;
  const [, year, month, day, time] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return value;
  const suffix = time ? time.replace(/^T/, " ") : "";
  if (format === "dd/mm/yyyy") return `${day}/${month}/${year}${suffix}`;
  if (format === "mm/dd/yyyy") return `${month}/${day}/${year}${suffix}`;
  if (format === "dd MMM yyyy") {
    const shortMonth = new Intl.DateTimeFormat("en", { month: "short" }).format(date);
    return `${day} ${shortMonth} ${year}${suffix}`;
  }
  return value.replace("T", " ");
};

export const dateFormatProperty = {
  key: "displayFormat", label: "Date display format", type: "select" as const, group: "Appearance", responsive: true,
  description: "Used in the selected-date preview and review page. The browser controls the native date input appearance; saved values stay in ISO format.",
  options: [
    { label: "ISO · 2026-12-18", value: "yyyy-mm-dd" },
    { label: "Day / month / year · 18/12/2026", value: "dd/mm/yyyy" },
    { label: "Month / day / year · 12/18/2026", value: "mm/dd/yyyy" },
    { label: "Short month · 18 Dec 2026", value: "dd MMM yyyy" },
  ],
};
