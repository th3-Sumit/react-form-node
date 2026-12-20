export const matchesAcceptedFile = (file: Pick<File, "name" | "type">, accept: string): boolean => {
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  if (!rules.length || rules.includes("*/*")) return true;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return rules.some((rule) => rule.startsWith(".") ? name.endsWith(rule) :
    rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule);
};
