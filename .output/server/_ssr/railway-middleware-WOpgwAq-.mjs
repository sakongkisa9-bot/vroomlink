import { a as requireRailwaySystemActive } from "./railway.server-CvAf2UI0.mjs";
import { t as createMiddleware } from "./createMiddleware-B_4t7rW1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/railway-middleware-WOpgwAq-.js
var requireRailwaySystemActiveMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
	await requireRailwaySystemActive();
	return next();
});
//#endregion
export { requireRailwaySystemActiveMiddleware as t };
