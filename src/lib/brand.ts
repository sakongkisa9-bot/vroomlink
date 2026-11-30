/** Trims, collapses spaces, and title-cases brands typed entirely in lowercase ("toyota" -> "Toyota"). Mixed-case input such as "BMW" is kept. */
export function normalizeBrand(value: string): string {
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed !== trimmed.toLowerCase()) return trimmed;
  return trimmed.replace(/(^|[\s-])(\p{L})/gu, (_match, lead, letter) => {
    return `${lead}${String(letter).toUpperCase()}`;
  });
}

export const brandKey = (value: string) => normalizeBrand(value).toLowerCase();

/** One entry per brand regardless of how it was capitalised when saved. */
export function brandCounts(
  brands: readonly string[],
): { key: string; label: string; count: number }[] {
  const groups = new Map<string, { label: string; count: number }>();
  for (const brand of brands) {
    const key = brandKey(brand);
    const label = normalizeBrand(brand);
    const group = groups.get(key);
    if (group) group.count += 1;
    else groups.set(key, { label, count: 1 });
  }
  return [...groups.entries()]
    .map(([key, group]) => ({ key, ...group }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
