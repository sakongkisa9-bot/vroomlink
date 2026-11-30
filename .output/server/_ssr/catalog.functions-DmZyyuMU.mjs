import { d as getRequest, l as createServerFn } from "./createServerFn-CRTFl95-.mjs";
import { S as string, _ as number, v as object } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-CqxWdS2i.mjs";
import { t as requireRailwaySystemActiveMiddleware } from "./railway-middleware-qp05M-1d.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/catalog.functions-DmZyyuMU.js
var getSystemStatus_createServerFn_handler = createServerRpc({
	id: "16e922e3b516887aac4adcd524b45a35fabd8d8f41c7b425e0ab7042be44885f",
	name: "getSystemStatus",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => getSystemStatus.__executeServer(opts));
var getSystemStatus = createServerFn({ method: "GET" }).handler(getSystemStatus_createServerFn_handler, async () => {
	const { isRailwaySystemActive } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return { active: await isRailwaySystemActive() };
});
var listPublicYards_createServerFn_handler = createServerRpc({
	id: "27b3acdbcb138b6f4fda46b3cc4e56fe8935839df5eb5e7025c65b3483afff21",
	name: "listPublicYards",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => listPublicYards.__executeServer(opts));
var listPublicYards = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).handler(listPublicYards_createServerFn_handler, async () => {
	const { listRailwayPublicYards } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return listRailwayPublicYards();
});
var publicYardSchema = object({ slug: string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) });
var resolveCustomDomainYard_createServerFn_handler = createServerRpc({
	id: "e57dbd04565100b23e355446a435cf1834c479a69fa954a0e95587c4381fb6f9",
	name: "resolveCustomDomainYard",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => resolveCustomDomainYard.__executeServer(opts));
var resolveCustomDomainYard = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).handler(resolveCustomDomainYard_createServerFn_handler, async () => {
	const host = getRequest()?.headers.get("host")?.trim();
	if (!host) return null;
	const normalized = host.split(":")[0]?.toLowerCase() ?? "";
	if ([
		"localhost",
		"127.0.0.1",
		"0.0.0.0"
	].includes(normalized)) return null;
	const { getRailwayCustomDomainYard } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return getRailwayCustomDomainYard(normalized);
});
var getPublicYardMarketplace_createServerFn_handler = createServerRpc({
	id: "387a726e09b10a4c47d86aa78665acdeee438ec2c80b4e1123f575d3e5a6c485",
	name: "getPublicYardMarketplace",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => getPublicYardMarketplace.__executeServer(opts));
var getPublicYardMarketplace = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => publicYardSchema.parse(input)).handler(getPublicYardMarketplace_createServerFn_handler, async ({ data }) => {
	const { getRailwayPublicYardMarketplace } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return getRailwayPublicYardMarketplace(data.slug);
});
var getPublicVehicle_createServerFn_handler = createServerRpc({
	id: "7578f47a0439a8989666d8ba99babef5a95e26793f8f1b13a71b2e716197add8",
	name: "getPublicVehicle",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => getPublicVehicle.__executeServer(opts));
var getPublicVehicle = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => object({
	id: string().uuid(),
	yardSlug: publicYardSchema.shape.slug.optional()
}).parse(input)).handler(getPublicVehicle_createServerFn_handler, async ({ data }) => {
	const { getRailwayPublicVehicle } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return getRailwayPublicVehicle(data.id, data.yardSlug);
});
var depositSchema = object({
	vehicleId: string().uuid(),
	customerName: string().trim().min(2).max(100),
	customerPhone: string().trim().regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number"),
	ref: string().uuid().optional(),
	preferredDate: string().date().optional(),
	note: string().trim().max(500).optional()
});
var customerDepositProofSchema = object({
	vehicleId: string().uuid(),
	customerName: string().trim().min(2).max(100),
	customerPhone: string().trim().regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number"),
	amountSentKsh: number().int().positive().safe(),
	transactionCode: string().trim().toUpperCase().regex(/^[A-Z0-9]{6,16}$/, "Enter a valid M-Pesa transaction code"),
	ref: string().uuid().optional()
});
var submitCustomerDepositProof_createServerFn_handler = createServerRpc({
	id: "ff9fce62057eabe44f3519bf9992b18c2bbd6327fb8eeb6a790ad87491313934",
	name: "submitCustomerDepositProof",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => submitCustomerDepositProof.__executeServer(opts));
var submitCustomerDepositProof = createServerFn({ method: "POST" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => customerDepositProofSchema.parse(input)).handler(submitCustomerDepositProof_createServerFn_handler, async ({ data }) => {
	const { createRailwayCustomerDepositReservation } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return createRailwayCustomerDepositReservation({
		vehicleId: data.vehicleId,
		customerName: data.customerName,
		customerPhone: data.customerPhone,
		amountSentKsh: data.amountSentKsh,
		transactionCode: data.transactionCode,
		referralWorkerId: data.ref ?? null
	});
});
var createBookingDeposit_createServerFn_handler = createServerRpc({
	id: "73074e29f310375abe91f2901bb7bcde540f55ba55d0c46c412f46ffb4df2161",
	name: "createBookingDeposit",
	filename: "src/lib/catalog.functions.ts"
}, (opts) => createBookingDeposit.__executeServer(opts));
var createBookingDeposit = createServerFn({ method: "POST" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => depositSchema.parse(input)).handler(createBookingDeposit_createServerFn_handler, async ({ data }) => {
	const { createRailwayBookingDeposit } = await import("./railway.server-DFY-jLjs.mjs").then((n) => n.r).then((n) => n.r);
	return createRailwayBookingDeposit({
		vehicleId: data.vehicleId,
		customerName: data.customerName,
		customerPhone: data.customerPhone,
		referralBrokerId: data.ref ?? null,
		preferredDate: data.preferredDate ?? null,
		note: data.note ?? null
	});
});
//#endregion
export { createBookingDeposit_createServerFn_handler, getPublicVehicle_createServerFn_handler, getPublicYardMarketplace_createServerFn_handler, getSystemStatus_createServerFn_handler, listPublicYards_createServerFn_handler, resolveCustomDomainYard_createServerFn_handler, submitCustomerDepositProof_createServerFn_handler };
