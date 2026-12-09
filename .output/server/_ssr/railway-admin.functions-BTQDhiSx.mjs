import { o as withRailwayTransaction, t as getRailwayClient } from "./railway.server-CvAf2UI0.mjs";
import { d as getRequest, l as createServerFn, v as setResponseStatus } from "./createServerFn-CRTFl95-.mjs";
import { S as string, _ as number, c as array, d as discriminatedUnion, h as literal, l as boolean, o as _enum, v as object } from "../_libs/zod.mjs";
import { c as requireRailwayAuth, i as getRailwayAuth, l as requireRailwayAuthAllowingTemporaryPassword } from "./railway-auth-middleware-C3VHnHYc.mjs";
import { t as createServerRpc } from "./createServerRpc-CqxWdS2i.mjs";
import { r as billingPlan } from "./billing-plans-CyMNuO12.mjs";
import { t as requireRailwaySystemActiveMiddleware } from "./railway-middleware-WOpgwAq-.mjs";
import { r as normalizeBrand } from "./brand-Bgwfee1J.mjs";
import { r as logbookFileIdFromUrl } from "./logbook-BvCg7Nll.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/railway-admin.functions-BTQDhiSx.js
var uuid = string().uuid();
var money = number().int().safe().nonnegative();
var dealPaymentMethods = [
	"MPESA",
	"BANK_TRANSFER",
	"FINANCING",
	"CASH"
];
var leadStatuses = [
	"NEW",
	"FOLLOWING_UP",
	"CONVERTED",
	"LOST"
];
var brokerLeadStatuses = [
	"NEW",
	"CONTACTED",
	"VIEWING_SCHEDULED",
	"NEGOTIATING",
	"SOLD",
	"LOST"
];
var createCarSchema = object({
	dealerId: uuid.optional(),
	brand: string().trim().min(1).max(80).transform(normalizeBrand),
	model: string().trim().min(1).max(120),
	chassisNumber: string().trim().min(1).max(100).nullable().optional(),
	registrationNumber: string().trim().max(40).nullable().optional(),
	sellingPrice: money.positive(),
	stageId: uuid,
	year: number().int().min(1900).max(2100),
	mileageKm: number().int().nonnegative(),
	engineCc: number().int().positive().nullable().optional(),
	transmission: string().trim().min(1).max(40),
	fuel: string().trim().min(1).max(40),
	color: string().trim().max(60).nullable().optional(),
	bodyType: string().trim().max(60).nullable().optional(),
	drive: string().trim().max(60).nullable().optional(),
	bookingDepositKsh: money,
	etaDate: string().date().nullable().optional(),
	images: array(string().trim().min(1).max(500)).max(12).default([]),
	videoUrl: string().url().max(500).refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) URL.").nullable().optional(),
	description: string().trim().max(2e3).nullable().optional(),
	bayLocation: string().trim().max(60).nullable().optional(),
	sourceCountry: string().trim().max(80).nullable().optional(),
	sourceSeller: string().trim().max(160).nullable().optional(),
	titleStatus: string().trim().max(80).nullable().optional(),
	logbookNumber: string().trim().max(100).nullable().optional(),
	logbookFileUrl: string().regex(/^\/api\/logbooks\/[0-9a-f-]{36}$/i).nullable().optional(),
	importEntryNumber: string().trim().max(100).nullable().optional(),
	conditionGrade: string().trim().max(40).nullable().optional(),
	accidentHistory: string().trim().max(1e3).nullable().optional(),
	serviceHistory: string().trim().max(1e3).nullable().optional(),
	inspectionNotes: string().trim().max(2e3).nullable().optional(),
	cifPurchasePrice: money,
	kraImportDuty: money,
	portClearanceFees: money,
	flatbedTransport: money,
	brokerWholesalePrice: money,
	brokerCommissionRatePercent: number().min(0).max(100)
});
var updateCarSchema = object({
	dealerId: uuid.optional(),
	carId: uuid,
	brand: string().trim().min(1).max(80).transform(normalizeBrand),
	model: string().trim().min(1).max(120),
	chassisNumber: string().trim().min(1).max(100).nullable(),
	registrationNumber: string().trim().max(40).nullable(),
	sellingPrice: money.positive(),
	stageId: uuid,
	year: number().int().min(1900).max(2100),
	mileageKm: number().int().nonnegative(),
	engineCc: number().int().positive().nullable(),
	transmission: string().trim().min(1).max(40),
	fuel: string().trim().min(1).max(40),
	color: string().trim().max(60).nullable(),
	bodyType: string().trim().max(60).nullable(),
	drive: string().trim().max(60).nullable(),
	bookingDepositKsh: money,
	etaDate: string().date().nullable(),
	images: array(string().trim().min(1).max(500)).max(12),
	videoUrl: string().url().max(500).refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) URL.").nullable(),
	description: string().trim().max(2e3).nullable(),
	cifPurchasePrice: money,
	kraImportDuty: money,
	portClearanceFees: money,
	flatbedTransport: money,
	brokerWholesalePrice: money,
	brokerCommissionRatePercent: number().min(0).max(100),
	bayLocation: string().trim().max(60).nullable(),
	sourceCountry: string().trim().max(80).nullable(),
	sourceSeller: string().trim().max(160).nullable(),
	titleStatus: string().trim().max(80).nullable(),
	logbookNumber: string().trim().max(100).nullable(),
	logbookFileUrl: string().regex(/^\/api\/logbooks\/[0-9a-f-]{36}$/i).nullable(),
	importEntryNumber: string().trim().max(100).nullable(),
	conditionGrade: string().trim().max(40).nullable(),
	accidentHistory: string().trim().max(1e3).nullable(),
	serviceHistory: string().trim().max(1e3).nullable(),
	inspectionNotes: string().trim().max(2e3).nullable()
});
function rejectPlanLimit(message) {
	setResponseStatus(403);
	throw new Error(message);
}
var stageFields = {
	name: string().trim().min(1).max(60),
	isPublic: boolean(),
	isAvailable: boolean()
};
var createYardStageSchema = object(stageFields);
var updateYardStageSchema = object({
	stageId: uuid,
	...stageFields
});
var customDomainSchema = object({ customDomain: string().trim().toLowerCase().max(253).regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/, "Enter a valid domain name.").nullable().transform((value) => value?.replace(/^www\./, "") ?? null) });
var yardBrandingSchema = object({
	logoUrl: string().trim().max(2048).nullable().superRefine((value, context) => {
		if (!value) return;
		if (/^\/api\/vehicle-images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) return;
		try {
			const url = new URL(value);
			if (url.protocol === "https:" || url.protocol === "http:") return;
		} catch {}
		context.addIssue({
			code: "custom",
			message: "Enter an HTTP(S) URL or upload a logo image."
		});
	}),
	brandColor: string().regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid six-digit hex color.")
});
var customerDepositSettingsSchema = object({
	depositEnabled: boolean(),
	depositAmountKsh: number().int().positive().safe().nullable(),
	paymentMethod: _enum([
		"paybill",
		"till",
		"pochi",
		"phone"
	]),
	paymentNumber: string().trim().max(40),
	paymentAccount: string().trim().max(100).nullable(),
	paymentAccountName: string().trim().max(120),
	whatsappPhone: string().trim().max(24).regex(/^[+()\d\s-]*$/, "Enter a valid phone number.")
}).superRefine((settings, context) => {
	if (!settings.depositEnabled) return;
	if (settings.depositAmountKsh === null) context.addIssue({
		code: "custom",
		path: ["depositAmountKsh"],
		message: "Enter the deposit amount."
	});
	if (!settings.paymentNumber) context.addIssue({
		code: "custom",
		path: ["paymentNumber"],
		message: "Enter the M-Pesa payment number."
	});
	if (!settings.paymentAccountName) context.addIssue({
		code: "custom",
		path: ["paymentAccountName"],
		message: "Enter the registered account name."
	});
	if (settings.paymentMethod === "paybill" && !settings.paymentAccount) context.addIssue({
		code: "custom",
		path: ["paymentAccount"],
		message: "Enter the Paybill account number."
	});
});
var reviewCustomerDepositSchema = object({
	reservationId: uuid,
	action: _enum(["verify", "reject"])
});
var moveYardStageSchema = object({
	stageId: uuid,
	direction: _enum(["up", "down"])
});
var deleteYardStageSchema = object({
	stageId: uuid,
	moveCarsToStageId: uuid
});
var moveVehicleStageSchema = object({
	carId: uuid,
	stageId: uuid
});
var deleteVehicleSchema = object({ carId: uuid });
var deleteVehicleImageUploadsSchema = object({ imageIds: array(uuid).max(12) });
var setAccountPasswordSchema = object({ newPassword: string().min(8).max(128) });
var resolveYardPortalSchema = object({
	slug: string().trim().min(1).max(80),
	role: _enum([
		"owner",
		"manager",
		"sales",
		"broker"
	])
});
var temporaryPassword = string().min(8).max(128);
var changeTemporaryPasswordSchema = object({
	currentPassword: string().min(1).max(128),
	newPassword: temporaryPassword
});
var submitBrokerLeadSchema = object({
	yardId: uuid.optional(),
	carId: uuid,
	customerName: string().trim().min(1).max(160),
	customerPhone: string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/)
});
var getBrokerDashboardSchema = object({ yardId: uuid.optional() });
var getSalespersonDashboardSchema = object({ yardId: uuid.optional() });
var recordVehicleSaleSchema = object({
	carId: uuid,
	brokerWorkerId: uuid.nullable(),
	salespersonWorkerId: uuid.nullable().default(null),
	allowPreOrder: boolean().default(false),
	finalSalePrice: money.positive()
});
var phoneField = string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/, "Enter a valid phone number.");
var partnershipRequestSchema = discriminatedUnion("requestType", [object({
	requestType: literal("yard_registration"),
	fullName: string().trim().min(2).max(160),
	email: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	phone: phoneField,
	yardName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	selectedPlanTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	notes: string().trim().max(1e3).nullable().default(null)
}), object({
	requestType: _enum(["independent_broker", "referral_partner"]),
	fullName: string().trim().min(2).max(160),
	email: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	phone: phoneField,
	location: string().trim().min(2).max(160),
	notes: string().trim().max(1e3).nullable().default(null)
})]);
var yardRegistrationSchema = object({
	fullName: string().trim().min(2).max(160),
	phone: phoneField,
	yardName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	selectedPlanTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	notes: string().trim().max(1e3).nullable().default(null)
});
var partnershipRequestStatusSchema = object({
	requestId: uuid,
	status: _enum([
		"pending",
		"approved",
		"rejected"
	]),
	response: string().trim().max(1e3)
});
var submitDealSchema = object({
	carId: uuid,
	clientName: string().trim().min(1).max(160),
	clientPhone: phoneField,
	agreedPrice: money.positive(),
	paymentMethod: _enum(dealPaymentMethods),
	brokerWorkerId: uuid.nullable().default(null),
	note: string().trim().max(500).nullable().default(null),
	leadId: uuid.nullable().default(null)
});
var createLeadSchema = object({
	clientName: string().trim().min(1).max(160),
	clientPhone: phoneField.nullable().default(null),
	carId: uuid.nullable().default(null),
	note: string().trim().max(500).nullable().default(null)
});
var updateLeadSchema = object({
	leadId: uuid,
	status: _enum(leadStatuses)
});
var updateBrokerLeadStatusSchema = object({
	leadId: uuid,
	status: _enum(brokerLeadStatuses)
});
var reviewDealSchema = object({
	dealId: uuid,
	action: _enum([
		"verify_deposit",
		"approve",
		"reject"
	]),
	reason: string().trim().max(300).nullable().default(null),
	agreedPrice: money.positive().optional()
});
var markCommissionPaidSchema = object({ saleId: uuid });
var setCommissionRateSchema = object({
	workerId: uuid,
	ratePercent: number().min(0).max(100)
});
var createDealerSchema = object({
	showroomName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	slug: string().trim().toLowerCase().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the yard slug."),
	whatsappPhone: string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/, "Enter a valid contact number."),
	ownerName: string().trim().min(2).max(160),
	ownerEmail: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	ownerTemporaryPassword: temporaryPassword.nullable().optional(),
	planTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	subscriptionStatus: _enum([
		"trial",
		"active",
		"suspended"
	]),
	setupDepositPaidKes: number().int().nonnegative(),
	subscriptionExpiresAt: string().datetime().refine((value) => Number.isFinite(new Date(value).getTime())),
	customDomain: customDomainSchema.shape.customDomain,
	logoUrl: yardBrandingSchema.shape.logoUrl,
	brandColor: string().trim().regex(/^#[0-9a-f]{6}$/i)
});
var updateDealerSchema = object({
	dealerId: string().trim().min(1),
	showroomName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	slug: string().trim().toLowerCase().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the yard slug."),
	whatsappPhone: string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/, "Enter a valid contact number."),
	ownerName: string().trim().min(2).max(160),
	ownerEmail: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	planTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	subscriptionStatus: _enum([
		"trial",
		"active",
		"suspended"
	]),
	setupDepositPaidKes: number().int().nonnegative(),
	subscriptionExpiresAt: string().datetime().refine((value) => Number.isFinite(new Date(value).getTime())),
	customDomain: customDomainSchema.shape.customDomain,
	logoUrl: yardBrandingSchema.shape.logoUrl,
	brandColor: string().trim().regex(/^#[0-9a-f]{6}$/i)
});
async function provisionTemporaryLogin(input) {
	const { internalAdapter, password } = await getRailwayAuth().$context;
	const email = input.email.trim().toLowerCase();
	if (await internalAdapter.findUserByEmail(email)) return null;
	const user = await internalAdapter.createUser({
		email,
		name: input.fullName,
		emailVerified: false,
		mustChangePassword: true
	}, { method: "admin" });
	await internalAdapter.linkAccount({
		userId: user.id,
		providerId: "credential",
		accountId: user.id,
		password: await password.hash(input.password)
	});
	return user.id;
}
async function loadLoginStatuses(userIds) {
	const statuses = /* @__PURE__ */ new Map();
	if (userIds.length === 0) return statuses;
	const sql = getRailwayClient();
	const rows = await sql`
    select u.id::text as id, u."mustChangePassword" as must_change,
      exists (select 1 from account a where a."userId" = u.id and a."providerId" = 'google') as has_google,
      exists (select 1 from account a where a."userId" = u.id and a."providerId" = 'credential') as has_password
    from "user" u
    where u.id::text in ${sql(userIds)}
  `;
	for (const row of rows) statuses.set(row.id, row.has_google ? row.has_password ? "GOOGLE_AND_PASSWORD" : "GOOGLE" : row.must_change ? "TEMPORARY_PASSWORD" : "PASSWORD");
	return statuses;
}
function principal(context) {
	return {
		userId: uuid.parse(context.userId),
		workerEmail: typeof context.claims.email === "string" ? context.claims.email : "unknown"
	};
}
async function assertSuperAdmin(context) {
	const email = typeof context.claims.email === "string" ? context.claims.email.trim().toLowerCase() : "";
	if (!context.emailVerified || !email) throw new Error("Unauthorized: super-admin access required.");
	const [admin] = await getRailwayClient()`
    select 1 as ok from platform_admins where email = ${email}
  `;
	if (!admin) throw new Error("Unauthorized: super-admin access required.");
}
async function assertDealerWorker(transaction, dealerId, userId, allowedRoles) {
	const rows = await transaction`
    select w.id, w.auth_user_id, w.email, w.workspace_role
    from workers w
    join dealers d on d.id = w.dealer_id
    where w.dealer_id = ${dealerId}
      and w.auth_user_id = ${userId}
      and w.is_active
      and d.is_active
      and d.subscription_status in ('trial', 'active')
      and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      and (
        (${allowedRoles.includes("OWNER")} and w.workspace_role = 'OWNER')
        or (${allowedRoles.includes("YARD_MANAGER")} and w.workspace_role = 'YARD_MANAGER')
        or (${allowedRoles.includes("SALESPERSON")} and w.workspace_role = 'SALESPERSON')
        or (${allowedRoles.includes("BROKER")} and w.workspace_role = 'BROKER')
      )
    limit 1
  `;
	if (!rows[0]) throw new Error("Unauthorized: active dealer membership required.");
	return rows[0];
}
async function resolveCurrentDealerId(transaction, userId, requestedDealerId, allowedRoles = []) {
	if (requestedDealerId) return requestedDealerId;
	const [membership] = await transaction`
    select w.dealer_id
    from workers w
    join dealers d on d.id = w.dealer_id
    where w.auth_user_id = ${userId}
      and w.is_active
      and d.is_active
      and d.subscription_status in ('trial', 'active')
      and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      and (
        (${allowedRoles.includes("OWNER")} and w.workspace_role = 'OWNER')
        or (${allowedRoles.includes("YARD_MANAGER")} and w.workspace_role = 'YARD_MANAGER')
        or (${allowedRoles.includes("SALESPERSON")} and w.workspace_role = 'SALESPERSON')
        or (${allowedRoles.includes("BROKER")} and w.workspace_role = 'BROKER')
      )
    order by w.created_at asc
    limit 1
  `;
	if (!membership) throw new Error("No active yard worker account is linked to this sign-in.");
	return membership.dealer_id;
}
async function requireYardStage(transaction, yardId, stageId) {
	const [stage] = await transaction`
    select id, is_public, name from yard_stages
    where id = ${stageId} and yard_id = ${yardId}
  `;
	if (!stage) throw new Error("Choose a valid inventory stage for this yard.");
	return stage;
}
async function assertUniqueStageName(transaction, yardId, name, exceptStageId) {
	const [existing] = await transaction`
    select id from yard_stages
    where yard_id = ${yardId}
      and lower(btrim(name)) = lower(btrim(${name}))
      and (${exceptStageId}::uuid is null or id <> ${exceptStageId})
  `;
	if (existing) throw new Error("A stage with this name already exists.");
}
var createCarWithImportCosts_createServerFn_handler = createServerRpc({
	id: "8fc7e7a4c3a4d86225b20aab1c2739d6a5e911cb708aa61224096bb616b5cdd4",
	name: "createCarWithImportCosts",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => createCarWithImportCosts.__executeServer(opts));
var createCarWithImportCosts = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createCarSchema.parse(input)).handler(createCarWithImportCosts_createServerFn_handler, async ({ data, context }) => {
	if (data.brokerWholesalePrice > data.sellingPrice) throw new Error("Wholesale price cannot exceed the retail listing price.");
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, data.dealerId, ["OWNER", "YARD_MANAGER"]);
		const worker = await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const [dealer] = await transaction`
        select plan_tier, scheduled_plan_tier,
          is_active and subscription_status in ('trial', 'active')
          and coalesce(current_period_end, subscription_expires_at) > now() as active
        from dealers where id = ${dealerId} for update
      `;
		if (!dealer?.active) throw new Error("Dealer subscription is expired or inactive.");
		const enforcedTier = dealer.scheduled_plan_tier ?? dealer.plan_tier;
		const plan = billingPlan(enforcedTier);
		const vehicleLimit = plan.maxActiveVehicles;
		if (data.videoUrl && !plan.allowVideoUrl) rejectPlanLimit("Vehicle video links are available on Pro Yard and Enterprise.");
		const stage = await requireYardStage(transaction, dealerId, data.stageId);
		const logbookFileId = data.logbookFileUrl ? logbookFileIdFromUrl(data.logbookFileUrl) : null;
		if (data.logbookFileUrl && !logbookFileId) throw new Error("Choose a valid logbook file.");
		if (logbookFileId) {
			const [file] = await transaction`
          select id from private_logbook_files
          where id = ${logbookFileId} and yard_id = ${dealerId}
        `;
			if (!file) throw new Error("Logbook file not found in this yard.");
		}
		if (vehicleLimit !== null && stage.name.toLowerCase() !== "sold") {
			const [inventory] = await transaction`
          select count(*)::integer as count from cars c
          join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
          where c.dealer_id = ${dealerId} and c.deleted_at is null
            and lower(s.name) <> 'sold'
            and not exists (select 1 from vehicle_sales vs where vs.car_id = c.id)
        `;
			if ((inventory?.count ?? 0) >= vehicleLimit) rejectPlanLimit(`Active vehicle limit (${vehicleLimit}/${vehicleLimit}) reached on ${plan.name}. Archive sold cars or upgrade to Pro Yard for unlimited inventory.`);
		}
		const [car] = await transaction`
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
		const [cost] = await transaction`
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
		if (!Number.isSafeInteger(totalTrueCostKsh)) throw new Error("Calculated import cost is outside the safe KSh range.");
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
			createdBy: worker.email
		};
	});
});
var updateDealerCar_createServerFn_handler = createServerRpc({
	id: "d15dc5c84eb71c539061bf6a3975bf64b301b67c9eb10617ae4e6e44edcc6d8d",
	name: "updateDealerCar",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateDealerCar.__executeServer(opts));
var updateDealerCar = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateCarSchema.parse(input)).handler(updateDealerCar_createServerFn_handler, async ({ data, context }) => {
	if (data.brokerWholesalePrice > data.sellingPrice) throw new Error("Wholesale price cannot exceed the retail listing price.");
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, data.dealerId, [
			"OWNER",
			"YARD_MANAGER",
			"SALESPERSON"
		]);
		await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const [dealerPlan] = await transaction`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${dealerId} for update
      `;
		if (!dealerPlan) throw new Error("Yard not found.");
		const plan = billingPlan(dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier);
		if (data.videoUrl && !plan.allowVideoUrl) {
			const [existingCar] = await transaction`
          select video_url from cars
          where id = ${data.carId} and dealer_id = ${dealerId}
        `;
			if (existingCar?.video_url !== data.videoUrl) rejectPlanLimit("Vehicle video links are available on Pro Yard and Enterprise.");
		}
		const stage = await requireYardStage(transaction, dealerId, data.stageId);
		const logbookFileId = data.logbookFileUrl ? logbookFileIdFromUrl(data.logbookFileUrl) : null;
		if (data.logbookFileUrl && !logbookFileId) throw new Error("Choose a valid logbook file.");
		if (logbookFileId) {
			const [file] = await transaction`
          select id from private_logbook_files
          where id = ${logbookFileId} and yard_id = ${dealerId}
        `;
			if (!file) throw new Error("Logbook file not found in this yard.");
		}
		const [car] = await transaction`
        update cars
        set brand = ${data.brand},
          model = ${data.model},
          chassis_number = ${data.chassisNumber},
                    registration_number = ${data.registrationNumber},
          selling_price = ${data.sellingPrice},
          stage_id = ${stage.id},
          is_published = ${stage.is_public},
          year = ${data.year},
          mileage_km = ${data.mileageKm},
          engine_cc = ${data.engineCc},
          transmission = ${data.transmission},
          fuel = ${data.fuel},
          color = ${data.color},
          body_type = ${data.bodyType},
          drive = ${data.drive},
          booking_deposit_ksh = ${data.bookingDepositKsh},
          eta_date = ${data.etaDate},
          images = ${data.images},
          video_url = ${data.videoUrl},
          description = ${data.description},
          bay_location = ${data.bayLocation},
          source_country = ${data.sourceCountry},
          source_seller = ${data.sourceSeller},
          title_status = ${data.titleStatus},
          logbook_number = ${data.logbookNumber},
          logbook_file_url = ${data.logbookFileUrl},
          logbook_uploaded_at = case
            when ${data.logbookFileUrl} is distinct from logbook_file_url
              then case when ${data.logbookFileUrl} is null then null else now() end
            else logbook_uploaded_at
          end,
          import_entry_number = ${data.importEntryNumber},
          condition_grade = ${data.conditionGrade},
          accident_history = ${data.accidentHistory},
          service_history = ${data.serviceHistory},
          inspection_notes = ${data.inspectionNotes},
          updated_at = now()
        where id = ${data.carId}
          and dealer_id = ${dealerId}
          and deleted_at is null
          and not exists (
            select 1 from vehicle_sales vs where vs.car_id = cars.id
          )
        returning id
      `;
		if (!car) throw new Error("Vehicle not found in your yard or it has already been sold.");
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
async function ownerYardId(transaction, userId) {
	const yardId = await resolveCurrentDealerId(transaction, userId, void 0, ["OWNER"]);
	await assertDealerWorker(transaction, yardId, userId, ["OWNER"]);
	return yardId;
}
var createYardStage_createServerFn_handler = createServerRpc({
	id: "ead6aa6abe58bb3ac349544219b99a36757716fff8ca833a36543059c0e86db9",
	name: "createYardStage",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => createYardStage.__executeServer(opts));
var createYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createYardStageSchema.parse(input)).handler(createYardStage_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await ownerYardId(transaction, actor.userId);
		await assertUniqueStageName(transaction, yardId, data.name, null);
		const [stage] = await transaction`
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
var updateCustomerDepositSettings_createServerFn_handler = createServerRpc({
	id: "2ce88834f91faa78ad0c86b1b5fecda19f8a5d6c5dfc07ea7a06f5bbf2797636",
	name: "updateCustomerDepositSettings",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateCustomerDepositSettings.__executeServer(opts));
var updateCustomerDepositSettings = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => customerDepositSettingsSchema.parse(input)).handler(updateCustomerDepositSettings_createServerFn_handler, async ({ data, context }) => {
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
var updateYardCustomDomain_createServerFn_handler = createServerRpc({
	id: "aa16fe8bcc8b2ff53b976e8986a9320626058e0d7d5c8aad11cee3cbed4db132",
	name: "updateYardCustomDomain",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateYardCustomDomain.__executeServer(opts));
var updateYardCustomDomain = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => customDomainSchema.parse(input)).handler(updateYardCustomDomain_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await ownerYardId(transaction, actor.userId);
		const [dealer] = await transaction`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${yardId} for update
      `;
		if (!dealer) throw new Error("Yard not found.");
		const plan = billingPlan(dealer.scheduled_plan_tier ?? dealer.plan_tier);
		if (data.customDomain && !plan.allowCustomDomain) rejectPlanLimit("Custom domains are available on Enterprise.");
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
		return {
			yardId,
			customDomain: data.customDomain
		};
	});
});
var updateYardBranding_createServerFn_handler = createServerRpc({
	id: "fc1f6131915a1b1c6212754af5a146ffbca18e60c02bfffe3d9595df4537c97f",
	name: "updateYardBranding",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateYardBranding.__executeServer(opts));
var updateYardBranding = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => yardBrandingSchema.parse(input)).handler(updateYardBranding_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await ownerYardId(transaction, actor.userId);
		const [dealer] = await transaction`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${yardId} for update
      `;
		if (!dealer) throw new Error("Yard not found.");
		if ((dealer.scheduled_plan_tier ?? dealer.plan_tier) !== "enterprise") rejectPlanLimit("White-label branding is available on Enterprise.");
		await transaction`
        update dealers
        set logo_url = ${data.logoUrl},
          brand_color = ${data.brandColor},
          updated_at = now()
        where id = ${yardId}
      `;
		return {
			yardId,
			logoUrl: data.logoUrl,
			brandColor: data.brandColor
		};
	});
});
var updateYardStage_createServerFn_handler = createServerRpc({
	id: "1478b61ccca34f6c1aede24b51515675e5f50269bf1c5dfb1f5822c448255e99",
	name: "updateYardStage",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateYardStage.__executeServer(opts));
var updateYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateYardStageSchema.parse(input)).handler(updateYardStage_createServerFn_handler, async ({ data, context }) => {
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
var moveYardStage_createServerFn_handler = createServerRpc({
	id: "f9a223713bef5f0acea02153a15002c7ac1a787448b59bfb8a32c8b57a1a9c25",
	name: "moveYardStage",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => moveYardStage.__executeServer(opts));
var moveYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => moveYardStageSchema.parse(input)).handler(moveYardStage_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await ownerYardId(transaction, actor.userId);
		const ordered = (await transaction`
        select id from yard_stages where yard_id = ${yardId}
        order by position, created_at, id for update
      `).map((stage) => stage.id);
		const index = ordered.indexOf(data.stageId);
		if (index < 0) throw new Error("Stage not found in your yard.");
		const target = data.direction === "up" ? index - 1 : index + 1;
		const moved = ordered[index];
		const displaced = ordered[target];
		if (moved !== void 0 && displaced !== void 0) {
			ordered[index] = displaced;
			ordered[target] = moved;
		}
		for (const [position, id] of ordered.entries()) await transaction`
          update yard_stages set position = ${position + 1}
          where id = ${id} and yard_id = ${yardId}
        `;
		return { moved: true };
	});
});
var deleteYardStage_createServerFn_handler = createServerRpc({
	id: "a52089c62e32beea3c4dc7558facb5ce9ddc3cc46867634688309337f13a1c0e",
	name: "deleteYardStage",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => deleteYardStage.__executeServer(opts));
var deleteYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => deleteYardStageSchema.parse(input)).handler(deleteYardStage_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await ownerYardId(transaction, actor.userId);
		if (data.stageId === data.moveCarsToStageId) throw new Error("Choose a different stage to move the cars to.");
		await requireYardStage(transaction, yardId, data.stageId);
		const target = await requireYardStage(transaction, yardId, data.moveCarsToStageId);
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
var moveVehicleStage_createServerFn_handler = createServerRpc({
	id: "1edecb8fbe74391a4733744086cd425a7d2290f2b383fa175b9c3714a2c5f0df",
	name: "moveVehicleStage",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => moveVehicleStage.__executeServer(opts));
var moveVehicleStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => moveVehicleStageSchema.parse(input)).handler(moveVehicleStage_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		await assertDealerWorker(transaction, yardId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const stage = await requireYardStage(transaction, yardId, data.stageId);
		const [car] = await transaction`
        update cars
        set stage_id = ${stage.id}, is_published = ${stage.is_public},
          updated_at = now()
        where id = ${data.carId}
          and dealer_id = ${yardId}
          and deleted_at is null
          and not exists (select 1 from vehicle_sales vs where vs.car_id = cars.id)
        returning id
      `;
		if (!car) throw new Error("Vehicle not found in your yard or it has already been sold.");
		return { carId: car.id };
	});
});
var deleteDealerVehicle_createServerFn_handler = createServerRpc({
	id: "274cfbe80dd8ff5b4628834f0860ba594df5c7c3ca7864eefe74a16f51627989",
	name: "deleteDealerVehicle",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => deleteDealerVehicle.__executeServer(opts));
var deleteDealerVehicle = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => deleteVehicleSchema.parse(input)).handler(deleteDealerVehicle_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const yardId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		await assertDealerWorker(transaction, yardId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const [car] = await transaction`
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
var deleteVehicleImageUploads_createServerFn_handler = createServerRpc({
	id: "ba0decb072e5dca12b9dfedefa98fa9e34bc76d1041674716426aedd16c70bc7",
	name: "deleteVehicleImageUploads",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => deleteVehicleImageUploads.__executeServer(opts));
var deleteVehicleImageUploads = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => deleteVehicleImageUploadsSchema.parse(input)).handler(deleteVehicleImageUploads_createServerFn_handler, async ({ data, context }) => {
	if (data.imageIds.length === 0) return { deleted: 0 };
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, [
			"OWNER",
			"YARD_MANAGER",
			"SALESPERSON"
		]);
		await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		return { deleted: (await transaction`
        delete from vehicle_images
        where id in ${transaction(data.imageIds)} and yard_id = ${dealerId}
        returning id
      `).length };
	});
});
var getBrokerDashboard_createServerFn_handler = createServerRpc({
	id: "1eed6f76646041212e0c3b2289f1849f09946135e4fc35337753a0759be8cb9c",
	name: "getBrokerDashboard",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => getBrokerDashboard.__executeServer(opts));
var getBrokerDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => getBrokerDashboardSchema.parse(input)).handler(getBrokerDashboard_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, data.yardId, ["BROKER"]);
		const worker = await assertDealerWorker(transaction, dealerId, actor.userId, ["BROKER"]);
		const [yard] = await transaction`
        select id, slug, showroom_name as name, plan_tier,
          scheduled_plan_tier from dealers where id = ${dealerId}
      `;
		if (!yard) throw new Error("The assigned car yard could not be found.");
		const effectiveTier = yard.scheduled_plan_tier ?? yard.plan_tier;
		const yards = await transaction`
        select d.id, d.slug, d.showroom_name as name
        from workers w
        join dealers d on d.id = w.dealer_id
        where w.auth_user_id = ${actor.userId}
          and w.is_active
          and w.workspace_role = 'BROKER'
          and d.is_active
          and d.subscription_status in ('trial', 'active')
          and coalesce(d.current_period_end, d.subscription_expires_at) > now()
        order by d.showroom_name, d.slug
      `;
		const cars = await transaction`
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
		const leads = await transaction`
          select l.id, l.car_id, l.customer_name, l.customer_phone, l.status,
            l.created_at::text, c.brand, c.model, c.year
          from (
            select id, car_id, customer_name, customer_phone, status, created_at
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
              d.created_at
            from vehicle_deals d
            where d.broker_worker_id = ${worker.id}
              and d.source = 'broker'
          ) l
          join cars c on c.id = l.car_id
          order by l.created_at desc
          limit 100
        `;
		const commissions = await transaction`
          select vs.id, vs.final_sale_price::text, vs.commission_rate_percent::text,
            vs.commission_amount::text, vs.sold_at::text,
            vs.broker_commission_paid_at::text, c.brand, c.model, c.year
          from vehicle_sales vs
          join cars c on c.id = vs.car_id
          where vs.broker_worker_id = ${worker.id}
          order by vs.sold_at desc
          limit 100
        `;
		const [activeLeadCount] = await transaction`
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
		if (!activeLeadCount) throw new Error("Could not calculate active broker leads.");
		const referralActivity = await transaction`
        select a.id, a.activity_type, a.customer_name, a.customer_phone,
          a.created_at::text, c.brand, c.model, c.year
        from broker_referral_activity a
        left join cars c on c.id = a.car_id and c.dealer_id = a.yard_id
        where a.broker_worker_id = ${worker.id}
          and a.yard_id = ${dealerId}
        order by a.created_at desc
        limit 50
      `;
		const [earned] = await transaction`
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
			yards,
			cars,
			leads,
			referralActivity,
			commissions,
			commissionEarnedKsh: earned.commission_earned,
			activeLeadCount: Number(activeLeadCount.count),
			referralActivityCount: referralActivity.length
		};
	});
});
var submitBrokerLead_createServerFn_handler = createServerRpc({
	id: "b0e6ea49962aa652a948265731590ce5f5bf097c91cc56a51884149c2a22dd8d",
	name: "submitBrokerLead",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => submitBrokerLead.__executeServer(opts));
var submitBrokerLead = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => submitBrokerLeadSchema.parse(input)).handler(submitBrokerLead_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, data.yardId, ["BROKER"]);
		const worker = await assertDealerWorker(transaction, dealerId, actor.userId, ["BROKER"]);
		let deal;
		try {
			[deal] = await transaction`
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
			if (error.code === "23505") throw new Error("This vehicle already has a lead or deal waiting for the yard.");
			throw error;
		}
		if (!deal) throw new Error("Vehicle not found, not broker-enabled, or no longer available.");
		return {
			leadId: deal.id,
			dealId: deal.id
		};
	});
});
var updateBrokerLeadStatus_createServerFn_handler = createServerRpc({
	id: "87f34bf8cff8aca493b920b02d6919304a4140b824236454ea9aa29b41c2ee04",
	name: "updateBrokerLeadStatus",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateBrokerLeadStatus.__executeServer(opts));
var updateBrokerLeadStatus = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateBrokerLeadStatusSchema.parse(input)).handler(updateBrokerLeadStatus_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const [lead] = await transaction`
        update broker_leads
        set status = ${data.status}
        where id = ${data.leadId} and yard_id = ${dealerId}
        returning id
      `;
		if (!lead) throw new Error("Lead not found or no longer belongs to this yard.");
		return {
			leadId: lead.id,
			status: data.status
		};
	});
});
async function insertCompletedSale(transaction, input) {
	const [target] = await transaction`
    select s.is_available
    from cars c
    join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
    where c.id = ${input.carId} and c.dealer_id = ${input.dealerId}
      and c.deleted_at is null
  `;
	if (!target) throw new Error("Vehicle not found or a completed sale is already recorded.");
	if (!target.is_available && !input.allowPreOrder) throw new Error("This vehicle has not reached the yard yet. Confirm it as a pre-order sale to record it.");
	const [sale] = await transaction`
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
	if (!sale) throw new Error("Vehicle not found or a completed sale is already recorded.");
	const [car] = await transaction`
    update cars
    set is_published = false, updated_at = now()
    where id = ${input.carId} and dealer_id = ${input.dealerId}
    returning id
  `;
	if (!car) throw new Error("Could not mark the sold vehicle unavailable.");
	return {
		saleId: sale.id,
		commissionAmountKsh: Number(sale.commission_amount),
		commissionRatePercent: Number(sale.commission_rate_percent)
	};
}
var recordCompletedVehicleSale_createServerFn_handler = createServerRpc({
	id: "5d1a3b1a1fc997150819528b423e7ca266f9f1fd91827d5e31faa0582e7a3d0e",
	name: "recordCompletedVehicleSale",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => recordCompletedVehicleSale.__executeServer(opts));
var recordCompletedVehicleSale = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => recordVehicleSaleSchema.parse(input)).handler(recordCompletedVehicleSale_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		return insertCompletedSale(transaction, {
			dealerId,
			recordedByWorkerId: (await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"])).id,
			carId: data.carId,
			brokerWorkerId: data.brokerWorkerId,
			salespersonWorkerId: data.salespersonWorkerId,
			finalSalePrice: data.finalSalePrice,
			allowPreOrder: data.allowPreOrder
		});
	});
});
var getSalespersonDashboard_createServerFn_handler = createServerRpc({
	id: "81ee5f6e5651e299f58647b120a6f7b03a5d283f835fc454218dc929cd848b8a",
	name: "getSalespersonDashboard",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => getSalespersonDashboard.__executeServer(opts));
var getSalespersonDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => getSalespersonDashboardSchema.parse(input)).handler(getSalespersonDashboard_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, data.yardId, ["SALESPERSON"]);
		const worker = await assertDealerWorker(transaction, dealerId, actor.userId, ["SALESPERSON"]);
		const [dealer] = await transaction`select showroom_name, slug from dealers where id = ${dealerId}`;
		if (!dealer) throw new Error("The assigned car yard could not be found.");
		const [self] = await transaction`
        select full_name, commission_rate_percent::text
        from workers where id = ${worker.id}
      `;
		if (!self) throw new Error("Your worker account could not be found.");
		const cars = await transaction`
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
		const held = await transaction`
        select yard_held_car_ids(${dealerId}) as car_id
      `;
		const brokers = await transaction`
        select id, full_name from workers
        where dealer_id = ${dealerId} and workspace_role = 'BROKER' and is_active
        order by full_name
      `;
		const deals = await transaction`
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
		const leads = await transaction`
        select l.id, l.client_name, l.client_phone, l.note, l.status, l.car_id,
          l.created_at::text, c.brand, c.model, c.year
        from walk_in_leads l
        left join cars c on c.id = l.car_id
        where l.salesperson_worker_id = ${worker.id}
        order by l.created_at desc
        limit 100
      `;
		const sales = await transaction`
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
		const [totals] = await transaction`
        select count(*)::text as units,
          coalesce(sum(salesperson_commission_amount), 0)::text as earned,
          coalesce(sum(salesperson_commission_amount) filter (
            where salesperson_commission_paid_at is null
          ), 0)::text as pending
        from vehicle_sales
        where salesperson_worker_id = ${worker.id}
      `;
		if (!totals) throw new Error("Could not calculate your sales summary.");
		const stages = await transaction`
        select id, name, is_available from yard_stages
        where yard_id = ${dealerId} and is_public
        order by position, created_at, id
      `;
		return {
			workerId: worker.id,
			fullName: self.full_name,
			commissionRatePercent: Number(self.commission_rate_percent),
			yardName: dealer.showroom_name,
			yardSlug: dealer.slug,
			stages: [...stages],
			cars: [...cars],
			heldCarIds: held.map((row) => row.car_id),
			brokers: [...brokers],
			deals: [...deals],
			leads: [...leads],
			sales: [...sales],
			summary: {
				unitsSold: Number(totals.units),
				commissionEarnedKsh: Number(totals.earned),
				pendingPayoutKsh: Number(totals.pending)
			}
		};
	});
});
var submitVehicleDeal_createServerFn_handler = createServerRpc({
	id: "eaac73718462b11d2b8f26e279df90e49b78757c7e9a4ab8c42ee187128c27ec",
	name: "submitVehicleDeal",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => submitVehicleDeal.__executeServer(opts));
var submitVehicleDeal = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => submitDealSchema.parse(input)).handler(submitVehicleDeal_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["SALESPERSON"]);
		const worker = await assertDealerWorker(transaction, dealerId, actor.userId, ["SALESPERSON"]);
		const [car] = await transaction`
        select c.id
        from cars c
        join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
        where c.id = ${data.carId} and c.dealer_id = ${dealerId}
          and c.deleted_at is null and s.is_public
          and not car_is_sold(c.id)
      `;
		if (!car) throw new Error("Vehicle not found or no longer available to sell.");
		let deal;
		try {
			[deal] = await transaction`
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
			if (error.code === "23505") throw new Error("This vehicle already has a deal waiting for manager approval.");
			throw error;
		}
		if (!deal) throw new Error("Could not submit the deal.");
		if (data.leadId) await transaction`
          update walk_in_leads
          set status = 'CONVERTED', updated_at = now()
          where id = ${data.leadId} and salesperson_worker_id = ${worker.id}
        `;
		return { dealId: deal.id };
	});
});
var createWalkInLead_createServerFn_handler = createServerRpc({
	id: "2392a29fa97a80194de7fce2414cd9e3abb626818859cb4c850b354e9cc51223",
	name: "createWalkInLead",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => createWalkInLead.__executeServer(opts));
var createWalkInLead = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createLeadSchema.parse(input)).handler(createWalkInLead_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["SALESPERSON"]);
		const [lead] = await transaction`
        insert into walk_in_leads (
          yard_id, salesperson_worker_id, client_name, client_phone, car_id, note
        ) values (
          ${dealerId}, ${(await assertDealerWorker(transaction, dealerId, actor.userId, ["SALESPERSON"])).id}, ${data.clientName}, ${data.clientPhone},
          ${data.carId}, ${data.note}
        )
        returning id
      `;
		if (!lead) throw new Error("Could not save the lead.");
		return { leadId: lead.id };
	});
});
var updateWalkInLeadStatus_createServerFn_handler = createServerRpc({
	id: "4d579a1a2df0f8d7affcd3a840a197cfa03360ffb4272df8ded4c004aad83775",
	name: "updateWalkInLeadStatus",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateWalkInLeadStatus.__executeServer(opts));
var updateWalkInLeadStatus = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateLeadSchema.parse(input)).handler(updateWalkInLeadStatus_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const worker = await assertDealerWorker(transaction, await resolveCurrentDealerId(transaction, actor.userId, void 0, ["SALESPERSON"]), actor.userId, ["SALESPERSON"]);
		const [lead] = await transaction`
        update walk_in_leads
        set status = ${data.status}, updated_at = now()
        where id = ${data.leadId} and salesperson_worker_id = ${worker.id}
        returning id
      `;
		if (!lead) throw new Error("Lead not found.");
		return { leadId: lead.id };
	});
});
var reviewVehicleDeal_createServerFn_handler = createServerRpc({
	id: "a156d57183a47fcb7de87d5168bf14a5f9d3fb8bf85191659a454e04df184e7a",
	name: "reviewVehicleDeal",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => reviewVehicleDeal.__executeServer(opts));
var reviewVehicleDeal = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => reviewDealSchema.parse(input)).handler(reviewVehicleDeal_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		const reviewer = await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const [deal] = await transaction`
        select id, car_id, status, agreed_price::text, source,
          salesperson_worker_id, broker_worker_id
        from vehicle_deals
        where id = ${data.dealId} and yard_id = ${dealerId}
          and status in ('PENDING', 'DEPOSIT_VERIFIED')
        for update
      `;
		if (!deal) throw new Error("This deal was not found or has already been decided.");
		if (data.action === "verify_deposit") {
			if (deal.status !== "PENDING") throw new Error("The deposit has already been verified.");
			await transaction`
          update vehicle_deals
          set status = 'DEPOSIT_VERIFIED', decided_by_worker_id = ${reviewer.id}
          where id = ${deal.id}
        `;
			return {
				dealId: deal.id,
				status: "DEPOSIT_VERIFIED"
			};
		}
		if (data.action === "reject") {
			await transaction`
          update vehicle_deals
          set status = 'REJECTED', rejection_reason = ${data.reason},
            decided_by_worker_id = ${reviewer.id}, decided_at = now()
          where id = ${deal.id}
        `;
			return {
				dealId: deal.id,
				status: "REJECTED"
			};
		}
		const finalSalePrice = data.agreedPrice ?? Number(deal.agreed_price ?? 0);
		if (!Number.isSafeInteger(finalSalePrice) || finalSalePrice <= 0) throw new Error("Enter the agreed sale price before completing this lead.");
		const sale = await insertCompletedSale(transaction, {
			dealerId,
			recordedByWorkerId: reviewer.id,
			carId: deal.car_id,
			brokerWorkerId: deal.broker_worker_id,
			salespersonWorkerId: deal.salesperson_worker_id,
			finalSalePrice,
			allowPreOrder: true
		});
		await transaction`
        update vehicle_deals
        set status = 'COMPLETED', sale_id = ${sale.saleId},
          agreed_price = coalesce(${data.agreedPrice ?? null}, agreed_price),
          decided_by_worker_id = ${reviewer.id}, decided_at = now()
        where id = ${deal.id}
      `;
		return {
			dealId: deal.id,
			status: "COMPLETED",
			...sale
		};
	});
});
var reviewCustomerDepositReservation_createServerFn_handler = createServerRpc({
	id: "dd1cc792b6bc9b15345d34a4aafcc7130defc514f659da9526ad3ddf67608c5c",
	name: "reviewCustomerDepositReservation",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => reviewCustomerDepositReservation.__executeServer(opts));
var reviewCustomerDepositReservation = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => reviewCustomerDepositSchema.parse(input)).handler(reviewCustomerDepositReservation_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		const reviewer = await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"]);
		const nextStatus = data.action === "verify" ? "reserved" : "rejected";
		const [reservation] = await transaction`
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
		if (!reservation) throw new Error("This deposit proof was already reviewed, or its vehicle is no longer available.");
		return {
			reservationId: reservation.id,
			status: nextStatus
		};
	});
});
var markSalespersonCommissionPaid_createServerFn_handler = createServerRpc({
	id: "f50c9bd09009a8c7e94d31d47b6f423d19b4f6dfd0dd4d0db09336e92b36f76d",
	name: "markSalespersonCommissionPaid",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => markSalespersonCommissionPaid.__executeServer(opts));
var markSalespersonCommissionPaid = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => markCommissionPaidSchema.parse(input)).handler(markSalespersonCommissionPaid_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		const [sale] = await transaction`
        update vehicle_sales
        set salesperson_commission_paid_at = now(),
          salesperson_commission_paid_by_worker_id = ${(await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"])).id}
        where id = ${data.saleId} and yard_id = ${dealerId}
          and salesperson_worker_id is not null
          and salesperson_commission_amount > 0
          and salesperson_commission_paid_at is null
        returning id
      `;
		if (!sale) throw new Error("No unpaid salesperson commission found for this sale.");
		return { saleId: sale.id };
	});
});
var markBrokerCommissionPaid_createServerFn_handler = createServerRpc({
	id: "6692814cc37f798aba38026358c0147c5a1fb7e4202887ee2f6ec1d3fb8e6599",
	name: "markBrokerCommissionPaid",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => markBrokerCommissionPaid.__executeServer(opts));
var markBrokerCommissionPaid = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => markCommissionPaidSchema.parse(input)).handler(markBrokerCommissionPaid_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, void 0, ["OWNER", "YARD_MANAGER"]);
		const [sale] = await transaction`
        update vehicle_sales
        set broker_commission_paid_at = now(),
          broker_commission_paid_by_worker_id = ${(await assertDealerWorker(transaction, dealerId, actor.userId, ["OWNER", "YARD_MANAGER"])).id}
        where id = ${data.saleId} and yard_id = ${dealerId}
          and broker_worker_id is not null
          and commission_amount > 0
          and broker_commission_paid_at is null
        returning id
      `;
		if (!sale) throw new Error("No unpaid broker commission found for this sale.");
		return { saleId: sale.id };
	});
});
var setWorkerCommissionRate_createServerFn_handler = createServerRpc({
	id: "4bf796274435a1fd10e17f743b76437f8a9bf74dee1ecff2810998bf0d402c26",
	name: "setWorkerCommissionRate",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => setWorkerCommissionRate.__executeServer(opts));
var setWorkerCommissionRate = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => setCommissionRateSchema.parse(input)).handler(setWorkerCommissionRate_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await ownerYardId(transaction, actor.userId);
		const [worker] = await transaction`
        update workers
        set commission_rate_percent = ${data.ratePercent}
        where id = ${data.workerId} and dealer_id = ${dealerId}
          and workspace_role = 'SALESPERSON'
        returning id
      `;
		if (!worker) throw new Error("Salesperson not found in your yard.");
		return { workerId: worker.id };
	});
});
var setDealerWorkerActiveSchema = object({
	dealerId: uuid,
	workerId: uuid,
	isActive: boolean()
});
var updateDealerWorkerPhoneSchema = object({
	dealerId: uuid,
	workerId: uuid,
	phone: string().trim().max(24).regex(/^[+()\d\s-]*$/, "Enter a valid phone number.")
});
var updateDealerWorkerPhone_createServerFn_handler = createServerRpc({
	id: "ea1268d7f877834ffe01cd1fb0803d8232aa1eef630767946e22115aec5bf6a0",
	name: "updateDealerWorkerPhone",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateDealerWorkerPhone.__executeServer(opts));
var updateDealerWorkerPhone = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateDealerWorkerPhoneSchema.parse(input)).handler(updateDealerWorkerPhone_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		await assertDealerWorker(transaction, data.dealerId, actor.userId, ["OWNER"]);
		const [worker] = await transaction`
        update workers
        set phone = ${data.phone}
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
          and workspace_role in ('BROKER', 'SALESPERSON')
        returning id
      `;
		if (!worker) throw new Error("Broker or salesperson not found in this yard.");
		return {
			workerId: worker.id,
			phone: data.phone
		};
	});
});
var setDealerWorkerActive_createServerFn_handler = createServerRpc({
	id: "d04ddf5d7c8e7f852f111bd5a7205929f21068c9da0a5872835f9a6a238ace1a",
	name: "setDealerWorkerActive",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => setDealerWorkerActive.__executeServer(opts));
var setDealerWorkerActive = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => setDealerWorkerActiveSchema.parse(input)).handler(setDealerWorkerActive_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		await assertDealerWorker(transaction, data.dealerId, actor.userId, ["OWNER"]);
		const [target] = await transaction`
        select workspace_role, auth_user_id
        from workers where id = ${data.workerId} and dealer_id = ${data.dealerId}
        for update
      `;
		if (!target) throw new Error("Worker not found in this dealer.");
		if (target.workspace_role === "OWNER" || target.auth_user_id === actor.userId) throw new Error("Owners cannot change their own access or another owner's access.");
		if (data.isActive) {
			const [dealerPlan] = await transaction`
          select plan_tier, scheduled_plan_tier from dealers
          where id = ${data.dealerId} for update
        `;
			if (!dealerPlan) throw new Error("Yard not found.");
			const enforcedTier = dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier;
			const limits = billingPlan(enforcedTier);
			const limit = target.workspace_role === "YARD_MANAGER" ? limits.maxManagers : target.workspace_role === "SALESPERSON" ? limits.maxSalespeople : target.workspace_role === "BROKER" ? limits.maxBrokers : null;
			if (limit !== null) {
				const [count] = await transaction`
            select count(*)::integer as total from workers
            where dealer_id = ${data.dealerId} and is_active
              and workspace_role = ${target.workspace_role}
              and id <> ${data.workerId}
          `;
				if ((count?.total ?? 0) >= limit) rejectPlanLimit(`The ${limits.name} plan allows ${limit} active ${target.workspace_role === "YARD_MANAGER" ? "manager" : target.workspace_role === "SALESPERSON" ? "salespeople" : "brokers"}.`);
			}
		}
		const [worker] = await transaction`
        update workers set is_active = ${data.isActive}
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
        returning id
      `;
		if (!worker) throw new Error("Worker access status update failed.");
		return {
			workerId: worker.id,
			isActive: data.isActive
		};
	});
});
var createDealerWorkerSchema = object({
	dealerId: uuid,
	fullName: string().trim().min(2).max(160),
	email: string().trim().email().max(254),
	workspaceRole: _enum([
		"YARD_MANAGER",
		"SALESPERSON",
		"BROKER"
	]),
	phone: string().trim().max(24).regex(/^[+()\d\s-]*$/, "Enter a valid phone number."),
	temporaryPassword: temporaryPassword.nullable().optional()
});
var createDealerWorker_createServerFn_handler = createServerRpc({
	id: "5e668cc762baf60eadc35dfa34abe7aecec0ef078e15537e0c2a56ce7c1fdf72",
	name: "createDealerWorker",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => createDealerWorker.__executeServer(opts));
var createDealerWorker = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createDealerWorkerSchema.parse(input)).handler(createDealerWorker_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		await assertDealerWorker(transaction, data.dealerId, actor.userId, ["OWNER"]);
		const [dealerPlan] = await transaction`
        select plan_tier, scheduled_plan_tier from dealers
        where id = ${data.dealerId} for update
      `;
		if (!dealerPlan) throw new Error("Yard not found.");
		const enforcedTier = dealerPlan.scheduled_plan_tier ?? dealerPlan.plan_tier;
		const plan = billingPlan(enforcedTier);
		const roleLimit = data.workspaceRole === "YARD_MANAGER" ? plan.maxManagers : data.workspaceRole === "SALESPERSON" ? plan.maxSalespeople : plan.maxBrokers;
		if (roleLimit !== null) {
			const [count] = await transaction`
          select count(*)::integer as total from workers
          where dealer_id = ${data.dealerId} and is_active
            and workspace_role = ${data.workspaceRole}
        `;
			if ((count?.total ?? 0) >= roleLimit) rejectPlanLimit(`The ${plan.name} plan allows ${roleLimit} active ${data.workspaceRole === "YARD_MANAGER" ? "manager" : data.workspaceRole === "SALESPERSON" ? "salespeople" : "brokers"}.`);
		}
		const [worker] = await transaction`
        insert into workers (dealer_id, full_name, email, workspace_role, phone)
        values (
          ${data.dealerId}, ${data.fullName}, ${data.email},
          ${data.workspaceRole}, ${data.phone}
        )
        on conflict (dealer_id, email) do nothing
        returning id
      `;
		if (!worker) throw new Error("A worker with this email already exists in this yard.");
		let loginCreated = false;
		if (data.temporaryPassword) {
			const userId = await provisionTemporaryLogin({
				email: data.email,
				fullName: data.fullName,
				password: data.temporaryPassword
			});
			if (userId) {
				await transaction`
            update workers set auth_user_id = ${userId}
            where id = ${worker.id} and dealer_id = ${data.dealerId}
          `;
				loginCreated = true;
			}
		}
		return {
			workerId: worker.id,
			loginCreated
		};
	});
});
var setSystemActiveSchema = object({ active: boolean() });
var setRailwaySystemActive_createServerFn_handler = createServerRpc({
	id: "c932d77cd1c5cf33339625842b6c104bff2312e48f15f065d742d67dced0aa32",
	name: "setRailwaySystemActive",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => setRailwaySystemActive.__executeServer(opts));
var setRailwaySystemActive = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setSystemActiveSchema.parse(input)).handler(setRailwaySystemActive_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const [settings] = await transaction`
        update global_settings
        set is_system_active = ${data.active}, updated_at = now()
        where id = 1
        returning is_system_active
      `;
		if (!settings) throw new Error("Global system settings have not been initialized.");
		return { active: settings.is_system_active };
	});
});
var subscriptionPaymentSchema = discriminatedUnion("provider", [object({
	provider: literal("stripe"),
	eventId: string().trim().min(1).max(200),
	dealerId: uuid,
	amountKsh: money.positive(),
	paidAt: string().datetime(),
	subscriptionExpiresAt: string().datetime(),
	providerReference: string().trim().min(1).max(200)
}), object({
	provider: literal("mpesa"),
	eventId: string().trim().min(1).max(200),
	dealerId: uuid,
	amountKsh: money.positive(),
	paidAt: string().datetime(),
	subscriptionExpiresAt: string().datetime(),
	providerReference: string().trim().min(1).max(200)
})]);
var recordSubscriptionPayment_createServerFn_handler = createServerRpc({
	id: "599da9517d095b48507c2b6edfa28d64f573dcac99a89b798f866408c7cc9564",
	name: "recordSubscriptionPayment",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => recordSubscriptionPayment.__executeServer(opts));
var recordSubscriptionPayment = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => subscriptionPaymentSchema.parse(input)).handler(recordSubscriptionPayment_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true
	}, async (transaction) => {
		if (!(await transaction`
        insert into subscription_events (
          provider, provider_event_id, dealer_id, amount_ksh, paid_at,
          subscription_expires_at, provider_reference
        ) values (
          ${data.provider}, ${data.eventId}, ${data.dealerId}, ${data.amountKsh},
          ${data.paidAt}, ${data.subscriptionExpiresAt}, ${data.providerReference}
        )
        on conflict (provider, provider_event_id) do nothing
        returning id
      `)[0]) return {
			recorded: false,
			duplicate: true
		};
		const [dealer] = await transaction`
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
		if (!dealer) throw new Error("Dealer not found for subscription payment.");
		return {
			recorded: true,
			duplicate: false
		};
	});
});
var dealerDashboardSchema = object({
	dealerId: uuid.optional(),
	workspaceRole: _enum(["OWNER", "YARD_MANAGER"]).default("OWNER")
});
var getDealerDashboard_createServerFn_handler = createServerRpc({
	id: "56f73ab75e2767fad75cbf641984c3c0f9345bc54c6783643e389e9a2905b8a4",
	name: "getDealerDashboard",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => getDealerDashboard.__executeServer(opts));
var getDealerDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => dealerDashboardSchema.parse(input)).handler(getDealerDashboard_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const dealerId = await resolveCurrentDealerId(transaction, actor.userId, data.dealerId, [data.workspaceRole]);
		const worker = await assertDealerWorker(transaction, dealerId, actor.userId, [data.workspaceRole]);
		if (worker.workspace_role !== data.workspaceRole) throw new Error("This workspace is not available to your worker role.");
		const [dealer] = await transaction`
        select showroom_name, slug, plan_tier, scheduled_plan_tier, custom_domain,
          logo_url, brand_color,
          deposit_enabled, deposit_amount_kes::text,
          payment_method, payment_number, payment_account, payment_account_name,
          whatsapp_phone
        from dealers where id = ${dealerId}
      `;
		if (!dealer) throw new Error("The assigned car yard could not be found.");
		const effectiveTier = dealer.scheduled_plan_tier ?? dealer.plan_tier;
		const cars = await transaction`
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
        coalesce(tp.broker_commission_rate_percent, 0)::text as broker_commission_rate_percent,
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
		const [activeInventory] = await transaction`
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
		if (!activeInventory) throw new Error("Could not calculate active vehicle usage.");
		const stages = await transaction`
      select id, name, position, is_public, is_available
      from yard_stages
      where yard_id = ${dealerId}
      order by position, created_at, id
    `;
		const salespeople = await transaction`
      select id, full_name, workspace_role
      from workers
      where dealer_id = ${dealerId}
        and is_active
        and workspace_role in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
      order by full_name
    `;
		const staff = await transaction`
      select id, full_name, email, phone, workspace_role, is_active, auth_user_id,
        commission_rate_percent::text
      from workers
      where dealer_id = ${dealerId}
        and (
          ${data.workspaceRole === "OWNER"}
          or (workspace_role = 'BROKER' and is_active)
        )
      order by created_at asc
    `;
		const sales = await transaction`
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
		const [ownerSummary] = await transaction`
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
		if (!ownerSummary) throw new Error("Could not calculate the owner dashboard totals.");
		const deals = await transaction`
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
		const depositReservations = await transaction`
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
		const brokerLeads = await transaction`
      select l.id, l.customer_name, l.customer_phone, l.status,
        l.created_at::text, c.brand, c.model, c.year,
        w.full_name as broker_name
      from broker_leads l
      join cars c on c.id = l.car_id
      join workers w on w.id = l.salesperson_worker_id
      where l.yard_id = ${dealerId}
      order by l.created_at desc
      limit 100
    `;
		const documentAuditLogs = data.workspaceRole === "OWNER" ? await transaction`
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
            ` : [];
		const loginStatuses = data.workspaceRole === "OWNER" ? await loadLoginStatuses(staff.flatMap((member) => member.auth_user_id ? [member.auth_user_id] : [])) : null;
		return {
			dealerId,
			yardName: dealer.showroom_name,
			yardSlug: dealer.slug,
			planTier: effectiveTier,
			customDomain: dealer.custom_domain,
			logoUrl: dealer.logo_url,
			brandColor: dealer.brand_color,
			activeVehicleCount: activeInventory.active_vehicle_count,
			allowVideoUrl: billingPlan(effectiveTier).allowVideoUrl,
			allowCustomDomain: billingPlan(effectiveTier).allowCustomDomain,
			depositSettings: {
				deposit_enabled: dealer.deposit_enabled,
				deposit_amount_kes: dealer.deposit_amount_kes ? Number(dealer.deposit_amount_kes) : null,
				payment_method: dealer.payment_method,
				payment_number: dealer.payment_number,
				payment_account: dealer.payment_account,
				payment_account_name: dealer.payment_account_name,
				whatsapp_phone: dealer.whatsapp_phone
			},
			currentRole: worker.workspace_role,
			cars: [...cars],
			documentAuditLogs: [...documentAuditLogs],
			stages: [...stages],
			salespeople: [...salespeople],
			deals: [...deals],
			depositReservations: [...depositReservations],
			brokerLeads: [...brokerLeads],
			staff: staff.map(({ auth_user_id, ...member }) => ({
				...member,
				login_status: loginStatuses ? auth_user_id && loginStatuses.get(auth_user_id) || "NOT_SIGNED_IN" : null
			})),
			sales: [...sales],
			ownerSummary
		};
	});
});
var linkAuthenticatedWorker_createServerFn_handler = createServerRpc({
	id: "68c0492ae275f075967ad393a031d19a584f44288ba5326f983e4a8a4b8cfdd5",
	name: "linkAuthenticatedWorker",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => linkAuthenticatedWorker.__executeServer(opts));
var linkAuthenticatedWorker = createServerFn({ method: "POST" }).middleware([requireRailwayAuthAllowingTemporaryPassword, requireRailwaySystemActiveMiddleware]).handler(linkAuthenticatedWorker_createServerFn_handler, async ({ context }) => {
	const email = typeof context.claims.email === "string" ? context.claims.email : "";
	if (!email || !context.emailVerified || context.mustChangePassword) return { linkedWorkers: 0 };
	const actor = {
		userId: uuid.parse(context.userId),
		workerEmail: email
	};
	return withRailwayTransaction(actor, async (transaction) => {
		const [result] = await transaction`
        select link_authenticated_worker_identity() as linked_count
      `;
		if (!result) throw new Error("Worker identity linking returned no result.");
		return { linkedWorkers: Number(result.linked_count) };
	});
});
var submitPartnershipRequest_createServerFn_handler = createServerRpc({
	id: "5e3de3ef4bf4c89e26ea2324377632ada0678a382f2923b6e0b08162e1edc074",
	name: "submitPartnershipRequest",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => submitPartnershipRequest.__executeServer(opts));
var submitPartnershipRequest = createServerFn({ method: "POST" }).inputValidator((input) => partnershipRequestSchema.parse(input)).handler(submitPartnershipRequest_createServerFn_handler, async ({ data }) => {
	if (data.requestType === "yard_registration") throw new Error("Sign in before submitting a yard registration.");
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
var submitYardRegistration_createServerFn_handler = createServerRpc({
	id: "7032b43331d640856d32232debb76775459411f1992cb8edde4d2be89ee85761",
	name: "submitYardRegistration",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => submitYardRegistration.__executeServer(opts));
var submitYardRegistration = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => yardRegistrationSchema.parse(input)).handler(submitYardRegistration_createServerFn_handler, async ({ data, context }) => {
	const email = typeof context.claims.email === "string" ? context.claims.email.trim().toLowerCase() : "";
	if (!email) throw new Error("Your signed-in account must have an email address.");
	return withRailwayTransaction({
		userId: uuid.parse(context.userId),
		workerEmail: email
	}, async (transaction) => {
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
	});
});
var resolveAuthenticatedPortalAccess_createServerFn_handler = createServerRpc({
	id: "4f42b91369b66ad8fe4f6ac40d4db8fcaba11a2049a4fdcf472f7b16b7fa2174",
	name: "resolveAuthenticatedPortalAccess",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => resolveAuthenticatedPortalAccess.__executeServer(opts));
var resolveAuthenticatedPortalAccess = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).handler(resolveAuthenticatedPortalAccess_createServerFn_handler, async ({ context }) => {
	const email = typeof context.claims.email === "string" ? context.claims.email.trim().toLowerCase() : "";
	const [platformAdmin] = email && context.emailVerified ? await getRailwayClient()`
            select 1 as ok from platform_admins where email = ${email}
          ` : [];
	const actor = {
		userId: uuid.parse(context.userId),
		workerEmail: email || "unknown"
	};
	return withRailwayTransaction(actor, async (transaction) => {
		if (email && context.emailVerified && !context.mustChangePassword) await transaction`select link_authenticated_worker_identity()`;
		const yards = await transaction`
        select dealer_id, yard_name, slug, workspace_role, subscription_locked,
          subscription_status, shutdown_reason
        from current_yard_portals()
        order by yard_name, slug, workspace_role
      `;
		const [application] = email ? await transaction`
            select status, developer_response from partnership_requests
            where email = ${email} and request_type = 'yard_registration'
            order by created_at desc
            limit 1
          ` : [];
		return {
			yards: yards.map((yard) => ({
				dealerId: yard.dealer_id,
				yardName: yard.yard_name,
				slug: yard.slug,
				role: yard.workspace_role,
				subscriptionLocked: yard.subscription_locked,
				subscriptionStatus: yard.subscription_status,
				shutdownReason: yard.shutdown_reason
			})),
			isDeveloper: Boolean(platformAdmin),
			applicationStatus: application?.status ?? null,
			applicationResponse: application?.developer_response ?? null
		};
	});
});
var resolveYardPortalAccess_createServerFn_handler = createServerRpc({
	id: "f4ca033c624052323f561391d4817399ac7988421d5ee16fe00aff7eab97999f",
	name: "resolveYardPortalAccess",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => resolveYardPortalAccess.__executeServer(opts));
var resolveYardPortalAccess = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => resolveYardPortalSchema.parse(input)).handler(resolveYardPortalAccess_createServerFn_handler, async ({ data, context }) => {
	const roles = {
		owner: "OWNER",
		manager: "YARD_MANAGER",
		sales: "SALESPERSON",
		broker: "BROKER"
	};
	const actor = principal(context);
	return withRailwayTransaction(actor, async (transaction) => {
		const [membership] = await transaction`
        select dealer_id, workspace_role, yard_name, subscription_locked,
          subscription_status, shutdown_reason
        from current_yard_portals()
        where slug = ${data.slug} and workspace_role = ${roles[data.role]}
        limit 1
      `;
		if (!membership) throw new Error("No approved active yard access was found for this portal.");
		return {
			dealerId: membership.dealer_id,
			role: membership.workspace_role,
			yardName: membership.yard_name,
			subscriptionLocked: membership.subscription_locked,
			subscriptionStatus: membership.subscription_status,
			shutdownReason: membership.shutdown_reason
		};
	});
});
var changeTemporaryPassword_createServerFn_handler = createServerRpc({
	id: "f62e5b600929ce7114496ef87f81b4f2ac146d189b4e7617ba060a7856ab6cd1",
	name: "changeTemporaryPassword",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => changeTemporaryPassword.__executeServer(opts));
var changeTemporaryPassword = createServerFn({ method: "POST" }).middleware([requireRailwayAuthAllowingTemporaryPassword]).inputValidator((input) => changeTemporaryPasswordSchema.parse(input)).handler(changeTemporaryPassword_createServerFn_handler, async ({ data, context }) => {
	if (!context.mustChangePassword) throw new Error("Your password does not need to be replaced.");
	if (data.newPassword === data.currentPassword) throw new Error("Choose a new password that differs from the temporary one.");
	const request = getRequest();
	if (!request) throw new Error("Unauthorized: request context is unavailable.");
	await getRailwayAuth().api.changePassword({
		body: {
			currentPassword: data.currentPassword,
			newPassword: data.newPassword
		},
		headers: request.headers
	});
	await getRailwayClient()`
      update "user" set "mustChangePassword" = false
      where id = ${uuid.parse(context.userId)}::uuid
    `;
	return { changed: true };
});
var resetWorkerPasswordSchema = object({
	dealerId: uuid,
	workerId: uuid,
	temporaryPassword
});
var resetWorkerPassword_createServerFn_handler = createServerRpc({
	id: "b0e19ff4d66efae1be2777257e7b64201823c3d41a734520fd56e3de73c27298",
	name: "resetWorkerPassword",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => resetWorkerPassword.__executeServer(opts));
var resetWorkerPassword = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => resetWorkerPasswordSchema.parse(input)).handler(resetWorkerPassword_createServerFn_handler, async ({ data, context }) => {
	const actor = principal(context);
	const target = await withRailwayTransaction(actor, async (transaction) => {
		await assertDealerWorker(transaction, data.dealerId, actor.userId, ["OWNER"]);
		const [worker] = await transaction`
        select auth_user_id, workspace_role, email, full_name from workers
        where id = ${data.workerId} and dealer_id = ${data.dealerId} and is_active
      `;
		if (!worker) throw new Error("Active worker not found in this yard.");
		if (worker.workspace_role === "OWNER") throw new Error("Owner passwords can only be reset by the developer.");
		return worker;
	});
	const sql = getRailwayClient();
	const { password } = await getRailwayAuth().$context;
	const hash = await password.hash(data.temporaryPassword);
	if (!target.auth_user_id) {
		const userId = await provisionTemporaryLogin({
			email: target.email,
			fullName: target.full_name,
			password: data.temporaryPassword
		});
		if (!userId) throw new Error("This email already has an account. The worker should sign in with Google, or use the account menu to set a password.");
		await withRailwayTransaction(actor, (transaction) => transaction`
        update workers set auth_user_id = ${userId}
        where id = ${data.workerId} and dealer_id = ${data.dealerId}
      `);
		return { reset: true };
	}
	const [guard] = await sql`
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
	if (!guard?.safe) throw new Error("This account uses Google or belongs to more than one yard, so a password reset isn't available. The worker can use Google sign-in or the account menu.");
	await sql.begin(async (tx) => {
		await tx`
        update account set password = ${hash}, "updatedAt" = now()
        where "userId" = ${target.auth_user_id}::uuid and "providerId" = 'credential'
      `;
		await tx`update "user" set "mustChangePassword" = true where id = ${target.auth_user_id}::uuid`;
		await tx`delete from session where "userId" = ${target.auth_user_id}::uuid`;
	});
	return { reset: true };
});
var setAccountPassword_createServerFn_handler = createServerRpc({
	id: "ae428beda15c7b321df76e1de004d3a90a7324cd73ced9c73ccfebed6cf705a1",
	name: "setAccountPassword",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => setAccountPassword.__executeServer(opts));
var setAccountPassword = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setAccountPasswordSchema.parse(input)).handler(setAccountPassword_createServerFn_handler, async ({ data, context }) => {
	if (!context.emailVerified) throw new Error("Sign in with Google before adding a password.");
	const request = getRequest();
	if (!request) throw new Error("Unauthorized: request context is unavailable.");
	const { setPassword } = getRailwayAuth().api;
	if (!setPassword) throw new Error("Password setup is unavailable.");
	await setPassword({
		body: { newPassword: data.newPassword },
		headers: request.headers
	});
	return { passwordSet: true };
});
var getDeveloperDashboard_createServerFn_handler = createServerRpc({
	id: "6b738ff8896d0237f07ed6014fcba6253333b26cf68706c021dec59d614706f0",
	name: "getDeveloperDashboard",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => getDeveloperDashboard.__executeServer(opts));
var getDeveloperDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth]).handler(getDeveloperDashboard_createServerFn_handler, async ({ context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const dealers = await transaction`
          select d.id, d.showroom_name, d.location, d.slug, d.whatsapp_phone,
            d.is_active, d.subscription_status, d.plan_tier, d.setup_fee_paid,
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
            coalesce(d.current_period_end, d.subscription_expires_at)::text as subscription_expires_at
          from dealers d
          order by coalesce(d.current_period_end, d.subscription_expires_at) desc
          limit 100
      `;
		const workers = await transaction`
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
		const staffByDealer = /* @__PURE__ */ new Map();
		for (const worker of workers) {
			const staff = staffByDealer.get(worker.dealer_id) ?? [];
			staff.push(worker);
			staffByDealer.set(worker.dealer_id, staff);
		}
		const payments = await transaction`
        select provider, amount_ksh::text, paid_at::text
        from subscription_events
        where paid_at >= date_trunc('month', now())
        order by paid_at desc
        limit 200
      `;
		const partnershipRequests = await transaction`
          select id, request_type, contact_name, email, phone, yard_name, location,
            selected_plan_tier, notes, status, developer_response, created_at::text
          from partnership_requests
          order by (status = 'pending') desc, created_at desc
          limit 100
        `;
		return {
			dealers: dealers.map((dealer) => ({
				...dealer,
				workers: staffByDealer.get(dealer.id) ?? []
			})),
			payments,
			partnershipRequests
		};
	});
});
var updatePartnershipRequestStatus_createServerFn_handler = createServerRpc({
	id: "c656bddcefac79a4680e54ca89b5310f059fae6327379840f1f6119ab9d0910a",
	name: "updatePartnershipRequestStatus",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updatePartnershipRequestStatus.__executeServer(opts));
var updatePartnershipRequestStatus = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => partnershipRequestStatusSchema.parse(input)).handler(updatePartnershipRequestStatus_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const [request] = await transaction`
          update partnership_requests
          set status = ${data.status},
              developer_response = nullif(${data.response}, '')
          where id = ${data.requestId}
          returning id
        `;
		if (!request) throw new Error("The application could not be found.");
		return {
			requestId: request.id,
			status: data.status
		};
	});
});
var setDealerAvailabilitySchema = object({
	dealerIds: array(uuid).min(1).max(100),
	active: boolean()
});
var setDealerAvailability_createServerFn_handler = createServerRpc({
	id: "3faa22ef002d4d641bbb1c6707634483d2c04312f75c214d317912b55847f9a7",
	name: "setDealerAvailability",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => setDealerAvailability.__executeServer(opts));
var setDealerAvailability = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setDealerAvailabilitySchema.parse(input)).handler(setDealerAvailability_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const updatedIds = [];
		for (const dealerId of new Set(data.dealerIds)) {
			const [dealer] = await transaction`
            update dealers
            set is_active = ${data.active},
              subscription_status = case
                when not ${data.active} then 'suspended'
                when coalesce(current_period_end, subscription_expires_at) > now()
                  then 'active'
                else subscription_status
              end,
              shutdown_reason = case
                when not ${data.active} then 'maintenance'
                when coalesce(current_period_end, subscription_expires_at) > now()
                  then 'maintenance'
                else shutdown_reason
              end,
              updated_at = now()
            where id = ${dealerId}
            returning id
          `;
			if (!dealer) throw new Error("A selected yard could not be updated. Refresh the dashboard and try again.");
			updatedIds.push(dealer.id);
		}
		return {
			dealerIds: updatedIds,
			active: data.active
		};
	});
});
var setDealerSubscriptionActiveSchema = object({
	dealerId: uuid,
	active: boolean()
});
var setDealerSubscriptionActive_createServerFn_handler = createServerRpc({
	id: "20646bda8d0fa3c2922ac37d2acdd56a294c7860f901dee0edabe1c9dd7f8d2b",
	name: "setDealerSubscriptionActive",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => setDealerSubscriptionActive.__executeServer(opts));
var setDealerSubscriptionActive = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setDealerSubscriptionActiveSchema.parse(input)).handler(setDealerSubscriptionActive_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const [dealer] = await transaction`
          update dealers
          set subscription_status = ${data.active ? "active" : "suspended"},
            shutdown_reason = case
              when ${data.active} then shutdown_reason
              else 'maintenance'
            end,
            updated_at = now()
          where id = ${data.dealerId}
            and (
              not ${data.active}
              or coalesce(current_period_end, subscription_expires_at) > now()
            )
          returning id
        `;
		if (!dealer) throw new Error("An expired subscription can only be reactivated after payment.");
		return {
			dealerId: dealer.id,
			active: data.active
		};
	});
});
var deleteDealerSchema = object({ dealerId: string().trim().min(1) });
var deleteDealer_createServerFn_handler = createServerRpc({
	id: "54fb6e4362d6607d9ebce25fdec9cd8029fbafe56b121bfc475c6492d712ea78",
	name: "deleteDealer",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => deleteDealer.__executeServer(opts));
var deleteDealer = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => deleteDealerSchema.parse(input)).handler(deleteDealer_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const [dealer] = await transaction`
          delete from dealers
          where id = ${data.dealerId}
          returning id
        `;
		if (!dealer) throw new Error("Car yard not found. Refresh the dashboard and try again.");
		return { dealerId: dealer.id };
	});
});
var createDealerAccount_createServerFn_handler = createServerRpc({
	id: "bf33345f6185d1f9862c478fc41e503237a15411491e21b989fa2b2fdbc04c7a",
	name: "createDealerAccount",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => createDealerAccount.__executeServer(opts));
var createDealerAccount = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => createDealerSchema.parse(input)).handler(createDealerAccount_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const [dealer] = await transaction`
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
		const ownerUserId = data.ownerTemporaryPassword ? await provisionTemporaryLogin({
			email: data.ownerEmail,
			fullName: data.ownerName,
			password: data.ownerTemporaryPassword
		}) : null;
		const [owner] = await transaction`
          insert into workers (
            dealer_id, full_name, email, workspace_role, auth_user_id
          )
          values (
            ${dealer.id}, ${data.ownerName}, ${data.ownerEmail}, 'OWNER', ${ownerUserId}
          )
          returning id
        `;
		if (!owner) throw new Error("Could not create the dealer owner account.");
		return {
			dealerId: dealer.id,
			ownerWorkerId: owner.id,
			loginCreated: ownerUserId !== null
		};
	});
});
var updateDealerAccount_createServerFn_handler = createServerRpc({
	id: "fb433894e8e17303555ecd87fd530c74990f4d187c314804436c6dfc00759adc",
	name: "updateDealerAccount",
	filename: "src/lib/railway-admin.functions.ts"
}, (opts) => updateDealerAccount.__executeServer(opts));
var updateDealerAccount = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => updateDealerSchema.parse(input)).handler(updateDealerAccount_createServerFn_handler, async ({ data, context }) => {
	await assertSuperAdmin(context);
	const actor = principal(context);
	return withRailwayTransaction({
		...actor,
		superAdmin: true,
		allowMaintenance: true
	}, async (transaction) => {
		const [dealer] = await transaction`
          update dealers set
            showroom_name = ${data.showroomName},
            location = ${data.location},
            slug = ${data.slug},
            whatsapp_phone = ${data.whatsappPhone},
            plan_tier = ${data.planTier},
            subscription_status = ${data.subscriptionStatus},
            shutdown_reason = case
              when ${data.subscriptionStatus} = 'suspended' then 'maintenance'
              else shutdown_reason
            end,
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
		if (!dealer) throw new Error("Yard not found. Refresh the dashboard and try again.");
		const [owner] = await transaction`
          select id from workers
          where dealer_id = ${dealer.id} and workspace_role = 'OWNER'
          order by created_at asc
          limit 1
          for update
        `;
		if (!owner) throw new Error("The yard owner account could not be found.");
		await transaction`
          update workers set full_name = ${data.ownerName}, email = ${data.ownerEmail}
          where id = ${owner.id} and dealer_id = ${dealer.id}
        `;
		return { dealerId: dealer.id };
	});
});
//#endregion
export { changeTemporaryPassword_createServerFn_handler, createCarWithImportCosts_createServerFn_handler, createDealerAccount_createServerFn_handler, createDealerWorker_createServerFn_handler, createWalkInLead_createServerFn_handler, createYardStage_createServerFn_handler, deleteDealerVehicle_createServerFn_handler, deleteDealer_createServerFn_handler, deleteVehicleImageUploads_createServerFn_handler, deleteYardStage_createServerFn_handler, getBrokerDashboard_createServerFn_handler, getDealerDashboard_createServerFn_handler, getDeveloperDashboard_createServerFn_handler, getSalespersonDashboard_createServerFn_handler, linkAuthenticatedWorker_createServerFn_handler, markBrokerCommissionPaid_createServerFn_handler, markSalespersonCommissionPaid_createServerFn_handler, moveVehicleStage_createServerFn_handler, moveYardStage_createServerFn_handler, recordCompletedVehicleSale_createServerFn_handler, recordSubscriptionPayment_createServerFn_handler, resetWorkerPassword_createServerFn_handler, resolveAuthenticatedPortalAccess_createServerFn_handler, resolveYardPortalAccess_createServerFn_handler, reviewCustomerDepositReservation_createServerFn_handler, reviewVehicleDeal_createServerFn_handler, setAccountPassword_createServerFn_handler, setDealerAvailability_createServerFn_handler, setDealerSubscriptionActive_createServerFn_handler, setDealerWorkerActive_createServerFn_handler, setRailwaySystemActive_createServerFn_handler, setWorkerCommissionRate_createServerFn_handler, submitBrokerLead_createServerFn_handler, submitPartnershipRequest_createServerFn_handler, submitVehicleDeal_createServerFn_handler, submitYardRegistration_createServerFn_handler, updateBrokerLeadStatus_createServerFn_handler, updateCustomerDepositSettings_createServerFn_handler, updateDealerAccount_createServerFn_handler, updateDealerCar_createServerFn_handler, updateDealerWorkerPhone_createServerFn_handler, updatePartnershipRequestStatus_createServerFn_handler, updateWalkInLeadStatus_createServerFn_handler, updateYardBranding_createServerFn_handler, updateYardCustomDomain_createServerFn_handler, updateYardStage_createServerFn_handler };
