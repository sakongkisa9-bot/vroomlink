import { formatKsh } from "./format";

export type ShareableCar = {
  id: string;
  brand: string;
  model: string;
  year: number;
  selling_price: string;
  mileage_km: number;
  transmission: string;
  fuel: string;
  stage_name: string;
  is_available: boolean;
  eta_date: string | null;
};

/** Public car page that tags the buyer's booking with this broker. */
export function buildReferralUrl(
  origin: string,
  car: Pick<ShareableCar, "id">,
  yardSlug: string,
  brokerWorkerId: string,
): string {
  const url = new URL(`/y/${yardSlug}`, origin);
  url.searchParams.set("ref", brokerWorkerId);
  return url.toString();
}

/** Plain-text message a broker can paste into WhatsApp. Never includes wholesale terms. */
export function buildWhatsAppPitch(
  car: ShareableCar,
  yardName: string,
  referralUrl: string,
): string {
  const availability = car.is_available
    ? "Available now in the yard"
    : `Pre-order: currently ${car.stage_name}${
        car.eta_date
          ? `, expected ${new Date(car.eta_date).toLocaleDateString("en-KE")}`
          : ""
      }`;
  return [
    `${car.year} ${car.brand} ${car.model}`,
    `${car.mileage_km.toLocaleString("en-KE")} km · ${car.transmission} · ${car.fuel}`,
    `Price: ${formatKsh(Number(car.selling_price))}`,
    availability,
    `Yard: ${yardName}`,
    "",
    `View photos & inquire: ${referralUrl}`,
  ].join("\n");
}
