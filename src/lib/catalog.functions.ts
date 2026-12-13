import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireRailwaySystemActiveMiddleware } from "@/integrations/railway-middleware";
import { normalizeCustomDomainHost } from "./custom-domain";

export type { PublicVehicle, PublicYard } from "./catalog.types";
export { normalizeCustomDomainHost } from "./custom-domain";

export const getSystemStatus = createServerFn({ method: "GET" }).handler(
  async () => {
    const { isRailwaySystemActive } = await import("./railway.server");
    return { active: await isRailwaySystemActive() };
  },
);

export const listPublicYards = createServerFn({ method: "GET" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .handler(async () => {
    const { listRailwayPublicYards } = await import("./railway.server");
    return listRailwayPublicYards();
  });

const publicYardSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

export const resolveCustomDomainYard = createServerFn({ method: "GET" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .handler(async () => {
    const request = getRequest();
    const host = request?.headers.get("host")?.trim();
    if (!host) return null;
    const normalized = normalizeCustomDomainHost(host);
    if (!normalized) return null;
    if (
      ["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(normalized)
    )
      return null;
    const { getRailwayCustomDomainYard } = await import("./railway.server");
    return getRailwayCustomDomainYard(normalized);
  });

export const getPublicYardMarketplace = createServerFn({ method: "GET" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof publicYardSchema>) =>
    publicYardSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { getRailwayPublicYardMarketplace } =
      await import("./railway.server");
    return getRailwayPublicYardMarketplace(data.slug);
  });

export const getPublicVehicle = createServerFn({ method: "GET" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: { id: string; yardSlug?: string }) =>
    z
      .object({
        id: z.string().uuid(),
        yardSlug: publicYardSchema.shape.slug.optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { getRailwayPublicVehicle } = await import("./railway.server");
    return getRailwayPublicVehicle(data.id, data.yardSlug);
  });

const depositSchema = z.object({
  vehicleId: z.string().uuid(),
  customerName: z.string().trim().min(2).max(100),
  customerPhone: z
    .string()
    .trim()
    .regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number"),
  customerEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase())
    .optional(),
  ref: z.string().uuid().optional(),
  preferredDate: z.string().date().optional(),
  note: z.string().trim().max(500).optional(),
});

const buyerPushTokenSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number"),
  token: z.string().trim().min(1),
});

const buyerGarageSchema = z.object({
  yardSlug: publicYardSchema.shape.slug,
  identifier: z.string().trim().min(3).max(254),
});

const buyerRegistrationSchema = z.object({
  yardSlug: publicYardSchema.shape.slug,
  fullName: z.string().trim().min(2).max(160),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number"),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase())
    .optional(),
  nationalIdOrPassport: z.string().trim().min(2).max(80),
  kraPin: z.string().trim().max(30).optional(),
  interestedVehicleId: z.string().uuid().optional(),
  budgetKsh: z.number().int().positive().safe().optional(),
  paymentMethod: z.enum(["cash", "bank_finance", "installment"]),
  notes: z.string().trim().max(1000).optional(),
});

const customerDepositProofSchema = z.object({
  vehicleId: z.string().uuid(),
  customerName: z.string().trim().min(2).max(100),
  customerPhone: z
    .string()
    .trim()
    .regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number"),
  amountSentKsh: z.number().int().positive().safe(),
  transactionCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{6,16}$/, "Enter a valid M-Pesa transaction code"),
  ref: z.string().uuid().optional(),
});

const publicReferralActivitySchema = z.object({
  yardSlug: publicYardSchema.shape.slug,
  brokerId: z.string().uuid(),
  vehicleId: z.string().uuid().optional(),
  activityType: z.enum(["visit", "viewing", "deposit", "whatsapp"]),
});
const publicBrokerPhoneSchema = z.object({
  yardSlug: publicYardSchema.shape.slug,
  brokerId: z.string().uuid(),
});

export const getPublicBrokerPhone = createServerFn({ method: "GET" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof publicBrokerPhoneSchema>) =>
    publicBrokerPhoneSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { getRailwayPublicBrokerPhone } = await import("./railway.server");
    return getRailwayPublicBrokerPhone(data.yardSlug, data.brokerId);
  });

export const recordPublicBrokerReferralActivity = createServerFn({
  method: "POST",
})
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof publicReferralActivitySchema>) =>
    publicReferralActivitySchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { recordRailwayBrokerReferralActivity } =
      await import("./railway.server");
    return recordRailwayBrokerReferralActivity({
      yardSlug: data.yardSlug,
      brokerId: data.brokerId,
      activityType: data.activityType,
      ...(data.vehicleId ? { vehicleId: data.vehicleId } : {}),
    });
  });

export const submitCustomerDepositProof = createServerFn({ method: "POST" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof customerDepositProofSchema>) =>
    customerDepositProofSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { createRailwayCustomerDepositReservation } =
      await import("./railway.server");
    return createRailwayCustomerDepositReservation({
      vehicleId: data.vehicleId,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      amountSentKsh: data.amountSentKsh,
      transactionCode: data.transactionCode,
      referralWorkerId: data.ref ?? null,
    });
  });

export const createBookingDeposit = createServerFn({ method: "POST" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof depositSchema>) =>
    depositSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { createRailwayBookingDeposit } = await import("./railway.server");
    return createRailwayBookingDeposit({
      vehicleId: data.vehicleId,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail ?? null,
      referralBrokerId: data.ref ?? null,
      preferredDate: data.preferredDate ?? null,
      note: data.note ?? null,
    });
  });

export const saveBuyerPushToken = createServerFn({ method: "POST" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof buyerPushTokenSchema>) =>
    buyerPushTokenSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { saveRailwayBuyerPushToken } = await import("./railway.server");
    return saveRailwayBuyerPushToken(data.phone, data.token);
  });

export const getPublicBuyerGarage = createServerFn({ method: "GET" })
  .middleware([requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof buyerGarageSchema>) =>
    buyerGarageSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const { getRailwayBuyerGarage } = await import("./railway.server");
    return getRailwayBuyerGarage(data.yardSlug, data.identifier);
  });

const publicCustomerRatingSchema = z.object({
    yardSlug: publicYardSchema.shape.slug,
    name: z.string().trim().min(1).max(100),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(500),
});

export const submitPublicCustomerRating = createServerFn({ method: "POST" })
    .middleware([requireRailwaySystemActiveMiddleware])
    .inputValidator((input: z.input<typeof publicCustomerRatingSchema>) =>
      publicCustomerRatingSchema.parse(input),
    )
    .handler(async ({ data }) => {
      const { createRailwayCustomerRating } =
        await import("./railway.server");
      return createRailwayCustomerRating({
        yardSlug: data.yardSlug,
        name: data.name,
        rating: data.rating,
        comment: data.comment,
      });
    });

export const registerPublicYardBuyer = createServerFn({ method: "POST" })
    .middleware([requireRailwaySystemActiveMiddleware])
    .inputValidator((input: z.input<typeof buyerRegistrationSchema>) =>
      buyerRegistrationSchema.parse(input),
    )
    .handler(async ({ data }) => {
      const { createRailwayBuyerRegistration } =
        await import("./railway.server");
      return createRailwayBuyerRegistration({
        yardSlug: data.yardSlug,
        fullName: data.fullName,
        phone: data.phone,
        email: data.email ?? null,
        nationalIdOrPassport: data.nationalIdOrPassport,
        kraPin: data.kraPin ?? null,
        interestedVehicleId: data.interestedVehicleId ?? null,
        budgetKsh: data.budgetKsh ?? null,
        paymentMethod: data.paymentMethod,
        notes: data.notes ?? null,
      });
    });
