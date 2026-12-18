import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type { TransactionSql } from "postgres";
import { z } from "zod";
import { requireRailwaySystemActiveMiddleware } from "@/integrations/railway-middleware";
import {
  requireRailwayAuth,
  requireRailwayAuthAllowingTemporaryPassword,
} from "@/integrations/railway-auth-middleware";
import { getRailwayAuth } from "@/integrations/railway-auth.server";
import { normalizeBrand } from "./brand";
import type { DealPaymentMethod, DealStatus, LeadStatus } from "./deals";
import { getRailwayClient, withRailwayTransaction } from "./railway.server";
import { billingPlan, type PlanTier } from "./billing-plans";
import { setResponseStatus } from "@tanstack/react-start/server";
import { logbookFileIdFromUrl } from "./logbook";
import { VEHICLE_SUBSCRIPTION_INACTIVE_CODE } from "./vehicle-images";
import {
  createStaffEmailVerificationToken,
  sendStaffEmailVerificationEmail,
} from "./staff-verification.server";
import {
  isKenyanPhoneNumber,
  STAFF_LOGIN_EMAIL_DOMAIN,
} from "./staff-login";

const uuid = z.string().uuid();
const money = z.number().int().safe().nonnegative();
const kenyanPhone = z
  .string()
  .trim()
  .max(12)
  .refine(
    (phone) => !phone || isKenyanPhoneNumber(phone),
    "Enter a Kenyan mobile number: 07XXXXXXXX, 01XXXXXXXX, 2547XXXXXXXX, or 2541XXXXXXXX.",
  );
type WorkspaceRole = "OWNER" | "YARD_MANAGER" | "SALESPERSON" | "BROKER";
const dealPaymentMethods = [
  "MPESA",
  "BANK_TRANSFER",
  "FINANCING",
  "CASH",
] as const;
const leadStatuses = ["NEW", "FOLLOWING_UP", "CONVERTED", "LOST"] as const;
const brokerLeadStatuses = [
  "NEW",
  "CONTACTED",
  "VIEWING_SCHEDULED",
  "NEGOTIATING",
  "SOLD",
  "LOST",
] as const;

const createCarSchema = z.object({
  dealerId: uuid.optional(),
  brand: z.string().trim().min(1).max(80).transform(normalizeBrand),
  model: z.string().trim().min(1).max(120),
  chassisNumber: z.string().trim().min(1).max(100).nullable().optional(),
  registrationNumber: z.string().trim().max(40).nullable().optional(),
  sellingPrice: money.positive(),
  stageId: uuid,
  year: z.number().int().min(1900).max(2100),
  mileageKm: z.number().int().nonnegative(),
  engineCc: z.number().int().positive().nullable().optional(),
  transmission: z.string().trim().min(1).max(40),
  fuel: z.string().trim().min(1).max(40),
  color: z.string().trim().max(60).nullable().optional(),
  bodyType: z.string().trim().max(60).nullable().optional(),
  drive: z.string().trim().max(60).nullable().optional(),
  bookingDepositKsh: money,
  etaDate: z.string().date().nullable().optional(),
  images: z.array(z.string().trim().min(1).max(500)).max(12).default([]),
  videoUrl: z
    .string()
    .url()
    .max(500)
    .refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) URL.")
    .nullable()
    .optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  bayLocation: z.string().trim().max(60).nullable().optional(),
  sourceCountry: z.string().trim().max(80).nullable().optional(),
  sourceSeller: z.string().trim().max(160).nullable().optional(),
  titleStatus: z.string().trim().max(80).nullable().optional(),
  logbookNumber: z.string().trim().max(100).nullable().optional(),
  logbookFileUrl: z
    .string()
    .regex(/^\/api\/logbooks\/[0-9a-f-]{36}$/i)
    .nullable()
    .optional(),
  importEntryNumber: z.string().trim().max(100).nullable().optional(),
  conditionGrade: z.string().trim().max(40).nullable().optional(),
  accidentHistory: z.string().trim().max(1000).nullable().optional(),
  serviceHistory: z.string().trim().max(1000).nullable().optional(),
  inspectionNotes: z.string().trim().max(2000).nullable().optional(),
  cifPurchasePrice: money,
  kraImportDuty: money,
  portClearanceFees: money,
  flatbedTransport: money,
  brokerWholesalePrice: money,
  brokerCommissionRatePercent: z.number().min(0).max(100).nullable(),
});
const updateCarSchema = z.object({
  dealerId: uuid.optional(),
  carId: uuid,
  brand: z.string().trim().min(1).max(80).transform(normalizeBrand),
  model: z.string().trim().min(1).max(120),
  chassisNumber: z.string().trim().min(1).max(100).nullable(),
  registrationNumber: z.string().trim().max(40).nullable(),
  sellingPrice: money.positive(),
  stageId: uuid,
  year: z.number().int().min(1900).max(2100),
  mileageKm: z.number().int().nonnegative(),
  engineCc: z.number().int().positive().nullable(),
  transmission: z.string().trim().min(1).max(40),
  fuel: z.string().trim().min(1).max(40),
  color: z.string().trim().max(60).nullable(),
  bodyType: z.string().trim().max(60).nullable(),
  drive: z.string().trim().max(60).nullable(),
  bookingDepositKsh: money,
  etaDate: z.string().date().nullable(),
  images: z.array(z.string().trim().min(1).max(500)).max(12),
  videoUrl: z
    .string()
    .url()
    .max(500)
    .refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) URL.")
    .nullable(),
  description: z.string().trim().max(2000).nullable(),
  cifPurchasePrice: money,
  kraImportDuty: money,
  portClearanceFees: money,
  flatbedTransport: money,
  brokerWholesalePrice: money,
  brokerCommissionRatePercent: z.number().min(0).max(100).nullable(),
  bayLocation: z.string().trim().max(60).nullable(),
  sourceCountry: z.string().trim().max(80).nullable(),
  sourceSeller: z.string().trim().max(160).nullable(),
  titleStatus: z.string().trim().max(80).nullable(),
  logbookNumber: z.string().trim().max(100).nullable(),
  logbookFileUrl: z
    .string()
    .regex(/^\/api\/logbooks\/[0-9a-f-]{36}$/i)
    .nullable(),
  importEntryNumber: z.string().trim().max(100).nullable(),
  conditionGrade: z.string().trim().max(40).nullable(),
  accidentHistory: z.string().trim().max(1000).nullable(),
  serviceHistory: z.string().trim().max(1000).nullable(),
  inspectionNotes: z.string().trim().max(2000).nullable(),
});

function rejectPlanLimit(message: string): never {
  setResponseStatus(403);
  throw new Error(message);
}
const stageFields = {
  name: z.string().trim().min(1).max(60),
  isPublic: z.boolean(),
  isAvailable: z.boolean(),
};
const createYardStageSchema = z.object(stageFields);
const updateYardStageSchema = z.object({ stageId: uuid, ...stageFields });
const customDomainSchema = z.object({
  customDomain: z
    .string()
    .trim()
    .toLowerCase()
    .max(253)
    .regex(
      /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/,
      "Enter a valid domain name.",
    )
    .nullable()
    .transform((value) => value?.replace(/^www\./, "") ?? null),
});
const socialUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .superRefine((value, context) => {
    try {
      const url = new URL(value);
      if (url.protocol === "https:" || url.protocol === "http:") return;
    } catch {
      // Report invalid URLs through the schema issue below.
    }
    context.addIssue({
      code: "custom",
      message: "Enter a valid HTTP(S) URL.",
    });
  });
const yardBrandingSchema = z.object({
  logoUrl: z
    .string()
    .trim()
    .max(2_000_000)
    .nullable()
    .superRefine((value, context) => {
      if (!value) return;
      if (
        /^\/api\/vehicle-images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          value,
        )
      )
        return;
      if (/^data:image\/(?:jpeg|png|webp);base64,/i.test(value)) return;
      try {
        const url = new URL(value);
        if (url.protocol === "https:" || url.protocol === "http:") return;
      } catch {
        // Report invalid URLs through the schema issue below.
      }
      context.addIssue({
        code: "custom",
        message: "Enter an HTTP(S) URL or upload a logo image.",
      });
    }),
  heroBgUrl: z
    .string()
    .trim()
    .max(2_000_000)
    .nullable()
    .superRefine((value, context) => {
      if (!value) return;
      if (/^data:image\/(?:jpeg|png|webp);base64,/i.test(value)) return;
      try {
        const url = new URL(value);
        if (url.protocol === "https:" || url.protocol === "http:") return;
      } catch {
        // Report invalid URLs through the schema issue below.
      }
      context.addIssue({
        code: "custom",
        message: "Enter an HTTP(S) URL or upload a hero photo.",
      });
    }),
  brandColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid six-digit hex color."),
  heroTagline: z.string().trim().max(180).nullable(),
  aboutStory: z.string().trim().max(3000).nullable(),
  physicalAddress: z.string().trim().max(1000).nullable(),
  dealershipTerms: z.string().trim().max(5000).nullable(),
  whatsappPhone: z
    .string()
    .trim()
    .max(24)
    .refine(
      (value) => value === "" || /^[+()\d\s-]+$/.test(value),
      "Enter a valid phone number.",
    ),
  instagramUrl: socialUrlSchema.nullable(),
  tiktokUrl: socialUrlSchema.nullable(),
  testimonialsJson: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(100),
        location: z.string().trim().min(1).max(100),
        quote: z.string().trim().min(1).max(500),
        rating: z.number().int().min(1).max(5).optional(),
      }),
    )
    .max(20),
  faqsJson: z
    .array(
      z.object({
        question: z.string().trim().min(1).max(180),
        answer: z.string().trim().min(1).max(1000),
      }),
    )
    .max(20),
});
const customerDepositSettingsSchema = z
  .object({
    depositEnabled: z.boolean(),
    depositAmountKsh: z.number().int().positive().safe().nullable(),
    paymentMethod: z.enum(["paybill", "till", "pochi", "phone"]),
    paymentNumber: z.string().trim().max(40),
    paymentAccount: z.string().trim().max(100).nullable(),
    paymentAccountName: z.string().trim().max(120),
    whatsappPhone: z
      .string()
      .trim()
      .max(24)
      .regex(/^[+()\d\s-]*$/, "Enter a valid phone number."),
  })
  .superRefine((settings, context) => {
    if (!settings.depositEnabled) return;
    if (settings.depositAmountKsh === null)
      context.addIssue({
        code: "custom",
        path: ["depositAmountKsh"],
        message: "Enter the deposit amount.",
      });
    if (!settings.paymentNumber)
      context.addIssue({
        code: "custom",
        path: ["paymentNumber"],
        message: "Enter the M-Pesa payment number.",
      });
    if (!settings.paymentAccountName)
      context.addIssue({
        code: "custom",
        path: ["paymentAccountName"],
        message: "Enter the registered account name.",
      });
    if (settings.paymentMethod === "paybill" && !settings.paymentAccount)
      context.addIssue({
        code: "custom",
        path: ["paymentAccount"],
        message: "Enter the Paybill account number.",
      });
  });
const reviewCustomerDepositSchema = z.object({
  reservationId: uuid,
  action: z.enum(["verify", "reject"]),
});
const reviewViewingRequestSchema = z.object({
  requestId: uuid,
  action: z.enum(["accept", "reject"]),
  confirmedNote: z.string().trim().max(500).optional(),
});
const updateTestDriveSchema = z.object({
  requestId: uuid,
  action: z.enum([
    "schedule",
    "complete",
    "negotiating",
    "closed",
  ]),
  note: z.string().trim().max(500).optional(),
});
const moveYardStageSchema = z.object({
  stageId: uuid,
  direction: z.enum(["up", "down"]),
});
const deleteYardStageSchema = z.object({
  stageId: uuid,
  moveCarsToStageId: uuid,
});
const moveVehicleStageSchema = z.object({ carId: uuid, stageId: uuid });
const deleteVehicleSchema = z.object({ carId: uuid });
const deleteVehicleImageUploadsSchema = z.object({
  imageIds: z.array(uuid).max(12),
});
const setAccountPasswordSchema = z.object({
  newPassword: z.string().min(8).max(128),
});
const resolveYardPortalSchema = z.object({
  slug: z.string().trim().min(1).max(80),
  role: z.enum(["owner", "manager", "sales", "broker"]),
});
const temporaryPassword = z.string().min(8).max(128);
const changeTemporaryPasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: temporaryPassword,
});
const submitBrokerLeadSchema = z.object({
  yardId: uuid.optional(),
  carId: uuid,
  customerName: z.string().trim().min(1).max(160),
  customerPhone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[+()\d\s-]+$/),
});
const getBrokerDashboardSchema = z.object({ yardId: uuid.optional() });
const getSalespersonDashboardSchema = z.object({ yardId: uuid.optional() });

const recordVehicleSaleSchema = z.object({
  carId: uuid,
  brokerWorkerId: uuid.nullable(),
  salespersonWorkerId: uuid.nullable().default(null),
  allowPreOrder: z.boolean().default(false),
  finalSalePrice: money.positive(),
  buyerId: uuid.nullable().default(null),
});

const buyerRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[+()\d\s-]+$/, "Enter a valid phone number."),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase())
    .optional(),
  nationalIdOrPassport: z.string().trim().min(2).max(80),
  kraPin: z.string().trim().max(30).optional(),
  interestedVehicleId: uuid.nullable().default(null),
  budgetKsh: money.positive().nullable().default(null),
  paymentMethod: z.enum(["cash", "bank_finance", "installment"]),
  notes: z.string().trim().max(1000).nullable().default(null),
});
const buyerActionSchema = z.object({ buyerId: uuid });

const phoneField = z
  .string()
  .trim()
  .min(7)
  .max(24)
  .regex(/^[+()\d\s-]+$/, "Enter a valid phone number.");
const whatsappContactSchema = z
  .string()
  .trim()
  .max(2048)
  .transform((value) => {
    if (!/^https?:\/\//i.test(value)) return value;
    return value.match(/(\d{7,15})/)?.[1] ?? value;
  })
  .refine(
    (value) =>
      value.length >= 7 &&
      value.length <= 24 &&
      /^[+()\d\s-]+$/.test(value),
    "Enter a valid WhatsApp number or wa.me link.",
  );
const enterpriseSetupSchema = z.object({
  logoUrl: yardBrandingSchema.shape.logoUrl,
  heroBgUrl: yardBrandingSchema.shape.heroBgUrl,
  brandColor: yardBrandingSchema.shape.brandColor,
  heroTagline: yardBrandingSchema.shape.heroTagline,
  aboutStory: yardBrandingSchema.shape.aboutStory,
  physicalAddress: yardBrandingSchema.shape.physicalAddress,
  dealershipTerms: yardBrandingSchema.shape.dealershipTerms,
  whatsappPhone: whatsappContactSchema,
  instagramUrl: yardBrandingSchema.shape.instagramUrl,
  tiktokUrl: yardBrandingSchema.shape.tiktokUrl,
});
const partnershipRequestSchema = z.discriminatedUnion("requestType", [
  z.object({
    requestType: z.literal("yard_registration"),
    fullName: z.string().trim().min(2).max(160),
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    phone: phoneField,
    yardName: z.string().trim().min(2).max(120),
    location: z.string().trim().min(2).max(160),
    selectedPlanTier: z.enum(["growth", "pro", "enterprise"]),
    notes: z.string().trim().max(1000).nullable().default(null),
  }),
  z.object({
    requestType: z.enum(["independent_broker", "referral_partner"]),
    fullName: z.string().trim().min(2).max(160),
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    phone: phoneField,
    location: z.string().trim().min(2).max(160),
    notes: z.string().trim().max(1000).nullable().default(null),
  }),
]);
const yardRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  phone: phoneField,
  yardName: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(160),
  selectedPlanTier: z.enum(["growth", "pro", "enterprise"]),
  notes: z.string().trim().max(1000).nullable().default(null),
});
const partnershipRequestStatusSchema = z.object({
  requestId: uuid,
  status: z.enum(["pending", "approved", "rejected"]),
  response: z.string().trim().max(1000),
});
const activateEnterpriseRequestSchema = z.object({
  requestId: uuid,
  customDomain: customDomainSchema.shape.customDomain.refine(
    (value): value is string => value !== null,
    "Enter a custom domain.",
  ),
});
const submitDealSchema = z.object({
  carId: uuid,
  clientName: z.string().trim().min(1).max(160),
  clientPhone: phoneField,
  agreedPrice: money.positive(),
  paymentMethod: z.enum(dealPaymentMethods),
  brokerWorkerId: uuid.nullable().default(null),
  note: z.string().trim().max(500).nullable().default(null),
  leadId: uuid.nullable().default(null),
});
const createLeadSchema = z.object({
  clientName: z.string().trim().min(1).max(160),
  clientPhone: phoneField.nullable().default(null),
  carId: uuid.nullable().default(null),
  note: z.string().trim().max(500).nullable().default(null),
});
const updateLeadSchema = z.object({
  leadId: uuid,
  status: z.enum(leadStatuses),
});
const updateBrokerLeadStatusSchema = z.object({
  leadId: uuid,
  status: z.enum(brokerLeadStatuses),
});
const reviewDealSchema = z.object({
  dealId: uuid,
  action: z.enum(["verify_deposit", "approve", "reject"]),
  reason: z.string().trim().max(300).nullable().default(null),
  agreedPrice: money.positive().optional(),
});
const markCommissionPaidSchema = z.object({ saleId: uuid });
const setCommissionRateSchema = z.object({
  workerId: uuid,
  ratePercent: z.number().min(0).max(100),
});

