//#region node_modules/.nitro/vite/services/ssr/assets/brand-Bgwfee1J.js
/** Trims, collapses spaces, and title-cases brands typed entirely in lowercase ("toyota" -> "Toyota"). Mixed-case input such as "BMW" is kept. */
function normalizeBrand(value) {
	const trimmed = value.trim().replace(/\s+/g, " ");
	if (trimmed !== trimmed.toLowerCase()) return trimmed;
	return trimmed.replace(/(^|[\s-])(\p{L})/gu, (_match, lead, letter) => {
		return `${lead}${String(letter).toUpperCase()}`;
	});
}
var brandKey = (value) => normalizeBrand(value).toLowerCase();
/** One entry per brand regardless of how it was capitalised when saved. */
function brandCounts(brands) {
	const groups = /* @__PURE__ */ new Map();
	for (const brand of brands) {
		const key = brandKey(brand);
		const label = normalizeBrand(brand);
		const group = groups.get(key);
		if (group) group.count += 1;
		else groups.set(key, {
			label,
			count: 1
		});
	}
	return [...groups.entries()].map(([key, group]) => ({
		key,
		...group
	})).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
//#endregion
export { brandKey as n, normalizeBrand as r, brandCounts as t };
