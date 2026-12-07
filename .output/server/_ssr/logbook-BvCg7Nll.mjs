//#region node_modules/.nitro/vite/services/ssr/assets/logbook-BvCg7Nll.js
var LOGBOOK_CONTENT_TYPES = [
	"application/pdf",
	"image/jpeg",
	"image/png"
];
var LOGBOOK_URL_PREFIX = "/api/logbooks/";
var UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function logbookFileIdFromUrl(url) {
	if (!url.startsWith(LOGBOOK_URL_PREFIX)) return null;
	const id = url.slice(14);
	return UUID_PATTERN.test(id) ? id : null;
}
function isLogbookContentType(value) {
	return LOGBOOK_CONTENT_TYPES.includes(value);
}
async function uploadLogbookFile(file, yardId) {
	const body = new FormData();
	body.append("file", file);
	body.append("yardId", yardId);
	const response = await fetch("/api/logbooks", {
		method: "POST",
		body,
		credentials: "same-origin"
	});
	const payload = await response.json().catch(() => null);
	if (!response.ok || !payload?.url) throw new Error(payload?.error ?? "Could not upload the logbook.");
	return payload.url;
}
async function deleteUnlinkedLogbookFile(url) {
	const id = logbookFileIdFromUrl(url);
	if (!id) return;
	const response = await fetch(`/api/logbooks/${id}`, {
		method: "DELETE",
		credentials: "same-origin"
	});
	if (!response.ok && response.status !== 404) {
		const payload = await response.json().catch(() => null);
		throw new Error(payload?.error ?? "Could not clean up the logbook upload.");
	}
}
//#endregion
export { uploadLogbookFile as i, isLogbookContentType as n, logbookFileIdFromUrl as r, deleteUnlinkedLogbookFile as t };