const createDealerSchema = z.object({
  showroomName: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens for the yard slug.",
    ),
  whatsappPhone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[+()\d\s-]+$/, "Enter a valid contact number."),
  ownerName: z.string().trim().min(2).max(160),
  ownerEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  ownerTemporaryPassword: temporaryPassword.nullable().optional(),
  planTier: z.enum(["growth", "pro", "enterprise"]),
  subscriptionStatus: z.enum(["trial", "active", "past_due", "suspended"]),
  setupDepositPaidKes: z.number().int().nonnegative(),
  subscriptionExpiresAt: z
    .string()
    .datetime()
    .refine((value) => Number.isFinite(new Date(value).getTime())),
  customDomain: customDomainSchema.shape.customDomain,
  logoUrl: yardBrandingSchema.shape.logoUrl,
  brandColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-f]{6}$/i),
});
const updateDealerSchema = z.object({
  dealerId: z.string().trim().min(1),
  showroomName: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens for the yard slug.",
    ),
  whatsappPhone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[+()\d\s-]+$/, "Enter a valid contact number."),
  ownerName: z.string().trim().min(2).max(160),
  ownerEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  planTier: z.enum(["growth", "pro", "enterprise"]),
  subscriptionStatus: z.enum(["trial", "active", "past_due", "suspended"]),
  setupDepositPaidKes: z.number().int().nonnegative(),
  subscriptionExpiresAt: z
    .string()
    .datetime()
    .refine((value) => Number.isFinite(new Date(value).getTime())),
  customDomain: customDomainSchema.shape.customDomain,
  logoUrl: yardBrandingSchema.shape.logoUrl,
  brandColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-f]{6}$/i),
});

type AuthContext = {
  userId: string;
  claims: { email?: unknown };
  emailVerified: boolean;
};

// Returns null when the email already has a login, so an owner can never overwrite someone else's account.
async function provisionTemporaryLogin(input: {
  email: string;
  fullName: string;
  password: string;
}): Promise<string | null> {
  const { internalAdapter, password } = await getRailwayAuth().$context;
  const email = input.email.trim().toLowerCase();
  if (await internalAdapter.findUserByEmail(email)) return null;

  const user = await internalAdapter.createUser(
    {
      email,
      name: input.fullName,
      emailVerified: false,
      mustChangePassword: true,
    },
    { method: "admin" },
  );
  await internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await password.hash(input.password),
  });
  return user.id;
}

type LoginStatus =
  | "NOT_SIGNED_IN"
  | "TEMPORARY_PASSWORD"
  | "PASSWORD"
  | "GOOGLE"
  | "GOOGLE_AND_PASSWORD";

// Auth tables are outside the tenant role's grants, so this runs on the owner connection.
async function loadLoginStatuses(
  userIds: string[],
): Promise<Map<string, LoginStatus>> {
  const statuses = new Map<string, LoginStatus>();
  if (userIds.length === 0) return statuses;

  const sql = getRailwayClient();
  const rows = await sql<
    {
      id: string;
      must_change: boolean;
      has_google: boolean;
      has_password: boolean;
    }[]
  >`
    select u.id::text as id, u."mustChangePassword" as must_change,
      exists (select 1 from account a where a."userId" = u.id and a."providerId" = 'google') as has_google,
      exists (select 1 from account a where a."userId" = u.id and a."providerId" = 'credential') as has_password
    from "user" u
    where u.id::text in ${sql(userIds)}
  `;
  for (const row of rows) {
    statuses.set(
      row.id,
      row.has_google
        ? row.has_password
          ? "GOOGLE_AND_PASSWORD"
          : "GOOGLE"
        : row.must_change
          ? "TEMPORARY_PASSWORD"
          : "PASSWORD",
    );
  }
  return statuses;
}

function principal(context: { userId: string; claims: { email?: unknown } }) {
  return {
    userId: uuid.parse(context.userId),
    workerEmail:
      typeof context.claims.email === "string"
        ? context.claims.email
        : "unknown",
  };
}

async function assertSuperAdmin(context: AuthContext): Promise<void> {
  const email =
    typeof context.claims.email === "string"
      ? context.claims.email.trim().toLowerCase()
      : "";
  if (!context.emailVerified || !email)
    throw new Error("Unauthorized: super-admin access required.");

  const [admin] = await getRailwayClient()`
    select 1 as ok from platform_admins where email = ${email}
  `;
  if (!admin) throw new Error("Unauthorized: super-admin access required.");
}

async function assertDealerWorker(
  transaction: TransactionSql,
  dealerId: string,
  userId: string,
  allowedRoles: readonly WorkspaceRole[],
  workerEmail?: string,
) {
  const useCurrentSubscriptionFields = workerEmail !== undefined;
  const canMatchWorkerEmail = Boolean(workerEmail && workerEmail !== "unknown");
  await transaction`select link_authenticated_worker_identity()`;
  const rows = await transaction`
    select w.id, w.auth_user_id, w.email, w.workspace_role
    from workers w
    join dealers d on d.id = w.dealer_id
    where w.dealer_id = ${dealerId}
      and (
        w.auth_user_id = ${userId}
        or (
          ${canMatchWorkerEmail}
          and lower(w.email) = lower(${workerEmail ?? ""})
        )
      )
      and w.is_active = true
      and (
        (
          ${useCurrentSubscriptionFields}
          and d.subscription_status in ('trial', 'active')
          and (d.current_period_end is null or d.current_period_end > now())
        )
        or (
          ${!useCurrentSubscriptionFields}
          and d.is_active
          and d.subscription_status in ('trial', 'active')
          and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
            or (d.subscription_status = 'active' and d.current_period_end is null))
        )
      )
      and (
        (${allowedRoles.includes("OWNER")} and lower(w.workspace_role::text) = 'owner')
        or (${allowedRoles.includes("YARD_MANAGER")} and lower(w.workspace_role::text) in ('manager', 'yard_manager'))
        or (${allowedRoles.includes("SALESPERSON")} and lower(w.workspace_role::text) = 'salesperson')
        or (${allowedRoles.includes("BROKER")} and lower(w.workspace_role::text) = 'broker')
      )
    limit 1
  `;
  if (!rows[0])
    throw new Error("Unauthorized: active dealer membership required.");
  return rows[0] as {
    id: string;
    auth_user_id: string | null;
    email: string;
    workspace_role: WorkspaceRole;
  };
}

async function resolveCurrentDealerId(
  transaction: TransactionSql,
  userId: string,
  requestedDealerId?: string,
  allowedRoles: readonly WorkspaceRole[] = [],
  workerEmail?: string,
): Promise<string> {
  if (requestedDealerId) return requestedDealerId;

  const useCurrentSubscriptionFields = workerEmail !== undefined;
  const canMatchWorkerEmail = Boolean(workerEmail && workerEmail !== "unknown");
  const [membership] = await transaction<{ dealer_id: string }[]>`
    select w.dealer_id
    from workers w
    join dealers d on d.id = w.dealer_id
    where (
      w.auth_user_id = ${userId}
      or (
        ${canMatchWorkerEmail}
        and lower(w.email) = lower(${workerEmail ?? ""})
      )
    )
      and w.is_active = true
      and (
        (
          ${useCurrentSubscriptionFields}
          and d.subscription_status in ('trial', 'active')
          and (d.current_period_end is null or d.current_period_end > now())
        )
        or (
          ${!useCurrentSubscriptionFields}
          and d.is_active
          and d.subscription_status in ('trial', 'active')
          and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
            or (d.subscription_status = 'active' and d.current_period_end is null))
        )
      )
      and (
        (${allowedRoles.includes("OWNER")} and lower(w.workspace_role::text) = 'owner')
        or (${allowedRoles.includes("YARD_MANAGER")} and lower(w.workspace_role::text) in ('manager', 'yard_manager'))
        or (${allowedRoles.includes("SALESPERSON")} and lower(w.workspace_role::text) = 'salesperson')
        or (${allowedRoles.includes("BROKER")} and lower(w.workspace_role::text) = 'broker')
      )
    order by w.created_at asc
    limit 1
  `;
  if (!membership)
    throw new Error("No active yard worker account is linked to this sign-in.");
  return membership.dealer_id;
}

async function requireYardStage(
  transaction: TransactionSql,
  yardId: string,
  stageId: string,
) {
  const [stage] = await transaction<
    {
      id: string;
      is_public: boolean;
      name: string;
    }[]
  >`
    select id, is_public, name from yard_stages
    where id = ${stageId} and yard_id = ${yardId}
  `;
  if (!stage) throw new Error("Choose a valid inventory stage for this yard.");
  return stage;
}

async function assertUniqueStageName(
  transaction: TransactionSql,
  yardId: string,
  name: string,
  exceptStageId: string | null,
) {
  const [existing] = await transaction<{ id: string }[]>`
    select id from yard_stages
    where yard_id = ${yardId}
      and lower(btrim(name)) = lower(btrim(${name}))
      and (${exceptStageId}::uuid is null or id <> ${exceptStageId})
  `;
  if (existing) throw new Error("A stage with this name already exists.");
}

export const createCarWithImportCosts = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof createCarSchema>) =>
    createCarSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.brokerWholesalePrice > data.sellingPrice)
      throw new Error(
        "Wholesale price cannot exceed the retail listing price.",
      );
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await transaction`select link_authenticated_worker_identity()`;
      const [dealer] = await transaction<
        {
          dealer_id: string;
          worker_id: string | null;
          worker_email: string | null;
          workspace_role: "OWNER" | "YARD_MANAGER";
          plan_tier: PlanTier;
          scheduled_plan_tier: PlanTier | null;
          subscription_status: string;
          current_period_end: string | null;
        }[]
      >`
        select d.id as dealer_id, w.id as worker_id, w.email as worker_email,
          w.workspace_role, d.plan_tier, d.scheduled_plan_tier, d.subscription_status,
          d.current_period_end::text
        from workers w
        join dealers d on d.id = w.dealer_id
        where w.dealer_id = d.id
          and (
            w.auth_user_id = ${actor.userId}
            or (
              ${actor.workerEmail !== "unknown"}
              and lower(w.email) = lower(${actor.workerEmail})
            )
          )
          and lower(w.workspace_role::text) in ('owner', 'manager', 'yard_manager')
          and w.is_active = true
          and (${data.dealerId ?? null}::uuid is null or d.id = ${data.dealerId ?? null})
        order by (w.auth_user_id = ${actor.userId}) desc nulls last,
          (d.subscription_status in ('trial', 'active')
          and (d.current_period_end is null or d.current_period_end > now())) desc,
          w.created_at asc
        limit 1
      `;
      if (!dealer)
        throw new Error("Unauthorized: active dealer membership required.");
      const dealerId = dealer.dealer_id;
      const actorId = dealer.worker_id ?? actor.userId;
      const actorRole = dealer.workspace_role ?? "OWNER";
      const worker = {
        id: actorId,
        role: actorRole,
        email: dealer.worker_email ?? actor.workerEmail,
      };
      const currentPeriodIsValid =
        !dealer.current_period_end ||
        new Date(dealer.current_period_end) > new Date();
      if (
        !["active", "trial"].includes(dealer.subscription_status) ||
        !currentPeriodIsValid
      )
        throw new Error(
          dealer.workspace_role === "YARD_MANAGER"
            ? VEHICLE_SUBSCRIPTION_INACTIVE_CODE
            : "Dealer subscription is expired or inactive.",
        );

      const enforcedTier = dealer.scheduled_plan_tier ?? dealer.plan_tier;
      const plan = billingPlan(enforcedTier);
      const vehicleLimit = plan.maxActiveVehicles;
      if (data.videoUrl && !plan.allowVideoUrl)
        rejectPlanLimit(
          "Vehicle video links are available on Pro Yard and Enterprise.",
        );
      const stage = await requireYardStage(transaction, dealerId, data.stageId);
      const logbookFileId = data.logbookFileUrl
        ? logbookFileIdFromUrl(data.logbookFileUrl)
        : null;
      if (data.logbookFileUrl && !logbookFileId)
        throw new Error("Choose a valid logbook file.");
      if (logbookFileId) {
        const [file] = await transaction<{ id: string }[]>`
          select id from private_logbook_files
          where id = ${logbookFileId} and yard_id = ${dealerId}
        `;
        if (!file) throw new Error("Logbook file not found in this yard.");
      }
      if (vehicleLimit !== null && stage.name.toLowerCase() !== "sold") {
        const [inventory] = await transaction<{ count: number }[]>`
          select count(*)::integer as count from cars c
          join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
          where c.dealer_id = ${dealerId} and c.deleted_at is null
            and lower(s.name) <> 'sold'
            and not exists (select 1 from vehicle_sales vs where vs.car_id = c.id)
        `;
        if ((inventory?.count ?? 0) >= vehicleLimit)
          rejectPlanLimit(
            `Active vehicle limit (${vehicleLimit}/${vehicleLimit}) reached on ${plan.name}. Archive sold cars or upgrade to Pro Yard for unlimited inventory.`,
          );
      }

      const [car] = await transaction<{ id: string }[]>`
        insert into cars (
          dealer_id, brand, model, chassis_number, registration_number,
          selling_price, stage_id, is_published,
          year, mileage_km, engine_cc, transmission, fuel, color, body_type, drive,
          booking_deposit_ksh, eta_date, images, video_url, description, bay_location, source_country,
          source_seller, title_status, logbook_number, logbook_file_url,
          logbook_uploaded_at, import_entry_number,
          condition_grade, accident_history, service_history, inspection_notes
        ) values (
          ${dealerId}, ${data.brand}, ${data.model}, ${data.chassisNumber ?? null},
          ${data.registrationNumber ?? null},
          ${data.sellingPrice}, ${stage.id}, ${stage.is_public}, ${data.year}, ${data.mileageKm},
          ${data.engineCc ?? null}, ${data.transmission}, ${data.fuel},
          ${data.color ?? null}, ${data.bodyType ?? null}, ${data.drive ?? null},
          ${data.bookingDepositKsh}, ${data.etaDate ?? null}, ${data.images},
          ${data.videoUrl ?? null},
          ${data.description ?? null}, ${data.bayLocation ?? null}, ${data.sourceCountry ?? null},
          ${data.sourceSeller ?? null}, ${data.titleStatus ?? null},
          ${data.logbookNumber ?? null}, ${data.logbookFileUrl ?? null},
          case when ${data.logbookFileUrl ?? null}::text is null then null else now() end,
          ${data.importEntryNumber ?? null},
          ${data.conditionGrade ?? null}, ${data.accidentHistory ?? null},
          ${data.serviceHistory ?? null}, ${data.inspectionNotes ?? null}
        )
        returning id
      `;
      if (!car) throw new Error("Could not save vehicle.");

      const [cost] = await transaction<{ total_true_cost: string | number }[]>`
        insert into import_costs (
          car_id, dealer_id, cif_purchase_price, kra_import_duty, port_clearance_fees, flatbed_transport
        ) values (
          ${car.id}, ${dealerId}, ${data.cifPurchasePrice}, ${data.kraImportDuty},
          ${data.portClearanceFees}, ${data.flatbedTransport}
        )
        returning total_true_cost
      `;
      if (!cost) throw new Error("Could not save vehicle import costs.");
      const totalTrueCostKsh = Number(cost.total_true_cost);
      if (!Number.isSafeInteger(totalTrueCostKsh))
        throw new Error(
          "Calculated import cost is outside the safe KSh range.",
        );

      await transaction`
        insert into vehicle_trade_pricing (
          car_id, yard_id, wholesale_price, broker_commission_rate_percent
        ) values (
          ${car.id}, ${dealerId}, ${data.brokerWholesalePrice},
          ${data.brokerCommissionRatePercent}
        )
      `;

      return {
        carId: car.id,
        totalTrueCostKsh,
        createdBy: worker.email,
      };
    });
  });

