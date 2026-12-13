import type { PlanTier } from "./billing-plans";

export type PublicYard = {
  slug: string;
  name: string;
  location: string;
  logo_url?: string | null;
  hero_bg_url?: string | null;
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
  contact_email?: string | null;
  hero_tagline?: string | null;
  about_story?: string | null;
  physical_address?: string | null;
  dealership_terms?: string | null;
  instagram_url?: string | null;
  tiktok_url?: string | null;
  testimonials_json?: CustomerRecommendation[];
  faqs_json?: StorefrontFaq[];
};

export type CustomerRecommendation = {
  name: string;
  location: string;
  quote: string;
  rating?: number;
};

export type StorefrontFaq = {
  question: string;
  answer: string;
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
  condition_grade: string | null;
  accident_history: string | null;
  service_history: string | null;
  inspection_notes: string | null;
  yard: {
    name: string;
    location: string;
    slug: string;
    whatsapp_phone: string;
    deposit_enabled?: boolean;
    payment_number?: string | null;
  } | null;
};
