import type { PlanTier } from "./billing-plans";

export type PublicYard = {
  slug: string;
  name: string;
  location: string;
  logo_url?: string | null;
  brand_color?: string;
  plan_tier?: PlanTier;
  vehicle_count: number;
  deposit_enabled?: boolean;
  deposit_amount_kes?: number | null;
  payment_method?: "paybill" | "till" | "pochi" | "phone" | null;
  payment_number?: string | null;
  payment_account?: string | null;
  payment_account_name?: string | null;
  whatsapp_phone?: string | null;
};

export type PublicVehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  mileage_km: number;
  engine_cc: number | null;
  transmission: string;
  fuel: string;
  color: string | null;
  body_type: string | null;
  drive: string | null;
  price_ksh: number;
  booking_deposit_ksh: number;
  /** The yard-defined stage name, for example "On the Ocean". */
  status: string;
  /** True when the stage means the car is physically in the yard. */
  is_available: boolean;
  eta_date: string | null;
  images: string[];
  video_url: string | null;
  description: string | null;
  yard: {
    name: string;
    location: string;
    slug: string;
    whatsapp_phone: string;
    deposit_enabled?: boolean;
    payment_number?: string | null;
  } | null;
};