export const updateDealerCar = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateCarSchema>) =>
    updateCarSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.brokerWholesalePrice > data.sellingPrice)
      throw new Error(
        "Wholesale price cannot exceed the retail listing price.",
      );
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
        const dealerId = await resolveCurrentDealerId(
          transaction,
          actor.userId,
          data.dealerId,
          ["OWNER", "YARD_MANAGER"],
          actor.workerEmail,
        );
      await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
        actor.workerEmail,
      );

      const [vehicleYard] = await transaction<{ dealer_id: string }[]>`
        select dealer_id from cars
        where id = ${data.carId} and deleted_at is null
      `;
      if (!vehicleYard || vehicleYard.dealer_id !== dealerId)
        throw new Error("Vehicle not found in your yard.");

      const [dealerPlan] = await transaction<
        { plan_tier: PlanTier; scheduled_plan_tier: PlanTier | null }[]
      >`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${dealerId}
      `;
      if (!dealerPlan) {
        console.error("[Vehicle Save] Yard not found", {
          incomingYardId: data.dealerId ?? dealerId,
          vehicleId: data.carId,
          userEmail: actor.workerEmail,
        });
        throw new Error("Yard not found.");
      }
      const plan = billingPlan(
        dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier,
      );
      if (data.videoUrl && !plan.allowVideoUrl) {
        const [existingCar] = await transaction<{ video_url: string | null }[]>`
          select video_url from cars
          where id = ${data.carId} and dealer_id = ${dealerId}
        `;
        if (existingCar?.video_url !== data.videoUrl)
          rejectPlanLimit(
            "Vehicle video links are available on Pro Yard and Enterprise.",
          );
      }

      const stage = await requireYardStage(transaction, dealerId, data.stageId);
      const logbookFileId = data.logbookFileUrl
        ? logbookFileIdFromUrl(data.logbookFileUrl)
        : null;
      if (data.logbookFileUrl && !logbookFileId)
        throw new Error("Choose a valid logbook file.");
      if (logbookFileId) {
        const [file] = await transaction<{ id: string }[]>`
          select id from private_logbook_files
          where id = ${logbookFileId} and yard_id = ${dealerId}
        `;
        if (!file) throw new Error("Logbook file not found in this yard.");
      }

      const [car] = await transaction<{ id: string }[]>`
        update cars
        set brand = ${data.brand},
          model = ${data.model},
          chassis_number = ${data.chassisNumber}::text,
          registration_number = ${data.registrationNumber}::text,
          selling_price = ${data.sellingPrice},
          stage_id = ${stage.id},
          is_published = ${stage.is_public},
          year = ${data.year},
          mileage_km = ${data.mileageKm},
          engine_cc = ${data.engineCc}::integer,
          transmission = ${data.transmission},
          fuel = ${data.fuel},
          color = ${data.color}::text,
          body_type = ${data.bodyType}::text,
          drive = ${data.drive}::text,
          booking_deposit_ksh = ${data.bookingDepositKsh},
          eta_date = ${data.etaDate}::date,
          images = ${data.images},
          video_url = ${data.videoUrl}::text,
          description = ${data.description}::text,
          bay_location = ${data.bayLocation}::text,
          source_country = ${data.sourceCountry}::text,
          source_seller = ${data.sourceSeller}::text,
          title_status = ${data.titleStatus}::text,
          logbook_number = ${data.logbookNumber}::text,
          logbook_file_url = ${data.logbookFileUrl}::text,
          logbook_uploaded_at = case
            when ${data.logbookFileUrl}::text is distinct from logbook_file_url
              then case when ${data.logbookFileUrl}::text is null then null else now() end
            else logbook_uploaded_at
          end,
          import_entry_number = ${data.importEntryNumber}::text,
          condition_grade = ${data.conditionGrade}::text,
          accident_history = ${data.accidentHistory}::text,
          service_history = ${data.serviceHistory}::text,
          inspection_notes = ${data.inspectionNotes}::text,
          updated_at = now()
        where id = ${data.carId}
          and dealer_id = ${dealerId}
          and deleted_at is null
          and not exists (
            select 1 from vehicle_sales vs where vs.car_id = cars.id
          )
        returning id
      `;
      if (!car)
        throw new Error(
          "Vehicle not found in your yard or it has already been sold.",
        );

      await transaction`
        update import_costs
        set cif_purchase_price = ${data.cifPurchasePrice},
          kra_import_duty = ${data.kraImportDuty},
          port_clearance_fees = ${data.portClearanceFees},
          flatbed_transport = ${data.flatbedTransport},
          updated_at = now()
        where car_id = ${car.id} and dealer_id = ${dealerId}
      `;
      await transaction`
        update vehicle_trade_pricing
        set wholesale_price = ${data.brokerWholesalePrice},
          broker_commission_rate_percent = ${data.brokerCommissionRatePercent},
          updated_at = now()
        where car_id = ${car.id} and yard_id = ${dealerId}
      `;

      return { carId: car.id };
    });
  });

async function ownerYardId(
  transaction: TransactionSql,
  userId: string,
): Promise<string> {
  const yardId = await resolveCurrentDealerId(transaction, userId, undefined, [
    "OWNER",
  ]);
  await assertDealerWorker(transaction, yardId, userId, ["OWNER"]);
  return yardId;
}

export const createYardStage = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof createYardStageSchema>) =>
    createYardStageSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      await assertUniqueStageName(transaction, yardId, data.name, null);
      const [stage] = await transaction<{ id: string }[]>`
        insert into yard_stages (yard_id, name, position, is_public, is_available)
        select ${yardId}, ${data.name},
          coalesce(max(position), 0) + 1, ${data.isPublic}, ${data.isAvailable}
        from yard_stages where yard_id = ${yardId}
        returning id
      `;
      if (!stage) throw new Error("Could not save the stage.");
      return { stageId: stage.id };
    });
  });

export const updateCustomerDepositSettings = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof customerDepositSettingsSchema>) =>
    customerDepositSettingsSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      await transaction`
        update dealers
        set deposit_enabled = ${data.depositEnabled},
          deposit_amount_kes = ${data.depositAmountKsh},
          payment_method = ${data.paymentMethod},
          payment_number = ${data.paymentNumber},
          payment_account = ${data.paymentAccount},
          payment_account_name = ${data.paymentAccountName},
          whatsapp_phone = ${data.whatsappPhone},
          updated_at = now()
        where id = ${yardId}
      `;
      return { yardId };
    });
  });

export const updateYardCustomDomain = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof customDomainSchema>) =>
    customDomainSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      const [dealer] = await transaction<
        { plan_tier: PlanTier; scheduled_plan_tier: PlanTier | null }[]
      >`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${yardId} for update
      `;
      if (!dealer) throw new Error("Yard not found.");
      const plan = billingPlan(dealer.scheduled_plan_tier ?? dealer.plan_tier);
      if (data.customDomain && !plan.allowCustomDomain)
        rejectPlanLimit("Custom domains are available on Enterprise.");

      await transaction`
        update dealers
        set custom_domain = ${data.customDomain},
          custom_domain_verified = case
            when custom_domain is distinct from ${data.customDomain} then false
            else custom_domain_verified
          end,
          updated_at = now()
        where id = ${yardId}
      `;
      return { yardId, customDomain: data.customDomain };
    });
  });

export const updateYardBranding = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof yardBrandingSchema>) =>
    yardBrandingSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      const [dealer] = await transaction<
        { plan_tier: PlanTier; scheduled_plan_tier: PlanTier | null }[]
      >`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${yardId} for update
      `;
      if (!dealer) throw new Error("Yard not found.");
      const tier = dealer.scheduled_plan_tier ?? dealer.plan_tier;
      if (tier !== "enterprise")
        rejectPlanLimit("White-label branding is available on Enterprise.");

      await transaction`
        update dealers
        set logo_url = ${data.logoUrl},
          hero_bg_url = ${data.heroBgUrl},
          brand_color = ${data.brandColor},
          hero_tagline = ${data.heroTagline},
          about_story = ${data.aboutStory},
          physical_address = ${data.physicalAddress},
          dealership_terms = ${data.dealershipTerms},
          whatsapp_phone = ${data.whatsappPhone},
          instagram_url = ${data.instagramUrl},
          tiktok_url = ${data.tiktokUrl},
          testimonials_json = ${JSON.stringify(data.testimonialsJson)}::jsonb,
          faqs_json = ${JSON.stringify(data.faqsJson)}::jsonb,
          updated_at = now()
        where id = ${yardId}
      `;
      return {
        yardId,
        logoUrl: data.logoUrl,
        heroBgUrl: data.heroBgUrl,
        brandColor: data.brandColor,
        heroTagline: data.heroTagline,
        aboutStory: data.aboutStory,
        physicalAddress: data.physicalAddress,
        dealershipTerms: data.dealershipTerms,
        whatsappPhone: data.whatsappPhone,
        instagramUrl: data.instagramUrl,
        tiktokUrl: data.tiktokUrl,
        testimonialsJson: data.testimonialsJson,
        faqsJson: data.faqsJson,
      };
    });
  });

  export const completeEnterpriseSetup = createServerFn({ method: "POST" })
    .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
    .inputValidator((input: z.input<typeof enterpriseSetupSchema>) =>
      enterpriseSetupSchema.parse(input),
    )
    .handler(async ({ data, context }) => {
      const actor = principal(context);
      return withRailwayTransaction(actor, async (transaction) => {
        const dealerId = await resolveCurrentDealerId(
          transaction,
          actor.userId,
          undefined,
          ["OWNER", "YARD_MANAGER"],
        );
        await assertDealerWorker(transaction, dealerId, actor.userId, [
          "OWNER",
          "YARD_MANAGER",
        ]);
        const [dealer] = await transaction<{ plan_tier: PlanTier }[]>`
          select plan_tier from dealers where id = ${dealerId} for update
        `;
        if (!dealer || dealer.plan_tier !== "enterprise")
          throw new Error("Enterprise setup is only available for Enterprise yards.");

        await transaction`
          update dealers set
            logo_url = ${data.logoUrl},
            hero_bg_url = ${data.heroBgUrl},
            brand_color = ${data.brandColor},
            hero_tagline = ${data.heroTagline},
            about_story = ${data.aboutStory},
            physical_address = ${data.physicalAddress},
            dealership_terms = ${data.dealershipTerms},
            whatsapp_phone = ${data.whatsappPhone},
            instagram_url = ${data.instagramUrl},
            tiktok_url = ${data.tiktokUrl},
            enterprise_setup_completed = true,
            updated_at = now()
          where id = ${dealerId}
        `;
        return { dealerId, enterpriseSetupCompleted: true };
      });
    });

export const updateYardStage = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateYardStageSchema>) =>
    updateYardStageSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      await requireYardStage(transaction, yardId, data.stageId);
      await assertUniqueStageName(transaction, yardId, data.name, data.stageId);
      await transaction`
        update yard_stages
        set name = ${data.name}, is_public = ${data.isPublic},
          is_available = ${data.isAvailable}
        where id = ${data.stageId} and yard_id = ${yardId}
      `;
      // Cars follow their stage's marketplace visibility.
      await transaction`
        update cars
        set is_published = ${data.isPublic}, updated_at = now()
        where stage_id = ${data.stageId}
          and dealer_id = ${yardId}
          and deleted_at is null
          and not exists (select 1 from vehicle_sales vs where vs.car_id = cars.id)
      `;
      return { stageId: data.stageId };
    });
  });

export const moveYardStage = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof moveYardStageSchema>) =>
    moveYardStageSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      const stages = await transaction<{ id: string }[]>`
        select id from yard_stages where yard_id = ${yardId}
        order by position, created_at, id for update
      `;
      const ordered = stages.map((stage) => stage.id);
      const index = ordered.indexOf(data.stageId);
      if (index < 0) throw new Error("Stage not found in your yard.");
      const target = data.direction === "up" ? index - 1 : index + 1;
      const moved = ordered[index];
      const displaced = ordered[target];
      if (moved !== undefined && displaced !== undefined) {
        ordered[index] = displaced;
        ordered[target] = moved;
      }
      for (const [position, id] of ordered.entries()) {
        await transaction`
          update yard_stages set position = ${position + 1}
          where id = ${id} and yard_id = ${yardId}
        `;
      }
      return { moved: true };
    });
  });

export const deleteYardStage = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof deleteYardStageSchema>) =>
    deleteYardStageSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await ownerYardId(transaction, actor.userId);
      if (data.stageId === data.moveCarsToStageId)
        throw new Error("Choose a different stage to move the cars to.");
      await requireYardStage(transaction, yardId, data.stageId);
      const target = await requireYardStage(
        transaction,
        yardId,
        data.moveCarsToStageId,
      );
      await transaction`
        update cars
        set stage_id = ${target.id},
          is_published = case
            when deleted_at is null
              and not exists (select 1 from vehicle_sales vs where vs.car_id = cars.id)
            then ${target.is_public}
            else is_published
          end,
          updated_at = now()
        where stage_id = ${data.stageId} and dealer_id = ${yardId}
      `;
      await transaction`
        delete from yard_stages where id = ${data.stageId} and yard_id = ${yardId}
      `;
      return { deleted: true };
    });
  });

export const moveVehicleStage = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof moveVehicleStageSchema>) =>
    moveVehicleStageSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
        actor.workerEmail,
      );
      await assertDealerWorker(
        transaction,
        yardId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
        actor.workerEmail,
      );
      const stage = await requireYardStage(transaction, yardId, data.stageId);
      const [car] = await transaction<{ id: string }[]>`
        update cars
        set stage_id = ${stage.id}, is_published = ${stage.is_public},
          updated_at = now()
        where id = ${data.carId}
          and dealer_id = ${yardId}
          and deleted_at is null
          and not exists (select 1 from vehicle_sales vs where vs.car_id = cars.id)
        returning id
      `;
      if (!car)
        throw new Error(
          "Vehicle not found in your yard or it has already been sold.",
        );
      return { carId: car.id };
    });
  });

export const deleteDealerVehicle = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof deleteVehicleSchema>) =>
    deleteVehicleSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const yardId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
        actor.workerEmail,
      );
      await assertDealerWorker(
        transaction,
        yardId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
        actor.workerEmail,
      );
      // Soft delete: completed sales, commissions and deposits keep their vehicle record.
      const [car] = await transaction<{ id: string }[]>`
        update cars
        set deleted_at = now(), is_published = false, updated_at = now()
        where id = ${data.carId}
          and dealer_id = ${yardId}
          and deleted_at is null
        returning id
      `;
      if (!car) throw new Error("Vehicle not found in your yard.");
      return { carId: car.id };
    });
  });

export const deleteVehicleImageUploads = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof deleteVehicleImageUploadsSchema>) =>
    deleteVehicleImageUploadsSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.imageIds.length === 0) return { deleted: 0 };

    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER", "SALESPERSON"],
        actor.workerEmail,
      );
      await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
        actor.workerEmail,
      );

      const removed = await transaction<{ id: string }[]>`
        delete from vehicle_images
        where id in ${transaction(data.imageIds)} and yard_id = ${dealerId}
        returning id
      `;
      return { deleted: removed.length };
    });
  });

export const getBrokerDashboard = createServerFn({ method: "GET" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof getBrokerDashboardSchema>) =>
    getBrokerDashboardSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        data.yardId,
        ["BROKER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["BROKER"],
      );
      const [yard] = await transaction<
        {
          id: string;
          slug: string;
          name: string;
          plan_tier: PlanTier;
          scheduled_plan_tier: PlanTier | null;
          logo_url: string | null;
          brand_color: string;
        }[]
      >`
        select id, slug, showroom_name as name, plan_tier,
          scheduled_plan_tier, logo_url, brand_color
        from dealers where id = ${dealerId}
      `;
      if (!yard) throw new Error("The assigned car yard could not be found.");
      const effectiveTier = yard.scheduled_plan_tier ?? yard.plan_tier;
      const yards = await transaction<
        { id: string; slug: string; name: string }[]
      >`
        select d.id, d.slug, d.showroom_name as name
        from workers w
        join dealers d on d.id = w.dealer_id
        where w.auth_user_id = ${actor.userId}
          and w.is_active
          and w.workspace_role = 'BROKER'
          and d.is_active
          and d.subscription_status in ('trial', 'active')
          and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
            or (d.subscription_status = 'active' and d.current_period_end is null))
        order by d.showroom_name, d.slug
      `;

      const cars = await transaction<
        {
          id: string;
          brand: string;
          model: string;
          year: number;
          selling_price: string;
          stage_name: string;
          is_available: boolean;
          mileage_km: number;
          transmission: string;
          fuel: string;
          eta_date: string | null;
          images: string[];
          is_reserved: boolean;
          sold_at: string | null;
          wholesale_price: string;
          broker_commission_rate_percent: string | null;
        }[]
      >`
          select c.id, c.brand, c.model, c.year, c.selling_price::text,
            s.name as stage_name, s.is_available, c.mileage_km,
            c.transmission, c.fuel, c.eta_date::text, c.images,
            exists (
              select 1 from yard_held_car_ids(c.dealer_id) as held(car_id)
              where held.car_id = c.id
            ) as is_reserved,
            vs.sold_at::text,
            tp.wholesale_price::text,
            tp.broker_commission_rate_percent::text
          from cars c
          join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
          join vehicle_trade_pricing tp on tp.car_id = c.id and tp.yard_id = c.dealer_id
          left join vehicle_sales vs on vs.car_id = c.id
          where c.dealer_id = ${dealerId}
            and tp.wholesale_price > 0
            and (
              (c.is_published and not car_is_sold(c.id))
              or (vs.sold_at is not null and vs.sold_at >= now() - interval '7 days')
            )
          order by vs.sold_at desc nulls last, c.created_at desc
          limit 100
        `;

      const leads = await transaction<
        {
          id: string;
          car_id: string;
          customer_name: string;
          customer_phone: string;
          status:
            | "NEW"
            | "CONTACTED"
            | "VIEWING_SCHEDULED"
            | "NEGOTIATING"
            | "SOLD"
            | "LOST";
          created_at: string;
          brand: string;
          model: string;
          year: number;
          test_drive_status: string | null;
          test_drive_note: string | null;
          test_drive_scheduled_at: string | null;
          test_drive_completed_at: string | null;
        }[]
      >`
          select l.id, l.car_id, l.customer_name, l.customer_phone, l.status,
            l.created_at::text, c.brand, c.model, c.year,
            l.test_drive_status, l.test_drive_note,
            l.test_drive_scheduled_at::text, l.test_drive_completed_at::text
          from (
            select id, car_id, customer_name, customer_phone, status, created_at,
              test_drive_status, test_drive_note,
              test_drive_scheduled_at, test_drive_completed_at
            from broker_leads
            where salesperson_worker_id = ${worker.id}
            union all
            select d.id, d.car_id, d.client_name, d.client_phone,
              case d.status
                when 'PENDING' then 'NEW'
                when 'DEPOSIT_VERIFIED' then 'CONTACTED'
                when 'COMPLETED' then 'SOLD'
                else 'LOST'
              end,
              d.created_at,
              null::text, null::text, null::timestamptz, null::timestamptz
            from vehicle_deals d
            where d.broker_worker_id = ${worker.id}
              and d.source = 'broker'
          ) l
          join cars c on c.id = l.car_id
          order by l.created_at desc
          limit 100
        `;

      const commissions = await transaction<
        {
          id: string;
          final_sale_price: string;
          commission_rate_percent: string;
          commission_amount: string;
          sold_at: string;
          broker_commission_paid_at: string | null;
          brand: string;
          model: string;
          year: number;
        }[]
      >`
          select vs.id, vs.final_sale_price::text, vs.commission_rate_percent::text,
            vs.commission_amount::text, vs.sold_at::text,
            vs.broker_commission_paid_at::text, c.brand, c.model, c.year
          from vehicle_sales vs
          join cars c on c.id = vs.car_id
          where vs.broker_worker_id = ${worker.id}
          order by vs.sold_at desc
          limit 100
        `;

      const [activeLeadCount] = await transaction<{ count: string }[]>`
          select (
            (select count(*) from broker_leads
              where salesperson_worker_id = ${worker.id}
                and status in ('NEW', 'CONTACTED'))
            +
            (select count(*) from vehicle_deals
              where broker_worker_id = ${worker.id}
                and source = 'broker'
                and status in ('PENDING', 'DEPOSIT_VERIFIED'))
          )::text as count
        `;
      if (!activeLeadCount)
        throw new Error("Could not calculate active broker leads.");

      const referralActivity = await transaction<
        {
          id: string;
          activity_type: "visit" | "viewing" | "deposit" | "whatsapp";
          customer_name: string | null;
          customer_phone: string | null;
          created_at: string;
          brand: string | null;
          model: string | null;
          year: number | null;
        }[]
      >`
        select a.id, a.activity_type, a.customer_name, a.customer_phone,
          a.created_at::text, c.brand, c.model, c.year
        from broker_referral_activity a
        left join cars c on c.id = a.car_id and c.dealer_id = a.yard_id
        where a.broker_worker_id = ${worker.id}
          and a.yard_id = ${dealerId}
        order by a.created_at desc
        limit 50
      `;

      const [earned] = await transaction<{ commission_earned: string }[]>`
          select coalesce(sum(commission_amount), 0)::text as commission_earned
          from vehicle_sales
          where broker_worker_id = ${worker.id}
        `;
      if (!earned) throw new Error("Could not calculate broker commissions.");

      return {
        brokerWorkerId: worker.id,
        dealerId,
        yardSlug: yard.slug,
        yardName: yard.name,
        planTier: effectiveTier,
        logoUrl: yard.logo_url,
        brandColor: yard.brand_color,
        yards,
        cars,
        leads,
        referralActivity,
        commissions,
        commissionEarnedKsh: earned.commission_earned,
        activeLeadCount: Number(activeLeadCount.count),
        referralActivityCount: referralActivity.length,
      };
    });
  });

