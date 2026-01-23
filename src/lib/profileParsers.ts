const splitList = (raw: string | undefined) => {
  const value = (raw ?? "").trim();
  if (!value) return [] as string[];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);
};

export const parseCommaList = splitList;
