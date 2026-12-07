import { i as formatKsh } from "./format-D2tMmF_F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/broker-share-DM7XfC76.js
/** Public car page that tags the buyer's booking with this broker. */
function buildReferralUrl(origin, car, yardSlug, brokerWorkerId) {
	const url = new URL(`/y/${yardSlug}`, origin);
	url.searchParams.set("ref", brokerWorkerId);
	return url.toString();
}
/** Plain-text message a broker can paste into WhatsApp. Never includes wholesale terms. */
function buildWhatsAppPitch(car, yardName, referralUrl) {
	const availability = car.is_available ? "Available now in the yard" : `Pre-order: currently ${car.stage_name}${car.eta_date ? `, expected ${new Date(car.eta_date).toLocaleDateString("en-KE")}` : ""}`;
	return [
		`${car.year} ${car.brand} ${car.model}`,
		`${car.mileage_km.toLocaleString("en-KE")} km · ${car.transmission} · ${car.fuel}`,
		`Price: ${formatKsh(Number(car.selling_price))}`,
		availability,
		`Yard: ${yardName}`,
		"",
		`View photos & inquire: ${referralUrl}`
	].join("\n");
}
//#endregion
export { buildWhatsAppPitch as n, buildReferralUrl as t };