export const submitBrokerLead = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof submitBrokerLeadSchema>) =>
    submitBrokerLeadSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        data.yardId,
        ["BROKER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["BROKER"],
      );
      let deal: { id: string } | undefined;
      try {
        [deal] = await transaction<{ id: string }[]>`
          insert into vehicle_deals (
            yard_id, car_id, salesperson_worker_id, broker_worker_id,
            client_name, client_phone, agreed_price, payment_method, source
          )
          select c.dealer_id, c.id, null, ${worker.id}, ${data.customerName},
            ${data.customerPhone}, null, null, 'broker'
          from cars c
          join vehicle_trade_pricing tp
            on tp.car_id = c.id and tp.yard_id = c.dealer_id
          where c.id = ${data.carId}
            and tp.wholesale_price > 0
            and c.dealer_id = ${dealerId}
            and c.is_published
            and c.deleted_at is null
            and not exists (
              select 1 from vehicle_sales vs where vs.car_id = c.id
            )
          returning id
        `;
      } catch (error) {
        if ((error as { code?: string }).code === "23505")
          throw new Error(
            "This vehicle already has a lead or deal waiting for the yard.",
          );
        throw error;
      }
      if (!deal)
        throw new Error(
          "Vehicle not found, not broker-enabled, or no longer available.",
        );
      return { leadId: deal.id, dealId: deal.id };
    });
  });

export const updateBrokerLeadStatus = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateBrokerLeadStatusSchema>) =>
    updateBrokerLeadStatusSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      await assertDealerWorker(transaction, dealerId, actor.userId, [
        "OWNER",
        "YARD_MANAGER",
      ]);
      const [lead] = await transaction<{ id: string }[]>`
        update broker_leads
        set status = ${data.status}
        where id = ${data.leadId} and yard_id = ${dealerId}
        returning id
      `;
      if (!lead)
        throw new Error("Lead not found or no longer belongs to this yard.");
      return { leadId: lead.id, status: data.status };
    });
  });

async function insertCompletedSale(
  transaction: TransactionSql,
  input: {
    dealerId: string;
    recordedByWorkerId: string;
    carId: string;
    brokerWorkerId: string | null;
    salespersonWorkerId: string | null;
    finalSalePrice: number;
    allowPreOrder: boolean;
    buyerId: string | null;
  },
) {
  const [target] = await transaction<{ is_available: boolean }[]>`
    select s.is_available
    from cars c
    join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
    where c.id = ${input.carId} and c.dealer_id = ${input.dealerId}
      and c.deleted_at is null
  `;
  if (!target)
    throw new Error(
      "Vehicle not found or a completed sale is already recorded.",
    );
  if (!target.is_available && !input.allowPreOrder)
    throw new Error(
      "This vehicle has not reached the yard yet. Confirm it as a pre-order sale to record it.",
    );

  const [sale] = await transaction<
    {
      id: string;
      commission_amount: string;
      commission_rate_percent: string;
    }[]
  >`
    insert into vehicle_sales (
      yard_id, car_id, broker_worker_id, salesperson_worker_id,
      recorded_by_worker_id, final_sale_price
    )
    select c.dealer_id, c.id, ${input.brokerWorkerId},
      ${input.salespersonWorkerId}, ${input.recordedByWorkerId},
      ${input.finalSalePrice}
    from cars c
    where c.id = ${input.carId}
      and c.dealer_id = ${input.dealerId}
      and c.deleted_at is null
      and not exists (
        select 1 from vehicle_sales existing where existing.car_id = c.id
      )
    returning id, commission_amount::text, commission_rate_percent::text
  `;
  if (!sale)
    throw new Error(
      "Vehicle not found or a completed sale is already recorded.",
    );

  const [car] = await transaction<{ id: string }[]>`
    update cars
    set is_published = false, updated_at = now()
    where id = ${input.carId} and dealer_id = ${input.dealerId}
    returning id
  `;
  if (!car) throw new Error("Could not mark the sold vehicle unavailable.");

  if (input.buyerId) {
    const [buyer] = await transaction<{ id: string }[]>`
      update yard_buyers
      set status = 'converted_to_sale',
        converted_sale_id = ${sale.id}
      where id = ${input.buyerId}
        and yard_id = ${input.dealerId}
        and status = 'approved'
      returning id
    `;
    if (!buyer)
      throw new Error(
        "The selected buyer is not approved or does not belong to this yard.",
      );
  }

  return {
    saleId: sale.id,
    commissionAmountKsh: Number(sale.commission_amount),
    commissionRatePercent: Number(sale.commission_rate_percent),
  };
}

export const recordCompletedVehicleSale = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof recordVehicleSaleSchema>) =>
    recordVehicleSaleSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      return insertCompletedSale(transaction, {
        dealerId,
        recordedByWorkerId: worker.id,
        carId: data.carId,
        brokerWorkerId: data.brokerWorkerId,
        salespersonWorkerId: data.salespersonWorkerId,
        finalSalePrice: data.finalSalePrice,
        allowPreOrder: data.allowPreOrder,
        buyerId: data.buyerId,
      });
    });
  });

export const registerYardBuyer = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof buyerRegistrationSchema>) =>
    buyerRegistrationSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      const [buyer] = await transaction<{ id: string }[]>`
        insert into yard_buyers (
          yard_id, full_name, phone, email, national_id_or_passport, kra_pin,
          interested_vehicle_id, budget_ksh, payment_method, status,
          registered_by_source, assigned_staff_id, notes,
          approved_by_user_id, approved_at
        )
        select ${dealerId}, ${data.fullName}, ${data.phone},
          ${data.email ?? null}, ${data.nationalIdOrPassport},
          ${data.kraPin ?? null}, ${data.interestedVehicleId},
          ${data.budgetKsh}, ${data.paymentMethod}, 'approved', 'staff',
          ${worker.id}, ${data.notes}, ${actor.userId}, now()
        where ${data.interestedVehicleId}::uuid is null
          or exists (
            select 1
            from cars c
            join yard_stages s
              on s.id = c.stage_id and s.yard_id = c.dealer_id
            where c.id = ${data.interestedVehicleId}::uuid
              and c.dealer_id = ${dealerId}
              and c.is_published
              and c.deleted_at is null
              and s.is_available
              and not exists (
                select 1 from vehicle_sales vs where vs.car_id = c.id
              )
          )
        returning id
      `;
      if (!buyer) throw new Error("Could not register the buyer.");
      return { buyerId: buyer.id };
    });
  });

export const approveYardBuyer = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof buyerActionSchema>) =>
    buyerActionSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      const [buyer] = await transaction<{ id: string }[]>`
        update yard_buyers
        set status = 'approved',
          assigned_staff_id = ${worker.id},
          approved_by_user_id = ${actor.userId},
          approved_at = now()
        where id = ${data.buyerId}
          and yard_id = ${dealerId}
          and status = 'pending_approval'
        returning id
      `;
      if (!buyer)
        throw new Error("Buyer not found or is no longer pending approval.");
      return { buyerId: buyer.id };
    });
  });

export const deleteYardBuyer = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof buyerActionSchema>) =>
    buyerActionSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      await assertDealerWorker(transaction, dealerId, actor.userId, [
        "OWNER",
        "YARD_MANAGER",
      ]);
      const [buyer] = await transaction<{ id: string }[]>`
        delete from yard_buyers
        where id = ${data.buyerId}
          and yard_id = ${dealerId}
          and status = 'pending_approval'
        returning id
      `;
      if (!buyer)
        throw new Error("Buyer not found or is no longer pending approval.");
      return { buyerId: buyer.id };
    });
  });
export const getSalespersonDashboard = createServerFn({ method: "GET" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof getSalespersonDashboardSchema>) =>
    getSalespersonDashboardSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        data.yardId,
        ["SALESPERSON"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["SALESPERSON"],
      );

      const [dealer] = await transaction<
        {
          showroom_name: string;
          slug: string;
          plan_tier: PlanTier;
          scheduled_plan_tier: PlanTier | null;
          logo_url: string | null;
          brand_color: string;
        }[]
      >`
        select showroom_name, slug, plan_tier, scheduled_plan_tier,
          logo_url, brand_color
        from dealers where id = ${dealerId}
      `;
      if (!dealer) throw new Error("The assigned car yard could not be found.");
      const [self] = await transaction<
        { full_name: string; commission_rate_percent: string }[]
      >`
        select full_name, commission_rate_percent::text
        from workers where id = ${worker.id}
      `;
      if (!self) throw new Error("Your worker account could not be found.");

      // Selling-side fields only: no import costs, wholesale pricing or chassis data.
      const cars = await transaction<
        {
          id: string;
          brand: string;
          model: string;
          year: number;
          selling_price: string;
          mileage_km: number;
          engine_cc: number | null;
          transmission: string;
          fuel: string;
          color: string | null;
          body_type: string | null;
          drive: string | null;
          bay_location: string | null;
          eta_date: string | null;
          image: string | null;
          stage_name: string;
          is_available: boolean;
        }[]
      >`
        select c.id, c.brand, c.model, c.year, c.selling_price::text,
          c.mileage_km, c.engine_cc, c.transmission, c.fuel, c.color,
          c.body_type, c.drive, c.bay_location, c.eta_date::text,
          c.images[1] as image, s.name as stage_name, s.is_available
        from cars c
        join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
        where c.dealer_id = ${dealerId}
          and c.deleted_at is null
          and s.is_public
          and not car_is_sold(c.id)
        order by s.is_available desc, s.position, c.created_at desc
        limit 200
      `;
      const held = await transaction<{ car_id: string }[]>`
        select yard_held_car_ids(${dealerId}) as car_id
      `;
      const brokers = await transaction<{ id: string; full_name: string }[]>`
        select id, full_name from workers
        where dealer_id = ${dealerId} and workspace_role = 'BROKER' and is_active
        order by full_name
      `;

      const deals = await transaction<
        {
          id: string;
          client_name: string;
          client_phone: string;
          agreed_price: string;
          payment_method: DealPaymentMethod;
          status: DealStatus;
          rejection_reason: string | null;
          created_at: string;
          brand: string;
          model: string;
          year: number;
          broker_name: string | null;
        }[]
      >`
        select d.id, d.client_name, d.client_phone, d.agreed_price::text,
          d.payment_method, d.status, d.rejection_reason, d.created_at::text,
          c.brand, c.model, c.year, b.full_name as broker_name
        from vehicle_deals d
        join cars c on c.id = d.car_id
        left join workers b on b.id = d.broker_worker_id
        where d.salesperson_worker_id = ${worker.id}
        order by d.created_at desc
        limit 100
      `;
      const leads = await transaction<
        {
          id: string;
          client_name: string;
          client_phone: string | null;
          note: string | null;
          status: LeadStatus;
          car_id: string | null;
          created_at: string;
          brand: string | null;
          model: string | null;
          year: number | null;
        }[]
      >`
        select l.id, l.client_name, l.client_phone, l.note, l.status, l.car_id,
          l.created_at::text, c.brand, c.model, c.year
        from walk_in_leads l
        left join cars c on c.id = l.car_id
        where l.salesperson_worker_id = ${worker.id}
        order by l.created_at desc
        limit 100
      `;

      // Strictly this salesperson's own sales; broker commission is not shown to them.
      const sales = await transaction<
        {
          id: string;
          final_sale_price: string;
          salesperson_commission_rate_percent: string;
          salesperson_commission_amount: string;
          salesperson_commission_paid_at: string | null;
          sold_at: string;
          brand: string;
          model: string;
          year: number;
          broker_name: string | null;
        }[]
      >`
        select vs.id, vs.final_sale_price::text,
          vs.salesperson_commission_rate_percent::text,
          vs.salesperson_commission_amount::text,
          vs.salesperson_commission_paid_at::text, vs.sold_at::text,
          c.brand, c.model, c.year, b.full_name as broker_name
        from vehicle_sales vs
        join cars c on c.id = vs.car_id
        left join workers b on b.id = vs.broker_worker_id
        where vs.salesperson_worker_id = ${worker.id}
        order by vs.sold_at desc
        limit 200
      `;
      const [totals] = await transaction<
        { units: string; earned: string; pending: string }[]
      >`
        select count(*)::text as units,
          coalesce(sum(salesperson_commission_amount), 0)::text as earned,
          coalesce(sum(salesperson_commission_amount) filter (
            where salesperson_commission_paid_at is null
          ), 0)::text as pending
        from vehicle_sales
        where salesperson_worker_id = ${worker.id}
      `;
      if (!totals) throw new Error("Could not calculate your sales summary.");

      const viewingRequests = await transaction<
        {
          id: string;
          vehicle_id: string;
          customer_name: string;
          customer_phone: string;
          status: "pending" | "accepted" | "rejected";
          preferred_date: string | null;
          note: string | null;
          confirmed_note: string | null;
          test_drive_status: string;
          test_drive_note: string | null;
          test_drive_scheduled_at: string | null;
          test_drive_completed_at: string | null;
          created_at: string;
          brand: string;
          model: string;
          year: number;
        }[]
      >`
        select b.id, b.vehicle_id, b.customer_name, b.customer_phone,
          b.status, b.preferred_date::text, b.note, b.confirmed_note,
          b.test_drive_status, b.test_drive_note,
          b.test_drive_scheduled_at::text, b.test_drive_completed_at::text,
          b.created_at::text, c.brand, c.model, c.year
        from booking_deposits b
        join cars c on c.id = b.vehicle_id and c.dealer_id = b.dealer_id
        where b.dealer_id = ${dealerId}
          and (b.salesperson_worker_id = ${worker.id} or b.salesperson_worker_id is null)
          and b.status != 'rejected'
        order by b.created_at desc
        limit 100
      `;

      const stages = await transaction<
        { id: string; name: string; is_available: boolean }[]
      >`
        select id, name, is_available from yard_stages
        where yard_id = ${dealerId} and is_public
        order by position, created_at, id
      `;

      return {
        dealerId,
        workerId: worker.id,
        fullName: self.full_name,
        commissionRatePercent: Number(self.commission_rate_percent),
        yardName: dealer.showroom_name,
        yardSlug: dealer.slug,
        planTier: dealer.scheduled_plan_tier ?? dealer.plan_tier,
        logoUrl: dealer.logo_url,
        brandColor: dealer.brand_color,
        stages: [...stages],
        cars: [...cars],
        heldCarIds: held.map((row) => row.car_id),
        brokers: [...brokers],
        deals: [...deals],
        leads: [...leads],
        viewingRequests: [...viewingRequests],
        sales: [...sales],
        summary: {
          unitsSold: Number(totals.units),
          commissionEarnedKsh: Number(totals.earned),
          pendingPayoutKsh: Number(totals.pending),
        },
      };
    });
  });

