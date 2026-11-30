import { l as createServerFn } from "./createServerFn-CRTFl95-.mjs";
import { S as string, _ as number, v as object } from "../_libs/zod.mjs";
import { t as requireRailwaySystemActiveMiddleware } from "./railway-middleware-qp05M-1d.mjs";
import { g as createSsrRpc } from "./railway-admin.functions-Cb2NK8Ts.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/catalog.functions-CqStkhkf.js
var getSystemStatus = createServerFn({ method: "GET" }).handler(createSsrRpc("16e922e3b516887aac4adcd524b45a35fabd8d8f41c7b425e0ab7042be44885f"));
createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).handler(createSsrRpc("27b3acdbcb138b6f4fda46b3cc4e56fe8935839df5eb5e7025c65b3483afff21"));
var publicYardSchema = object({ slug: string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) });
var resolveCustomDomainYard = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).handler(createSsrRpc("e57dbd04565100b23e355446a435cf1834c479a69fa954a0e95587c4381fb6f9"));
var getPublicYardMarketplace = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => publicYardSchema.parse(input)).handler(createSsrRpc("387a726e09b10a4c47d86aa78665acdeee438ec2c80b4e1123f575d3e5a6c485"));
var getPublicVehicle = createServerFn({ method: "GET" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => object({
	id: string().uuid(),
	yardSlug: publicYardSchema.shape.slug.optional()
}).parse(input)).handler(createSsrRpc("7578f47a0439a8989666d8ba99babef5a95e26793f8f1b13a71b2e716197add8"));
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
var submitCustomerDepositProof = createServerFn({ method: "POST" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => customerDepositProofSchema.parse(input)).handler(createSsrRpc("ff9fce62057eabe44f3519bf9992b18c2bbd6327fb8eeb6a790ad87491313934"));
var createBookingDeposit = createServerFn({ method: "POST" }).middleware([requireRailwaySystemActiveMiddleware]).inputValidator((input) => depositSchema.parse(input)).handler(createSsrRpc("73074e29f310375abe91f2901bb7bcde540f55ba55d0c46c412f46ffb4df2161"));
//#endregion
export { resolveCustomDomainYard as a, getSystemStatus as i, getPublicVehicle as n, submitCustomerDepositProof as o, getPublicYardMarketplace as r, createBookingDeposit as t };
