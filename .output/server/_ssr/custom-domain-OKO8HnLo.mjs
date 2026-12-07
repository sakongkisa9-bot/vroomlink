//#region node_modules/.nitro/vite/services/ssr/assets/custom-domain-OKO8HnLo.js
function normalizeCustomDomainHost(host) {
	const trimmedHost = host.trim();
	if (!trimmedHost || /[\\/\s@?#]/.test(trimmedHost)) return null;
	try {
		const hostname = new URL(`http://${trimmedHost}`).hostname.toLowerCase().replace(/\.$/, "");
		return (hostname.startsWith("www.") ? hostname.slice(4) : hostname) || null;
	} catch {
		return null;
	}
}
//#endregion
export { normalizeCustomDomainHost as t };