export const submitVehicleDeal = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof submitDealSchema>) =>
    submitDealSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["SALESPERSON"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["SALESPERSON"],
      );
      const [car] = await transaction<{ id: string }[]>`
        select c.id
        from cars c
        join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
        where c.id = ${data.carId} and c.dealer_id = ${dealerId}
          and c.deleted_at is null and s.is_public
          and not car_is_sold(c.id)
      `;
      if (!car)
        throw new Error("Vehicle not found or no longer available to sell.");

      let deal: { id: string } | undefined;
      try {
        [deal] = await transaction<{ id: string }[]>`
          insert into vehicle_deals (
            yard_id, car_id, salesperson_worker_id, broker_worker_id,
            client_name, client_phone, agreed_price, payment_method, note
          ) values (
            ${dealerId}, ${data.carId}, ${worker.id}, ${data.brokerWorkerId},
            ${data.clientName}, ${data.clientPhone}, ${data.agreedPrice},
            ${data.paymentMethod}, ${data.note}
          )
          returning id
        `;
      } catch (error) {
        if ((error as { code?: string }).code === "23505")
          throw new Error(
            "This vehicle already has a deal waiting for manager approval.",
          );
        throw error;
      }
      if (!deal) throw new Error("Could not submit the deal.");

      if (data.leadId)
        await transaction`
          update walk_in_leads
          set status = 'CONVERTED', updated_at = now()
          where id = ${data.leadId} and salesperson_worker_id = ${worker.id}
        `;
      return { dealId: deal.id };
    });
  });

export const createWalkInLead = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof createLeadSchema>) =>
    createLeadSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["SALESPERSON"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["SALESPERSON"],
      );
      const [lead] = await transaction<{ id: string }[]>`
        insert into walk_in_leads (
          yard_id, salesperson_worker_id, client_name, client_phone, car_id, note
        ) values (
          ${dealerId}, ${worker.id}, ${data.clientName}, ${data.clientPhone},
          ${data.carId}, ${data.note}
        )
        returning id
      `;
      if (!lead) throw new Error("Could not save the lead.");
      return { leadId: lead.id };
    });
  });

export const updateWalkInLeadStatus = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateLeadSchema>) =>
    updateLeadSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["SALESPERSON"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["SALESPERSON"],
      );
      const [lead] = await transaction<{ id: string }[]>`
        update walk_in_leads
        set status = ${data.status}, updated_at = now()
        where id = ${data.leadId} and salesperson_worker_id = ${worker.id}
        returning id
      `;
      if (!lead) throw new Error("Lead not found.");
      return { leadId: lead.id };
    });
  });

export const reviewVehicleDeal = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof reviewDealSchema>) =>
    reviewDealSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      const [deal] = await transaction<
        {
          id: string;
          car_id: string;
          status: DealStatus;
          agreed_price: string | null;
          source: "broker" | "salesperson";
          salesperson_worker_id: string | null;
          broker_worker_id: string | null;
        }[]
      >`
        select id, car_id, status, agreed_price::text, source,
          salesperson_worker_id, broker_worker_id
        from vehicle_deals
        where id = ${data.dealId} and yard_id = ${dealerId}
          and status in ('PENDING', 'DEPOSIT_VERIFIED')
        for update
      `;
      if (!deal)
        throw new Error("This deal was not found or has already been decided.");

      if (data.action === "verify_deposit") {
        if (deal.status !== "PENDING")
          throw new Error("The deposit has already been verified.");
        await transaction`
          update vehicle_deals
          set status = 'DEPOSIT_VERIFIED', decided_by_worker_id = ${reviewer.id}
          where id = ${deal.id}
        `;
        return { dealId: deal.id, status: "DEPOSIT_VERIFIED" as const };
      }

      if (data.action === "reject") {
        await transaction`
          update vehicle_deals
          set status = 'REJECTED', rejection_reason = ${data.reason},
            decided_by_worker_id = ${reviewer.id}, decided_at = now()
          where id = ${deal.id}
        `;
        return { dealId: deal.id, status: "REJECTED" as const };
      }

      const finalSalePrice = data.agreedPrice ?? Number(deal.agreed_price ?? 0);
      if (!Number.isSafeInteger(finalSalePrice) || finalSalePrice <= 0)
        throw new Error(
          "Enter the agreed sale price before completing this lead.",
        );

      const sale = await insertCompletedSale(transaction, {
        dealerId,
        recordedByWorkerId: reviewer.id,
        carId: deal.car_id,
        brokerWorkerId: deal.broker_worker_id,
        salespersonWorkerId: deal.salesperson_worker_id,
        finalSalePrice,
        // Approving is the manager's explicit confirmation, including pre-order sales.
        allowPreOrder: true,
        buyerId: null,
      });
      await transaction`
        update vehicle_deals
        set status = 'COMPLETED', sale_id = ${sale.saleId},
          agreed_price = coalesce(${data.agreedPrice ?? null}, agreed_price),
          decided_by_worker_id = ${reviewer.id}, decided_at = now()
        where id = ${deal.id}
      `;
      return { dealId: deal.id, status: "COMPLETED" as const, ...sale };
    });
  });

export const reviewCustomerDepositReservation = createServerFn({
  method: "POST",
})
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof reviewCustomerDepositSchema>) =>
    reviewCustomerDepositSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      const reviewer = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      const nextStatus = data.action === "verify" ? "reserved" : "rejected";
      const [reservation] = await transaction<{ id: string }[]>`
        update customer_deposit_reservations r
        set status = ${nextStatus},
          reviewed_by_worker_id = ${reviewer.id},
          reviewed_at = now()
        where r.id = ${data.reservationId}
          and r.yard_id = ${dealerId}
          and r.status = 'pending_verification'
          and (
            ${data.action} = 'reject'
            or (
              not exists (
                select 1 from vehicle_sales vs where vs.car_id = r.car_id
              )
              and not public.car_has_open_vehicle_deal(r.car_id)
            )
          )
        returning r.id
      `;
      if (!reservation)
        throw new Error(
          "This deposit proof was already reviewed, or its vehicle is no longer available.",
        );
      return { reservationId: reservation.id, status: nextStatus };
    });
  });

export const reviewViewingRequest = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof reviewViewingRequestSchema>) =>
    reviewViewingRequestSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    const result = await withRailwayTransaction(
      actor,
      async (transaction) => {
        const dealerId = await resolveCurrentDealerId(
          transaction,
          actor.userId,
          undefined,
          ["OWNER", "YARD_MANAGER"],
        );
        await assertDealerWorker(
          transaction,
          dealerId,
          actor.userId,
          ["OWNER", "YARD_MANAGER"],
        );
        const [request] = await transaction<
          {
            id: string;
            customer_name: string;
            customer_phone: string;
            customer_email: string | null;
            vehicle_name: string;
            yard_name: string;
            yard_slug: string;
          }[]
        >`
          select b.id, b.customer_name, b.customer_phone, b.customer_email,
            c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name,
            d.showroom_name as yard_name, d.slug as yard_slug
          from booking_deposits b
          join cars c on c.id = b.vehicle_id and c.dealer_id = b.dealer_id
          join dealers d on d.id = b.dealer_id
          where b.id = ${data.requestId}
            and b.dealer_id = ${dealerId}
          limit 1
        `;
        if (!request) throw new Error("Viewing request not found.");

        const nextStatus = data.action === "accept" ? "accepted" : "rejected";
        await transaction`
          update booking_deposits
          set status = ${nextStatus},
            confirmed_at = now(),
            confirmed_note = nullif(${data.confirmedNote ?? ""}, ''),
            reviewed_by_user_id = ${actor.userId}::uuid
          where id = ${request.id}
            and dealer_id = ${dealerId}
        `;

        const tokens = await transaction<{ token: string }[]>`
          select token
          from buyer_push_tokens
          where phone = case
            when regexp_replace(
              ${request.customer_phone}, '[^0-9]', '', 'g'
            ) like '0%' then '254' || substr(
              regexp_replace(
                ${request.customer_phone}, '[^0-9]', '', 'g'
              ), 2
            )
            when regexp_replace(
              ${request.customer_phone}, '[^0-9]', '', 'g'
            ) like '7%'
              or regexp_replace(
                ${request.customer_phone}, '[^0-9]', '', 'g'
              ) like '1%' then '254' || regexp_replace(
                ${request.customer_phone}, '[^0-9]', '', 'g'
              )
            else regexp_replace(
              ${request.customer_phone}, '[^0-9]', '', 'g'
            )
          end
        `;
        return { request, tokens: tokens.map((row) => row.token), nextStatus };
      },
    );

    if (result.request.customer_email) {
      const { sendViewingRequestDecisionEmail } =
        await import("./viewing-request-email.server");
      await sendViewingRequestDecisionEmail({
        to: result.request.customer_email,
        buyerName: result.request.customer_name,
        yardName: result.request.yard_name,
        vehicleName: result.request.vehicle_name,
        accepted: result.nextStatus === "accepted",
        note: data.confirmedNote,
      });
    }

    if (result.tokens.length > 0) {
      const { sendPushToTokens } = await import("./push.server");
      const pushResult = await sendPushToTokens(result.tokens, {
        title:
          result.nextStatus === "accepted"
            ? "Viewing request accepted"
            : "Viewing request update",
        body:
          result.nextStatus === "accepted"
            ? `${result.request.yard_name} accepted your viewing request.`
            : `${result.request.yard_name} declined or needs to reschedule your viewing.`,
        url: `/y/${encodeURIComponent(result.request.yard_slug)}`,
      });
      if (pushResult.error) throw new Error(pushResult.error);
    }

    return {
      requestId: result.request.id,
      status: result.nextStatus,
    };
  });

export const updateViewingTestDrive = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateTestDriveSchema>) =>
    updateTestDriveSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["SALESPERSON", "YARD_MANAGER", "OWNER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["SALESPERSON", "YARD_MANAGER", "OWNER"],
      );

      const [request] = await transaction<
        {
          id: string;
          vehicle_id: string;
          customer_phone: string;
        }[]
      >`
        select id, vehicle_id, customer_phone
        from booking_deposits
        where id = ${data.requestId} and dealer_id = ${dealerId}
        limit 1
      `;
      if (!request) throw new Error("Viewing request not found.");

      const testDriveStatus =
        data.action === "schedule"
          ? "test_drive_scheduled"
          : data.action === "complete"
            ? "test_drive_completed"
            : data.action === "negotiating"
              ? "negotiating"
              : "closed_sold";

      await transaction`
        update booking_deposits
        set test_drive_status = ${testDriveStatus},
          test_drive_note = nullif(${data.note ?? ""}, ''),
          test_drive_scheduled_at =
            case
              when ${data.action === "schedule"} then now()
              else test_drive_scheduled_at
            end,
          test_drive_completed_at =
            case
              when ${data.action === "complete"} then now()
              else test_drive_completed_at
            end,
          salesperson_worker_id = ${worker.id}::uuid,
          reviewed_by_user_id = ${actor.userId}::uuid
        where id = ${request.id} and dealer_id = ${dealerId}
      `;

      await transaction`
        update broker_leads
        set test_drive_status = ${testDriveStatus},
          test_drive_note = nullif(${data.note ?? ""}, ''),
          test_drive_scheduled_at =
            case
              when ${data.action === "schedule"} then now()
              else test_drive_scheduled_at
            end,
          test_drive_completed_at =
            case
              when ${data.action === "complete"} then now()
              else test_drive_completed_at
            end,
          status =
            case
              when ${data.action === "negotiating"} then 'NEGOTIATING'
              when ${data.action === "closed"} then 'SOLD'
              else 'VIEWING_SCHEDULED'
            end
        where yard_id = ${dealerId}
          and car_id = ${request.vehicle_id}
          and case
            when regexp_replace(customer_phone, '[^0-9]', '', 'g') like '0%' then
              '254' || substr(regexp_replace(customer_phone, '[^0-9]', '', 'g'), 2)
            when regexp_replace(customer_phone, '[^0-9]', '', 'g') like '7%'
              or regexp_replace(customer_phone, '[^0-9]', '', 'g') like '1%' then
              '254' || regexp_replace(customer_phone, '[^0-9]', '', 'g')
            else regexp_replace(customer_phone, '[^0-9]', '', 'g')
          end = case
            when regexp_replace(${request.customer_phone}, '[^0-9]', '', 'g') like '0%' then
              '254' || substr(regexp_replace(${request.customer_phone}, '[^0-9]', '', 'g'), 2)
            when regexp_replace(${request.customer_phone}, '[^0-9]', '', 'g') like '7%'
              or regexp_replace(${request.customer_phone}, '[^0-9]', '', 'g') like '1%' then
              '254' || regexp_replace(${request.customer_phone}, '[^0-9]', '', 'g')
            else regexp_replace(${request.customer_phone}, '[^0-9]', '', 'g')
          end
      `;

      return { requestId: request.id, testDriveStatus };
    });
  });

export const markSalespersonCommissionPaid = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof markCommissionPaidSchema>) =>
    markCommissionPaidSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      const [sale] = await transaction<{ id: string }[]>`
        update vehicle_sales
        set salesperson_commission_paid_at = now(),
          salesperson_commission_paid_by_worker_id = ${worker.id}
        where id = ${data.saleId} and yard_id = ${dealerId}
          and salesperson_worker_id is not null
          and salesperson_commission_amount > 0
          and salesperson_commission_paid_at is null
        returning id
      `;
      if (!sale)
        throw new Error(
          "No unpaid salesperson commission found for this sale.",
        );
      return { saleId: sale.id };
    });
  });

export const markBrokerCommissionPaid = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof markCommissionPaidSchema>) =>
    markCommissionPaidSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        undefined,
        ["OWNER", "YARD_MANAGER"],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        ["OWNER", "YARD_MANAGER"],
      );
      const [sale] = await transaction<{ id: string }[]>`
        update vehicle_sales
        set broker_commission_paid_at = now(),
          broker_commission_paid_by_worker_id = ${worker.id}
        where id = ${data.saleId} and yard_id = ${dealerId}
          and broker_worker_id is not null
          and commission_amount > 0
          and broker_commission_paid_at is null
        returning id
      `;
      if (!sale)
        throw new Error("No unpaid broker commission found for this sale.");
      return { saleId: sale.id };
    });
  });

export const setWorkerCommissionRate = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof setCommissionRateSchema>) =>
    setCommissionRateSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await ownerYardId(transaction, actor.userId);
      const [worker] = await transaction<{ id: string }[]>`
        update workers
        set commission_rate_percent = ${data.ratePercent}
        where id = ${data.workerId} and dealer_id = ${dealerId}
          and workspace_role in ('SALESPERSON', 'BROKER')
        returning id
      `;
      if (!worker)
        throw new Error("Salesperson or broker not found in your yard.");
      return { workerId: worker.id };
    });
  });
const setDealerWorkerActiveSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
  isActive: z.boolean(),
});

const updateDealerWorkerPhoneSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
  phone: kenyanPhone,
});

export const updateDealerWorkerPhone = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateDealerWorkerPhoneSchema>) =>
    updateDealerWorkerPhoneSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);
      const [worker] = await transaction<{ id: string }[]>`
        update workers
        set phone = ${data.phone},
          phone_verified = case when phone <> ${data.phone} then false else phone_verified end
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and workspace_role <> 'OWNER'
          and deleted_at is null
        returning id
      `;
      if (!worker)
        throw new Error("Staff member not found in this yard.");
      return { workerId: worker.id, phone: data.phone };
    });
  });

const updateDealerWorkerSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
  fullName: z.string().trim().min(2).max(160),
  workspaceRole: z.enum(["YARD_MANAGER", "SALESPERSON", "BROKER"]),
  phone: kenyanPhone,
  commissionRatePercent: z.number().min(0).max(100),
  isActive: z.boolean(),
});

export const updateDealerWorker = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof updateDealerWorkerSchema>) =>
    updateDealerWorkerSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);
      const [target] = await transaction<
        { auth_user_id: string | null; workspace_role: WorkspaceRole }[]
      >`
        select auth_user_id, workspace_role from workers
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and deleted_at is null
        for update
      `;
      if (!target) throw new Error("Active staff member not found in this yard.");
      if (
        target.workspace_role === "OWNER" ||
        target.auth_user_id === actor.userId
      ) {
        throw new Error(
          "Owners cannot edit their own staff record or another owner's record.",
        );
      }

      if (data.isActive) {
        const [dealerPlan] = await transaction<
          { plan_tier: PlanTier; scheduled_plan_tier: PlanTier | null }[]
        >`
          select plan_tier, scheduled_plan_tier from dealers
          where id = ${data.dealerId} for update
        `;
        if (!dealerPlan) throw new Error("Yard not found.");
        const plan = billingPlan(
          dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier,
        );
        const limit =
          data.workspaceRole === "YARD_MANAGER"
            ? plan.maxManagers
            : data.workspaceRole === "SALESPERSON"
              ? plan.maxSalespeople
              : plan.maxBrokers;
        if (limit !== null) {
          const [count] = await transaction<{ total: number }[]>`
            select count(*)::integer as total from workers
            where dealer_id = ${data.dealerId} and is_active
              and deleted_at is null
              and workspace_role = ${data.workspaceRole}
              and id <> ${data.workerId}
          `;
          if ((count?.total ?? 0) >= limit)
            rejectPlanLimit(
              `The ${plan.name} plan allows ${limit} active ${data.workspaceRole === "YARD_MANAGER" ? "manager" : data.workspaceRole === "SALESPERSON" ? "salespeople" : "brokers"}.`,
            );
        }
      }

      const [worker] = await transaction<{ id: string }[]>`
        update workers
        set full_name = ${data.fullName},
          workspace_role = ${data.workspaceRole}::workspace_role,
          phone = ${data.phone},
          phone_verified = case when phone <> ${data.phone} then false else phone_verified end,
          commission_rate_percent = ${data.commissionRatePercent},
          is_active = ${data.isActive}
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and deleted_at is null
        returning id
      `;
      if (!worker) throw new Error("Staff member update failed.");
      return { workerId: worker.id };
    });
  });

const setDealerWorkerPhoneVerifiedSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
});

export const setDealerWorkerPhoneVerified = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator(
    (input: z.input<typeof setDealerWorkerPhoneVerifiedSchema>) =>
      setDealerWorkerPhoneVerifiedSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);
      const [worker] = await transaction<{ phone: string }[]>`
        select phone from workers
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and workspace_role <> 'OWNER' and is_active and deleted_at is null
        for update
      `;
      if (!worker) throw new Error("Active staff member not found in this yard.");
      if (!isKenyanPhoneNumber(worker.phone))
        throw new Error("Save a valid Kenyan mobile number before verifying it.");
      await transaction`
        update workers set phone_verified = true
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
      `;
      return { workerId: data.workerId, phoneVerified: true };
    });
  });

export const setDealerWorkerActive = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof setDealerWorkerActiveSchema>) =>
    setDealerWorkerActiveSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);

      const [target] = await transaction<
        { workspace_role: string; auth_user_id: string | null }[]
      >`
        select workspace_role, auth_user_id
        from workers where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and deleted_at is null
        for update
      `;
      if (!target) throw new Error("Worker not found in this dealer.");
      if (
        target.workspace_role === "OWNER" ||
        target.auth_user_id === actor.userId
      ) {
        throw new Error(
          "Owners cannot change their own access or another owner's access.",
        );
      }

      if (data.isActive) {
        const [dealerPlan] = await transaction<
          {
            plan_tier: PlanTier;
            scheduled_plan_tier: PlanTier | null;
          }[]
        >`
          select plan_tier, scheduled_plan_tier from dealers
          where id = ${data.dealerId} for update
        `;
        if (!dealerPlan) throw new Error("Yard not found.");
        const enforcedTier =
          dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier;
        const limits = billingPlan(enforcedTier);
        const limit =
          target.workspace_role === "YARD_MANAGER"
            ? limits.maxManagers
            : target.workspace_role === "SALESPERSON"
              ? limits.maxSalespeople
              : target.workspace_role === "BROKER"
                ? limits.maxBrokers
                : null;
        if (limit !== null) {
          const [count] = await transaction<{ total: number }[]>`
            select count(*)::integer as total from workers
            where dealer_id = ${data.dealerId} and is_active
              and deleted_at is null
              and workspace_role = ${target.workspace_role}
              and id <> ${data.workerId}
          `;
          if ((count?.total ?? 0) >= limit)
            rejectPlanLimit(
              `The ${limits.name} plan allows ${limit} active ${target.workspace_role === "YARD_MANAGER" ? "manager" : target.workspace_role === "SALESPERSON" ? "salespeople" : "brokers"}.`,
            );
        }
      }

      const [worker] = await transaction<{ id: string }[]>`
        update workers set is_active = ${data.isActive}
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and deleted_at is null
        returning id
      `;
      if (!worker) throw new Error("Worker access status update failed.");
      return { workerId: worker.id, isActive: data.isActive };
    });
  });

const removeDealerWorkerSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
});

export const removeDealerWorker = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof removeDealerWorkerSchema>) =>
    removeDealerWorkerSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);
      const [target] = await transaction<
        { workspace_role: WorkspaceRole; auth_user_id: string | null }[]
      >`
        select workspace_role, auth_user_id from workers
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and deleted_at is null
        for update
      `;
      if (!target) throw new Error("Staff member not found in this yard.");
      if (
        target.workspace_role === "OWNER" ||
        target.auth_user_id === actor.userId
      ) {
        throw new Error(
          "Owners cannot remove their own staff record or another owner's record.",
        );
      }
      const [worker] = await transaction<{ id: string }[]>`
        update workers set is_active = false, deleted_at = now()
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and deleted_at is null
        returning id
      `;
      if (!worker) throw new Error("Staff member removal failed.");
      return { workerId: worker.id, removed: true };
    });
  });

const createDealerWorkerSchema = z.object({
  dealerId: uuid,
  fullName: z.string().trim().min(2).max(160),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase())
    .nullable()
    .optional(),
  username: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Use letters, numbers, dots, underscores, or hyphens.",
    )
    .transform((value) => value.toLowerCase())
    .nullable()
    .optional(),
  workspaceRole: z.enum(["YARD_MANAGER", "SALESPERSON", "BROKER"]),
  phone: kenyanPhone,
  commissionRatePercent: z.number().min(0).max(100).default(0),
  temporaryPassword: temporaryPassword.nullable().optional(),
}).superRefine((data, context) => {
  if (Boolean(data.email) === Boolean(data.username))
    context.addIssue({
      code: "custom",
      message: "Provide either an email address or a username, not both.",
    });
  if (data.username && !data.temporaryPassword)
    context.addIssue({
      code: "custom",
      message: "A temporary password is required for username accounts.",
    });
});

export const createDealerWorker = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof createDealerWorkerSchema>) =>
    createDealerWorkerSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);
      const email = data.username
        ? `${data.username}@${STAFF_LOGIN_EMAIL_DOMAIN}`
        : data.email;
      if (!email)
        throw new Error("Provide an email address or username for staff login.");

      const [dealerPlan] = await transaction<
        {
          plan_tier: PlanTier;
          scheduled_plan_tier: PlanTier | null;
        }[]
      >`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${data.dealerId} for update
      `;
      if (!dealerPlan) throw new Error("Yard not found.");
      const enforcedTier =
        dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier;
      const plan = billingPlan(enforcedTier);
      const roleLimit =
        data.workspaceRole === "YARD_MANAGER"
          ? plan.maxManagers
          : data.workspaceRole === "SALESPERSON"
            ? plan.maxSalespeople
            : plan.maxBrokers;
      if (roleLimit !== null) {
        const [count] = await transaction<{ total: number }[]>`
          select count(*)::integer as total from workers
          where dealer_id = ${data.dealerId} and is_active
            and deleted_at is null
            and workspace_role = ${data.workspaceRole}
        `;
        if ((count?.total ?? 0) >= roleLimit)
          rejectPlanLimit(
            `The ${plan.name} plan allows ${roleLimit} active ${data.workspaceRole === "YARD_MANAGER" ? "manager" : data.workspaceRole === "SALESPERSON" ? "salespeople" : "brokers"}.`,
          );
      }

      const [worker] = await transaction<{ id: string }[]>`
        insert into workers (
          dealer_id, full_name, email, username, workspace_role, phone,
          commission_rate_percent
        )
        values (
          ${data.dealerId}, ${data.fullName}, ${email}, ${data.username ?? null},
          ${data.workspaceRole}, ${data.phone}, ${data.commissionRatePercent}
        )
        on conflict (dealer_id, email) do nothing
        returning id
      `;
      if (!worker)
        throw new Error(
          "A worker with this email already exists in this yard.",
        );

      let loginCreated = false;
      if (data.temporaryPassword) {
        const userId = await provisionTemporaryLogin({
          email,
          fullName: data.fullName,
          password: data.temporaryPassword,
        });
        if (data.username && !userId)
          throw new Error(
            "This username is already linked to an account. Choose another username.",
          );
        if (userId) {
          await transaction`
            update workers set auth_user_id = ${userId}
            where id = ${worker.id} and dealer_id = ${data.dealerId}
          `;
          loginCreated = true;
        }
      }
      return { workerId: worker.id, loginCreated, username: data.username ?? null };
    });
  });

const sendDealerWorkerEmailVerificationSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
});

export const sendDealerWorkerEmailVerification = createServerFn({
  method: "POST",
})
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator(
    (input: z.input<typeof sendDealerWorkerEmailVerificationSchema>) =>
      sendDealerWorkerEmailVerificationSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    const target = await withRailwayTransaction(
      actor,
      async (transaction) => {
        await assertDealerWorker(transaction, data.dealerId, actor.userId, [
          "OWNER",
        ]);
        const [worker] = await transaction<
          { email: string; full_name: string }[]
        >`
          select email, full_name from workers
          where id = ${data.workerId} and dealer_id = ${data.dealerId}
            and username is null and is_active and deleted_at is null
        `;
        if (!worker)
          throw new Error("Active email staff member not found in this yard.");
        const { token, tokenHash } = createStaffEmailVerificationToken();
        await transaction`
          insert into worker_email_verifications (
            yard_id, worker_id, email, token_hash, expires_at
          ) values (
            ${data.dealerId}, ${data.workerId}, ${worker.email},
            ${tokenHash}, now() + interval '24 hours'
          )
        `;
        return { ...worker, token };
      },
    );
    const baseURL = process.env["BETTER_AUTH_URL"];
    if (!baseURL)
      throw new Error("Set BETTER_AUTH_URL to send staff verification links.");
    const verificationUrl = new URL(
      "/api/auth/staff-email-verification",
      baseURL,
    );
    verificationUrl.searchParams.set("token", target.token);
    await sendStaffEmailVerificationEmail({
      to: target.email,
      fullName: target.full_name,
      verificationUrl: verificationUrl.toString(),
    });
    return { sent: true };
  });

const setSystemActiveSchema = z.object({ active: z.boolean() });

export const setRailwaySystemActive = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof setSystemActiveSchema>) =>
    setSystemActiveSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [settings] = await transaction<{ is_system_active: boolean }[]>`
        update global_settings
        set is_system_active = ${data.active}, updated_at = now()
        where id = 1
        returning is_system_active
      `;
        if (!settings)
          throw new Error("Global system settings have not been initialized.");
        return { active: settings.is_system_active };
      },
    );
  });

const subscriptionPaymentSchema = z.discriminatedUnion("provider", [
  z.object({
    provider: z.literal("stripe"),
    eventId: z.string().trim().min(1).max(200),
    dealerId: uuid,
    amountKsh: money.positive(),
    paidAt: z.string().datetime(),
    subscriptionExpiresAt: z.string().datetime(),
    providerReference: z.string().trim().min(1).max(200),
  }),
  z.object({
    provider: z.literal("mpesa"),
    eventId: z.string().trim().min(1).max(200),
    dealerId: uuid,
    amountKsh: money.positive(),
    paidAt: z.string().datetime(),
    subscriptionExpiresAt: z.string().datetime(),
    providerReference: z.string().trim().min(1).max(200),
  }),
]);

export const recordSubscriptionPayment = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof subscriptionPaymentSchema>) =>
    subscriptionPaymentSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true },
      async (transaction) => {
        const events = await transaction<{ id: string }[]>`
        insert into subscription_events (
          provider, provider_event_id, dealer_id, amount_ksh, paid_at,
          subscription_expires_at, provider_reference
        ) values (
          ${data.provider}, ${data.eventId}, ${data.dealerId}, ${data.amountKsh},
          ${data.paidAt}, ${data.subscriptionExpiresAt}, ${data.providerReference}
        )
        on conflict (provider, provider_event_id) do nothing
        returning id
      `;
        if (!events[0]) return { recorded: false, duplicate: true };

        const [dealer] = await transaction<{ id: string }[]>`
        update dealers
        set subscription_expires_at = greatest(subscription_expires_at, ${data.subscriptionExpiresAt}::timestamptz),
            current_period_end = greatest(coalesce(current_period_end, subscription_expires_at), ${data.subscriptionExpiresAt}::timestamptz),
            subscription_status = case
              when greatest(subscription_expires_at, ${data.subscriptionExpiresAt}::timestamptz) > now()
                then 'active'
              else 'past_due'
            end
        where id = ${data.dealerId}
        returning id
      `;
        if (!dealer)
          throw new Error("Dealer not found for subscription payment.");
        return { recorded: true, duplicate: false };
      },
    );
  });

const dealerDashboardSchema = z.object({
  dealerId: uuid.optional(),
  workspaceRole: z.enum(["OWNER", "YARD_MANAGER"]).default("OWNER"),
});

export const getDealerDashboard = createServerFn({ method: "GET" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof dealerDashboardSchema>) =>
    dealerDashboardSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const dealerId = await resolveCurrentDealerId(
        transaction,
        actor.userId,
        data.dealerId,
        [data.workspaceRole],
      );
      const worker = await assertDealerWorker(
        transaction,
        dealerId,
        actor.userId,
        [data.workspaceRole],
      );
      if (worker.workspace_role !== data.workspaceRole)
        throw new Error("This workspace is not available to your worker role.");

      const [dealer] = await transaction<
        {
          showroom_name: string;
          slug: string;
          plan_tier: PlanTier;
          scheduled_plan_tier: PlanTier | null;
          custom_domain: string | null;
          logo_url: string | null;
          brand_color: string;
          hero_bg_url: string | null;
          hero_tagline: string | null;
          about_story: string | null;
          physical_address: string | null;
          dealership_terms: string | null;
          instagram_url: string | null;
          tiktok_url: string | null;
          testimonials_json: {
            name: string;
            location: string;
            quote: string;
            rating?: number;
          }[];
          faqs_json: { question: string; answer: string }[];
          enterprise_setup_completed: boolean;
          deposit_enabled: boolean;
          deposit_amount_kes: string | null;
          payment_method: "paybill" | "till" | "pochi" | "phone";
          payment_number: string;
          payment_account: string | null;
          payment_account_name: string;
          whatsapp_phone: string;
        }[]
      >`
        select showroom_name, slug, plan_tier, scheduled_plan_tier, custom_domain,
          logo_url, brand_color, hero_tagline, about_story, physical_address,
          dealership_terms, hero_bg_url, instagram_url, tiktok_url,
          testimonials_json, faqs_json,
          enterprise_setup_completed,
          deposit_enabled, deposit_amount_kes::text,
          payment_method, payment_number, payment_account, payment_account_name,
          whatsapp_phone
        from dealers where id = ${dealerId}
      `;
      if (!dealer) throw new Error("The assigned car yard could not be found.");
      const effectiveTier = dealer.scheduled_plan_tier ?? dealer.plan_tier;

      const cars = await transaction<
        {
          id: string;
          brand: string;
          model: string;
          year: number;
          selling_price: string;
          stage_id: string;
          stage_name: string;
          bay_location: string | null;
          chassis_number: string | null;
          registration_number: string | null;
          mileage_km: number;
          engine_cc: number | null;
          transmission: string;
          fuel: string;
          color: string | null;
          body_type: string | null;
          drive: string | null;
          booking_deposit_ksh: string;
          eta_date: string | null;
          images: string[];
          video_url: string | null;
          description: string | null;
          is_reserved: boolean;
          cif_purchase_price: string;
          kra_import_duty: string;
          port_clearance_fees: string;
          flatbed_transport: string;
          broker_wholesale_price: string;
          broker_commission_rate_percent: string | null;
          source_country: string | null;
          source_seller: string | null;
          title_status: string | null;
          logbook_number: string | null;
          logbook_file_url: string | null;
          logbook_uploaded_at: string | null;
          import_entry_number: string | null;
          condition_grade: string | null;
          accident_history: string | null;
          service_history: string | null;
          inspection_notes: string | null;
        }[]
      >`
      select c.id, c.brand, c.model, c.year, c.selling_price::text,
        c.stage_id, s.name as stage_name, c.chassis_number, c.registration_number,
        c.mileage_km, c.engine_cc,
        c.transmission, c.fuel, c.color, c.body_type, c.drive,
        c.booking_deposit_ksh::text, c.eta_date::text, c.images,
        c.video_url, c.description,
        (
          exists (
            select 1 from vehicle_deals vd
            where vd.car_id = c.id and vd.yard_id = c.dealer_id
              and vd.status in ('PENDING', 'DEPOSIT_VERIFIED')
          )
          or exists (
            select 1 from customer_deposit_reservations r
            where r.car_id = c.id and r.yard_id = c.dealer_id
              and r.status = 'reserved'
          )
        ) as is_reserved,
        coalesce(ic.cif_purchase_price, 0)::text as cif_purchase_price,
        coalesce(ic.kra_import_duty, 0)::text as kra_import_duty,
        coalesce(ic.port_clearance_fees, 0)::text as port_clearance_fees,
        coalesce(ic.flatbed_transport, 0)::text as flatbed_transport,
        coalesce(tp.wholesale_price, 0)::text as broker_wholesale_price,
        tp.broker_commission_rate_percent::text as broker_commission_rate_percent,
        c.bay_location, c.source_country, c.source_seller, c.title_status,
        c.logbook_number, c.logbook_file_url, c.logbook_uploaded_at::text,
        c.import_entry_number, c.condition_grade, c.accident_history,
        c.service_history, c.inspection_notes
      from cars c
      join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
      left join import_costs ic on ic.car_id = c.id and ic.dealer_id = c.dealer_id
      left join vehicle_trade_pricing tp on tp.car_id = c.id and tp.yard_id = c.dealer_id
      where c.dealer_id = ${dealerId}
        and c.deleted_at is null
        and not exists (
          select 1 from vehicle_sales vs where vs.car_id = c.id
        )
      order by c.created_at desc
      limit 100
    `;

      const [activeInventory] = await transaction<
        { active_vehicle_count: number }[]
      >`
      select count(*)::integer as active_vehicle_count
      from cars c
      join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
      where c.dealer_id = ${dealerId}
        and c.deleted_at is null
        and lower(s.name) <> 'sold'
        and not exists (
          select 1 from vehicle_sales vs where vs.car_id = c.id
        )
    `;
      if (!activeInventory)
        throw new Error("Could not calculate active vehicle usage.");

      const stages = await transaction<
        {
          id: string;
          name: string;
          position: number;
          is_public: boolean;
          is_available: boolean;
        }[]
      >`
      select id, name, position, is_public, is_available
      from yard_stages
      where yard_id = ${dealerId}
      order by position, created_at, id
    `;

      // Names only, for crediting a sale.
      const salespeople = await transaction<
        { id: string; full_name: string; workspace_role: WorkspaceRole }[]
      >`
      select id, full_name, workspace_role
      from workers
      where dealer_id = ${dealerId}
        and is_active
        and workspace_role in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
      order by full_name
    `;

      const staff = await transaction<
        {
          id: string;
          full_name: string;
          email: string;
          username: string | null;
          phone: string;
          workspace_role: WorkspaceRole;
          is_active: boolean;
          auth_user_id: string | null;
          commission_rate_percent: string;
          email_verified: boolean;
          phone_verified: boolean;
        }[]
      >`
      select id, full_name, email, username, phone, workspace_role, is_active,
        auth_user_id, commission_rate_percent::text, email_verified, phone_verified
      from workers
      where dealer_id = ${dealerId}
        and deleted_at is null
        and (
          ${data.workspaceRole === "OWNER"}
          or (workspace_role = 'BROKER' and is_active)
        )
      order by created_at asc
    `;

      const sales = await transaction<
        {
          id: string;
          logbook_transfer_status:
            "awaiting_clearance" | "ready_for_tims" | "transferred";
          buyer_email: string | null;
          buyer_phone: string | null;
          final_sale_price: string;
          commission_rate_percent: string;
          commission_amount: string;
          sold_at: string;
          brand: string;
          model: string;
          year: number;
          chassis_number: string | null;
          registration_number: string | null;
          logbook_file_url: string | null;
          broker_name: string | null;
          broker_email: string | null;
          salesperson_name: string | null;
          salesperson_commission_rate_percent: string;
          salesperson_commission_amount: string;
          salesperson_commission_paid_at: string | null;
          broker_commission_paid_at: string | null;
        }[]
      >`
      select vs.id, vs.logbook_transfer_status, vs.buyer_email, vs.buyer_phone,
        vs.final_sale_price::text, vs.commission_rate_percent::text,
        vs.commission_amount::text, vs.sold_at::text, c.brand, c.model, c.year,
        c.chassis_number, c.registration_number, c.logbook_file_url,
        w.full_name as broker_name, w.email as broker_email,
        sale_salesperson_name(vs.salesperson_worker_id, vs.yard_id) as salesperson_name,
        vs.salesperson_commission_rate_percent::text,
        vs.salesperson_commission_amount::text,
        vs.salesperson_commission_paid_at::text,
        vs.broker_commission_paid_at::text
      from vehicle_sales vs
      join cars c on c.id = vs.car_id
      left join workers w on w.id = vs.broker_worker_id
      where vs.yard_id = ${dealerId}
      order by vs.sold_at desc
      limit 100
    `;

      const [ownerSummary] = await transaction<
        {
          total_capital_invested: string;
          completed_sales_net_profit: string;
        }[]
      >`
        select
          coalesce((
            select sum(ic.total_true_cost)
            from cars c
            left join import_costs ic
              on ic.car_id = c.id and ic.dealer_id = c.dealer_id
            where c.dealer_id = ${dealerId}
              and c.deleted_at is null
              and not exists (
                select 1 from vehicle_sales vs where vs.car_id = c.id
              )
          ), 0)::text as total_capital_invested,
          coalesce((
            select sum(
              vs.final_sale_price::numeric
              - coalesce(ic.total_true_cost, 0)::numeric
              - vs.commission_amount::numeric
              - vs.salesperson_commission_amount::numeric
            )
            from vehicle_sales vs
            left join import_costs ic
              on ic.car_id = vs.car_id and ic.dealer_id = vs.yard_id
            where vs.yard_id = ${dealerId}
          ), 0)::text as completed_sales_net_profit
      `;
      if (!ownerSummary)
        throw new Error("Could not calculate the owner dashboard totals.");

      const deals = await transaction<
        {
          id: string;
          car_id: string;
          client_name: string;
          client_phone: string;
          agreed_price: string | null;
          payment_method: DealPaymentMethod | null;
          source: "broker" | "salesperson";
          note: string | null;
          status: DealStatus;
          rejection_reason: string | null;
          created_at: string;
          decided_at: string | null;
          brand: string;
          model: string;
          year: number;
          list_price: string;
          stage_name: string;
          is_available: boolean;
          salesperson_name: string | null;
          broker_name: string | null;
        }[]
      >`
      select d.id, d.car_id, d.client_name, d.client_phone,
        d.agreed_price::text, d.payment_method, d.source, d.note,
        d.status, d.rejection_reason,
        d.created_at::text, d.decided_at::text,
        c.brand, c.model, c.year, c.selling_price::text as list_price,
        s.name as stage_name, s.is_available,
        sp.full_name as salesperson_name, b.full_name as broker_name
      from vehicle_deals d
      join cars c on c.id = d.car_id
      join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
      left join workers sp on sp.id = d.salesperson_worker_id
      left join workers b on b.id = d.broker_worker_id
      where d.yard_id = ${dealerId}
      order by (d.status in ('PENDING', 'DEPOSIT_VERIFIED')) desc, d.created_at desc
      limit 100
    `;

      const depositReservations = await transaction<
        {
          id: string;
          car_id: string;
          client_name: string;
          client_phone: string;
          amount_sent_kes: string;
          transaction_code: string;
          status: "pending_verification" | "reserved" | "rejected";
          created_at: string;
          brand: string;
          model: string;
          year: number;
          referral_name: string | null;
        }[]
      >`
    select r.id, r.car_id, r.client_name, r.client_phone,
      r.amount_sent_kes::text, r.transaction_code, r.status, r.created_at::text,
      c.brand, c.model, c.year, w.full_name as referral_name
    from customer_deposit_reservations r
    join cars c on c.id = r.car_id
    left join workers w on w.id = r.referral_worker_id
    where r.yard_id = ${dealerId}
    order by (r.status = 'pending_verification') desc, r.created_at desc
    limit 100
    `;

      const viewingRequests = await transaction<
        {
          id: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string | null;
          status: "pending" | "accepted" | "rejected";
          preferred_date: string | null;
          note: string | null;
          confirmed_note: string | null;
          confirmed_at: string | null;
          test_drive_status: string;
          test_drive_note: string | null;
          test_drive_scheduled_at: string | null;
          test_drive_completed_at: string | null;
          salesperson_name: string | null;
          created_at: string;
          brand: string;
          model: string;
          year: number;
        }[]
      >`
        select b.id, b.customer_name, b.customer_phone, b.customer_email,
          b.status, b.preferred_date::text, b.note, b.confirmed_note,
          b.confirmed_at::text,
          b.test_drive_status, b.test_drive_note,
          b.test_drive_scheduled_at::text, b.test_drive_completed_at::text,
          sp.full_name as salesperson_name,
          b.created_at::text, c.brand, c.model, c.year
        from booking_deposits b
        join cars c on c.id = b.vehicle_id and c.dealer_id = b.dealer_id
        left join workers sp on sp.id = b.salesperson_worker_id
        where b.dealer_id = ${dealerId}
        order by (b.status = 'pending') desc, b.created_at desc
        limit 100
      `;

     const buyers = await transaction<
       {
         id: string;
         full_name: string;
         phone: string;
         email: string | null;
         national_id_or_passport: string;
         kra_pin: string | null;
         interested_vehicle_id: string | null;
         budget_ksh: string | null;
         payment_method: "cash" | "bank_finance" | "installment";
         status:
           | "pending_approval"
           | "approved"
           | "converted_to_sale";
         registered_by_source: "self_qr" | "staff";
         assigned_staff_id: string | null;
         notes: string | null;
         approved_by_user_id: string | null;
         approved_at: string | null;
         converted_sale_id: string | null;
         created_at: string;
       }[]
     >`
       select id, full_name, phone, email, national_id_or_passport, kra_pin,
         interested_vehicle_id, budget_ksh::text, payment_method, status,
         registered_by_source, assigned_staff_id, notes, approved_by_user_id,
         approved_at::text, converted_sale_id, created_at::text
       from yard_buyers
       where yard_id = ${dealerId}
       order by (status = 'pending_approval') desc, created_at desc
       limit 200
     `;

      const brokerLeads = await transaction<
        {
          id: string;
          customer_name: string;
          customer_phone: string;
          status:
            | "NEW"
            | "CONTACTED"
            | "VIEWING_SCHEDULED"
            | "NEGOTIATING"
            | "SOLD"
            | "LOST";
          created_at: string;
          brand: string;
          model: string;
          year: number;
          broker_name: string;
          test_drive_status: string | null;
          test_drive_note: string | null;
          test_drive_scheduled_at: string | null;
          test_drive_completed_at: string | null;
        }[]
      >`
      select l.id, l.customer_name, l.customer_phone, l.status,
        l.created_at::text, c.brand, c.model, c.year,
        w.full_name as broker_name,
        l.test_drive_status, l.test_drive_note,
        l.test_drive_scheduled_at::text, l.test_drive_completed_at::text
      from broker_leads l
      join cars c on c.id = l.car_id
      join workers w on w.id = l.salesperson_worker_id
      where l.yard_id = ${dealerId}
      order by l.created_at desc
      limit 100
    `;

      const documentAuditLogs =
        data.workspaceRole === "OWNER"
          ? await transaction<
              {
                id: string;
                vehicle_id: string;
                vehicle_name: string;
                downloaded_by_name: string;
                downloaded_by_email: string;
                downloaded_by_role: "OWNER" | "YARD_MANAGER" | "BUYER";
                action_type:
                  "original_download" | "verification_copy" | "buyer_release";
                created_at: string;
              }[]
            >`
              select a.id, a.vehicle_id,
                c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name,
                coalesce(w.full_name, a.downloaded_by_email, 'Buyer')
                  as downloaded_by_name,
                coalesce(w.email, a.downloaded_by_email, '')
                  as downloaded_by_email,
                a.downloaded_by_role, a.action_type, a.created_at::text
              from document_audit_logs a
              join cars c on c.id = a.vehicle_id and c.dealer_id = a.yard_id
              left join workers w
                on w.auth_user_id = a.downloaded_by_user_id
                  and w.dealer_id = a.yard_id
              where a.yard_id = ${dealerId}
              order by a.created_at desc
            `
          : [];

      const loginStatuses =
        data.workspaceRole === "OWNER"
          ? await loadLoginStatuses(
              staff.flatMap((member) =>
                member.auth_user_id ? [member.auth_user_id] : [],
              ),
            )
          : null;

      return {
        dealerId,
        yardName: dealer.showroom_name,
        yardSlug: dealer.slug,
        planTier: effectiveTier,
        customDomain: dealer.custom_domain,
        logoUrl: dealer.logo_url,
        heroBgUrl: dealer.hero_bg_url,
        brandColor: dealer.brand_color,
        heroTagline: dealer.hero_tagline,
        aboutStory: dealer.about_story,
        physicalAddress: dealer.physical_address,
        dealershipTerms: dealer.dealership_terms,
        instagramUrl: dealer.instagram_url,
        tiktokUrl: dealer.tiktok_url,
        testimonialsJson: dealer.testimonials_json,
        faqsJson: dealer.faqs_json,
        enterpriseSetupCompleted: dealer.enterprise_setup_completed,
        activeVehicleCount: activeInventory.active_vehicle_count,
        allowVideoUrl: billingPlan(effectiveTier).allowVideoUrl,
        allowCustomDomain: billingPlan(effectiveTier).allowCustomDomain,
        depositSettings: {
          deposit_enabled: dealer.deposit_enabled,
          deposit_amount_kes: dealer.deposit_amount_kes
            ? Number(dealer.deposit_amount_kes)
            : null,
          payment_method: dealer.payment_method,
          payment_number: dealer.payment_number,
          payment_account: dealer.payment_account,
          payment_account_name: dealer.payment_account_name,
          whatsapp_phone: dealer.whatsapp_phone,
        },
        currentRole: worker.workspace_role,
        cars: [...cars],
        documentAuditLogs: [...documentAuditLogs],
        stages: [...stages],
        salespeople: [...salespeople],
        deals: [...deals],
        depositReservations: [...depositReservations],
        viewingRequests: [...viewingRequests],
        buyers: [...buyers],
        brokerLeads: [...brokerLeads],
        staff: staff.map(({ auth_user_id, ...member }) => ({
          ...member,
          login_status: loginStatuses
            ? (auth_user_id && loginStatuses.get(auth_user_id)) ||
              "NOT_SIGNED_IN"
            : null,
        })),
        sales: [...sales],
        ownerSummary,
      };
    });
  });

export const linkAuthenticatedWorker = createServerFn({ method: "POST" })
  .middleware([
    requireRailwayAuthAllowingTemporaryPassword,
    requireRailwaySystemActiveMiddleware,
  ])
  .handler(async ({ context }) => {
    const email =
      typeof context.claims.email === "string" ? context.claims.email : "";
    // Owner-issued logins are linked at creation; only Google-verified emails are linked here.
    if (!email || !context.emailVerified || context.mustChangePassword)
      return { linkedWorkers: 0 };

    const actor = { userId: uuid.parse(context.userId), workerEmail: email };
    return withRailwayTransaction(actor, async (transaction) => {
      const [result] = await transaction<{ linked_count: number }[]>`
        select link_authenticated_worker_identity() as linked_count
      `;
      if (!result)
        throw new Error("Worker identity linking returned no result.");
      return { linkedWorkers: Number(result.linked_count) };
    });
  });

export const submitPartnershipRequest = createServerFn({ method: "POST" })
  .inputValidator((input: z.input<typeof partnershipRequestSchema>) =>
    partnershipRequestSchema.parse(input),
  )
  .handler(async ({ data }) => {
    if (data.requestType === "yard_registration")
      throw new Error("Sign in before submitting a yard registration.");
    return withRailwayTransaction({}, async (transaction) => {
      await transaction`
        insert into partnership_requests (
          request_type, full_name, contact_name, email, phone, yard_name, location,
          preferred_tier, selected_plan_tier, notes
        ) values (
          ${data.requestType}, ${data.fullName}, ${data.fullName}, ${data.email},
          ${data.phone}, null, ${data.location}, null, null, ${data.notes}
        )
      `;
      return { submitted: true };
    });
  });

export const submitYardRegistration = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof yardRegistrationSchema>) =>
    yardRegistrationSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const email =
      typeof context.claims.email === "string"
        ? context.claims.email.trim().toLowerCase()
        : "";
    if (!email)
      throw new Error("Your signed-in account must have an email address.");
    return withRailwayTransaction(
      { userId: uuid.parse(context.userId), workerEmail: email },
      async (transaction) => {
        await transaction`
          insert into partnership_requests (
            request_type, full_name, contact_name, email, phone, yard_name, location,
            preferred_tier, selected_plan_tier, notes
          ) values (
            'yard_registration', ${data.fullName}, ${data.fullName}, ${email},
            ${data.phone}, ${data.yardName}, ${data.location}, null,
            ${data.selectedPlanTier}, ${data.notes}
          )
        `;
        return { submitted: true };
      },
    );
  });

export const resolveAuthenticatedPortalAccess = createServerFn({
  method: "GET",
})
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .handler(async ({ context }) => {
    const email =
      typeof context.claims.email === "string"
        ? context.claims.email.trim().toLowerCase()
        : "";
    const [platformAdmin] =
      email && context.emailVerified
        ? await getRailwayClient()`
            select 1 as ok from platform_admins where email = ${email}
          `
        : [];
    const actor = {
      userId: uuid.parse(context.userId),
      workerEmail: email || "unknown",
    };

    return withRailwayTransaction(actor, async (transaction) => {
      if (email && context.emailVerified && !context.mustChangePassword) {
        await transaction`select link_authenticated_worker_identity()`;
      }

      const yards = await transaction<
        {
          dealer_id: string;
          yard_name: string;
          slug: string;
          workspace_role: WorkspaceRole;
          subscription_locked: boolean;
          subscription_status: string;
          shutdown_reason: string;
          is_shut_down: boolean;
        }[]
      >`
        select dealer_id, yard_name, slug, workspace_role, subscription_locked,
          subscription_status, shutdown_reason, is_shut_down
        from current_yard_portals()
        order by yard_name, slug, workspace_role
      `;

      const [application] = email
        ? await transaction<
            { status: string; developer_response: string | null }[]
          >`
            select status, developer_response from partnership_requests
            where email = ${email} and request_type = 'yard_registration'
            order by created_at desc
            limit 1
          `
        : [];
      return {
        yards: yards.map((yard) => ({
          dealerId: yard.dealer_id,
          yardName: yard.yard_name,
          slug: yard.slug,
          role: yard.workspace_role,
          subscriptionLocked: yard.subscription_locked,
          subscriptionStatus: yard.subscription_status,
          shutdownReason: yard.shutdown_reason,
          isShutDown: yard.is_shut_down,
        })),
        isDeveloper: Boolean(platformAdmin),
        applicationStatus: application?.status ?? null,
        applicationResponse: application?.developer_response ?? null,
      };
    });
  });

export const resolveYardPortalAccess = createServerFn({ method: "GET" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof resolveYardPortalSchema>) =>
    resolveYardPortalSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const roles: Record<typeof data.role, WorkspaceRole> = {
      owner: "OWNER",
      manager: "YARD_MANAGER",
      sales: "SALESPERSON",
      broker: "BROKER",
    };
    const actor = principal(context);
    return withRailwayTransaction(actor, async (transaction) => {
      const [membership] = await transaction<
        {
          dealer_id: string;
          workspace_role: WorkspaceRole;
          yard_name: string;
          subscription_locked: boolean;
          subscription_status: string;
          shutdown_reason: string;
          is_shut_down: boolean;
        }[]
      >`
        select dealer_id, workspace_role, yard_name, subscription_locked,
          subscription_status, shutdown_reason, is_shut_down
        from current_yard_portals()
        where slug = ${data.slug} and workspace_role = ${roles[data.role]}
        limit 1
      `;
      if (!membership)
        throw new Error(
          "No approved active yard access was found for this portal.",
        );
      return {
        dealerId: membership.dealer_id,
        role: membership.workspace_role,
        yardName: membership.yard_name,
        subscriptionLocked: membership.subscription_locked,
        subscriptionStatus: membership.subscription_status,
        shutdownReason: membership.shutdown_reason,
        isShutDown: membership.is_shut_down,
      };
    });
  });

export const changeTemporaryPassword = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuthAllowingTemporaryPassword])
  .inputValidator((input: z.input<typeof changeTemporaryPasswordSchema>) =>
    changeTemporaryPasswordSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    if (!context.mustChangePassword)
      throw new Error("Your password does not need to be replaced.");
    if (data.newPassword === data.currentPassword)
      throw new Error(
        "Choose a new password that differs from the temporary one.",
      );
    const request = getRequest();
    if (!request)
      throw new Error("Unauthorized: request context is unavailable.");

    // Throws when the temporary password is wrong, so the flag below is never cleared without a real change.
    await getRailwayAuth().api.changePassword({
      body: {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      },
      headers: request.headers,
    });
    await getRailwayClient()`
      update "user" set "mustChangePassword" = false
      where id = ${uuid.parse(context.userId)}::uuid
    `;
    return { changed: true };
  });

const resetWorkerPasswordSchema = z.object({
  dealerId: uuid,
  workerId: uuid,
  temporaryPassword,
});

export const resetWorkerPassword = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware])
  .inputValidator((input: z.input<typeof resetWorkerPasswordSchema>) =>
    resetWorkerPasswordSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const actor = principal(context);
    const target = await withRailwayTransaction(actor, async (transaction) => {
      await assertDealerWorker(transaction, data.dealerId, actor.userId, [
        "OWNER",
      ]);
      const [worker] = await transaction<
        {
          auth_user_id: string | null;
          workspace_role: WorkspaceRole;
          email: string;
          full_name: string;
        }[]
      >`
        select auth_user_id, workspace_role, email, full_name from workers
        where id = ${data.workerId} and dealer_id = ${data.dealerId} and is_active
      `;
      if (!worker) throw new Error("Active worker not found in this yard.");
      if (worker.workspace_role === "OWNER")
        throw new Error("Owner passwords can only be reset by the developer.");
      return worker;
    });

    const sql = getRailwayClient();
    const { password } = await getRailwayAuth().$context;
    const hash = await password.hash(data.temporaryPassword);

    if (!target.auth_user_id) {
      const userId = await provisionTemporaryLogin({
        email: target.email,
        fullName: target.full_name,
        password: data.temporaryPassword,
      });
      if (!userId)
        throw new Error(
          "This email already has an account. The worker should sign in with Google, or use the account menu to set a password.",
        );
      await withRailwayTransaction(
        actor,
        (transaction) => transaction`
        update workers set auth_user_id = ${userId}
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
      `,
      );
      return { reset: true };
    }

    // Only accounts owned by this one yard and protected solely by a password may be reset by an owner.
    const [guard] = await sql<{ safe: boolean }[]>`
      select (
        exists (select 1 from account where "userId" = ${target.auth_user_id}::uuid and "providerId" = 'credential')
        and not exists (select 1 from account where "userId" = ${target.auth_user_id}::uuid and "providerId" <> 'credential')
        and not exists (
          select 1 from workers
          where auth_user_id = ${target.auth_user_id}::uuid and dealer_id <> ${data.dealerId}
        )
        and not exists (
          select 1 from platform_admins pa join "user" u on lower(u.email) = pa.email
          where u.id = ${target.auth_user_id}::uuid
        )
      ) as safe
    `;
    if (!guard?.safe)
      throw new Error(
        "This account uses Google or belongs to more than one yard, so a password reset isn't available. The worker can use Google sign-in or the account menu.",
      );

    await sql.begin(async (tx) => {
      await tx`
        update account set password = ${hash}, "updatedAt" = now()
        where "userId" = ${target.auth_user_id!}::uuid and "providerId" = 'credential'
      `;
      await tx`update "user" set "mustChangePassword" = true where id = ${target.auth_user_id!}::uuid`;
      await tx`delete from session where "userId" = ${target.auth_user_id!}::uuid`;
    });
    return { reset: true };
  });

export const setAccountPassword = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof setAccountPasswordSchema>) =>
    setAccountPasswordSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    if (!context.emailVerified)
      throw new Error("Sign in with Google before adding a password.");
    const request = getRequest();
    if (!request)
      throw new Error("Unauthorized: request context is unavailable.");
    const { setPassword } = getRailwayAuth().api;
    if (!setPassword) throw new Error("Password setup is unavailable.");
    await setPassword({
      body: { newPassword: data.newPassword },
      headers: request.headers,
    });
    return { passwordSet: true };
  });

export const getDeveloperDashboard = createServerFn({ method: "GET" })
  .middleware([requireRailwayAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const dealers = await transaction<
          {
            id: string;
            showroom_name: string;
            location: string;
            slug: string;
            whatsapp_phone: string;
            is_active: boolean;
            is_shut_down: boolean;
            subscription_status: "trial" | "active" | "past_due" | "suspended";
            plan_tier: PlanTier;
            setup_fee_paid: boolean;
            setup_deposit_paid_kes: number;
            custom_domain: string | null;
            logo_url: string | null;
            brand_color: string;
            owner_name: string;
            owner_email: string;
            subscription_expires_at: string | null;
          }[]
        >`
          select d.id, d.showroom_name, d.location, d.slug, d.whatsapp_phone,
            d.is_active, d.is_shut_down, d.subscription_status, d.plan_tier,
            d.setup_fee_paid,
            d.setup_deposit_paid_kes, d.custom_domain, d.logo_url, d.brand_color,
            coalesce((
              select w.full_name from workers w
              where w.dealer_id = d.id and w.workspace_role = 'OWNER'
              order by w.created_at asc limit 1
            ), '') as owner_name,
            coalesce((
              select w.email from workers w
              where w.dealer_id = d.id and w.workspace_role = 'OWNER'
              order by w.created_at asc limit 1
            ), '') as owner_email,
            case
              when d.subscription_status = 'active' and d.current_period_end is null
                then null
              else coalesce(d.current_period_end, d.subscription_expires_at)::text
            end as subscription_expires_at
          from dealers d
          order by coalesce(d.current_period_end, d.subscription_expires_at) desc
          limit 100
      `;

        const workers = await transaction<
          {
            dealer_id: string;
            full_name: string;
            email: string;
            workspace_role: WorkspaceRole;
            is_active: boolean;
            login_linked: boolean;
          }[]
        >`
          select dealer_id, full_name, email, workspace_role, is_active,
            auth_user_id is not null as login_linked
          from workers
          where dealer_id in (
            select id from dealers
            order by subscription_expires_at desc
            limit 100
          )
          order by dealer_id, created_at
      `;

        type DeveloperWorkerSummary = {
          dealer_id: string;
          full_name: string;
          email: string;
          workspace_role: WorkspaceRole;
          is_active: boolean;
          login_linked: boolean;
        };
        const staffByDealer = new Map<string, DeveloperWorkerSummary[]>();
        for (const worker of workers) {
          const staff = staffByDealer.get(worker.dealer_id) ?? [];
          staff.push(worker);
          staffByDealer.set(worker.dealer_id, staff);
        }

        const payments = await transaction<
          {
            provider: "stripe" | "mpesa";
            amount_ksh: string;
            paid_at: string;
          }[]
        >`
        select provider, amount_ksh::text, paid_at::text
        from subscription_events
        where paid_at >= date_trunc('month', now())
        order by paid_at desc
        limit 200
      `;

        const partnershipRequests = await transaction<
          {
            id: string;
            request_type: string;
            contact_name: string;
            email: string;
            phone: string;
            yard_name: string | null;
            location: string | null;
            selected_plan_tier: PlanTier | null;
            dealer_id: string | null;
            custom_domain: string | null;
            notes: string | null;
            status: "pending" | "approved" | "rejected";
            developer_response: string | null;
            created_at: string;
          }[]
        >`
          select id, request_type, contact_name, email, phone, yard_name, location,
            selected_plan_tier, dealer_id, custom_domain, notes, status,
            developer_response, created_at::text
          from partnership_requests
          order by (status = 'pending') desc, created_at desc
          limit 100
        `;

        return {
          dealers: dealers.map((dealer) => ({
            ...dealer,
            workers: staffByDealer.get(dealer.id) ?? [],
          })),
          payments,
          partnershipRequests,
        };
      },
    );
  });

export const updatePartnershipRequestStatus = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof partnershipRequestStatusSchema>) =>
    partnershipRequestStatusSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [request] = await transaction<{ id: string }[]>`
          update partnership_requests
          set status = ${data.status},
              developer_response = nullif(${data.response}, '')
          where id = ${data.requestId}
          returning id
        `;
        if (!request) throw new Error("The application could not be found.");
        return { requestId: request.id, status: data.status };
      },
    );
  });

export const activateEnterpriseRequest = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof activateEnterpriseRequestSchema>) =>
    activateEnterpriseRequestSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [request] = await transaction<
          {
            dealer_id: string | null;
            request_type: string;
            status: string;
          }[]
        >`
          select dealer_id, request_type, status
          from partnership_requests
          where id = ${data.requestId}
          for update
        `;
        if (!request || request.request_type !== "enterprise_upgrade")
          throw new Error("Enterprise activation request not found.");
        if (request.status !== "pending")
          throw new Error("This Enterprise activation request is no longer pending.");
        if (!request.dealer_id)
          throw new Error("This request is not linked to a yard.");

        const [dealer] = await transaction<{ id: string }[]>`
          update dealers set
            plan_tier = 'enterprise',
            scheduled_plan_tier = null,
            custom_domain = ${data.customDomain},
            custom_domain_verified = true,
            enterprise_setup_completed = false,
            updated_at = now()
          where id = ${request.dealer_id}
          returning id
        `;
        if (!dealer) throw new Error("The requested yard could not be found.");

        await transaction`
          update partnership_requests
          set status = 'approved',
              custom_domain = ${data.customDomain},
              developer_response = 'Enterprise activated.'
          where id = ${data.requestId}
        `;
        return {
          requestId: data.requestId,
          dealerId: dealer.id,
          customDomain: data.customDomain,
        };
      },
    );
  });

const setDealerAvailabilitySchema = z.object({
  dealerIds: z.array(uuid).min(1).max(100),
  active: z.boolean(),
});

export const setDealerAvailability = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof setDealerAvailabilitySchema>) =>
    setDealerAvailabilitySchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const updatedIds: string[] = [];
        for (const dealerId of new Set(data.dealerIds)) {
          const [dealer] = await transaction<{ id: string }[]>`
            update dealers
            set is_active = ${data.active},
              is_shut_down = ${!data.active},
              updated_at = now()
            where id = ${dealerId}
            returning id
          `;
          if (!dealer) {
            throw new Error(
              "A selected yard could not be updated. Refresh the dashboard and try again.",
            );
          }
          updatedIds.push(dealer.id);
        }

        return { dealerIds: updatedIds, active: data.active };
      },
    );
  });

const setDealerSubscriptionActiveSchema = z.object({
  dealerId: uuid,
  active: z.boolean(),
});

export const setDealerSubscriptionActive = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof setDealerSubscriptionActiveSchema>) =>
    setDealerSubscriptionActiveSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [dealer] = await transaction<{ id: string }[]>`
          update dealers
          set subscription_status = ${data.active ? "active" : "past_due"},
            updated_at = now()
          where id = ${data.dealerId}
            and (
              not ${data.active}
              or current_period_end is null
              or coalesce(current_period_end, subscription_expires_at) > now()
            )
          returning id
        `;
        if (!dealer) {
          throw new Error(
            "An expired subscription can only be reactivated after payment.",
          );
        }
        return { dealerId: dealer.id, active: data.active };
      },
    );
  });

const deleteDealerSchema = z.object({ dealerId: z.string().trim().min(1) });

export const deleteDealer = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof deleteDealerSchema>) =>
    deleteDealerSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [dealer] = await transaction<{ id: string }[]>`
          delete from dealers
          where id = ${data.dealerId}
          returning id
        `;
        if (!dealer)
          throw new Error(
            "Car yard not found. Refresh the dashboard and try again.",
          );
        return { dealerId: dealer.id };
      },
    );
  });

export const createDealerAccount = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof createDealerSchema>) =>
    createDealerSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [dealer] = await transaction<{ id: string }[]>`
          insert into dealers (
            showroom_name, location, plan_tier, subscription_status,
            subscription_expires_at, current_period_end, slug, whatsapp_phone,
            setup_deposit_paid_kes, custom_domain, logo_url, brand_color
          ) values (
            ${data.showroomName},
            ${data.location},
            ${data.planTier},
            ${data.subscriptionStatus},
            ${data.subscriptionExpiresAt},
            ${data.subscriptionExpiresAt},
            ${data.slug},
            ${data.whatsappPhone},
            ${data.setupDepositPaidKes},
            ${data.customDomain},
            ${data.logoUrl},
            ${data.brandColor}
          )
          returning id
        `;
        if (!dealer) throw new Error("Could not create the dealer account.");

        const ownerUserId = data.ownerTemporaryPassword
          ? await provisionTemporaryLogin({
              email: data.ownerEmail,
              fullName: data.ownerName,
              password: data.ownerTemporaryPassword,
            })
          : null;
        const [owner] = await transaction<{ id: string }[]>`
          insert into workers (
            dealer_id, full_name, email, workspace_role, auth_user_id
          )
          values (
            ${dealer.id}, ${data.ownerName}, ${data.ownerEmail}, 'OWNER', ${ownerUserId}
          )
          returning id
        `;
        if (!owner)
          throw new Error("Could not create the dealer owner account.");

        return {
          dealerId: dealer.id,
          ownerWorkerId: owner.id,
          loginCreated: ownerUserId !== null,
        };
      },
    );
  });

export const updateDealerAccount = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof updateDealerSchema>) =>
    updateDealerSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const actor = principal(context);
    return withRailwayTransaction(
      { ...actor, superAdmin: true, allowMaintenance: true },
      async (transaction) => {
        const [dealer] = await transaction<{ id: string }[]>`
          update dealers set
            showroom_name = ${data.showroomName},
            location = ${data.location},
            slug = ${data.slug},
            whatsapp_phone = ${data.whatsappPhone},
            plan_tier = ${data.planTier},
            subscription_status = ${data.subscriptionStatus},
            subscription_expires_at = ${data.subscriptionExpiresAt},
            current_period_end = ${data.subscriptionExpiresAt},
            setup_deposit_paid_kes = ${data.setupDepositPaidKes},
            custom_domain = ${data.customDomain},
            custom_domain_verified = case
              when custom_domain is distinct from ${data.customDomain} then false
              else custom_domain_verified
            end,
            logo_url = ${data.logoUrl},
            brand_color = ${data.brandColor},
            updated_at = now()
          where id = ${data.dealerId}
          returning id
        `;
        if (!dealer)
          throw new Error(
            "Yard not found. Refresh the dashboard and try again.",
          );

        await transaction`
          select upsert_developer_yard_owner(
            ${dealer.id}, ${data.ownerName}, ${data.ownerEmail}
          )
        `;

        return { dealerId: dealer.id };
      },
    );
  });
