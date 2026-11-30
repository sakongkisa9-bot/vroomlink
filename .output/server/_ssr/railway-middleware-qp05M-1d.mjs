import { i as requireRailwaySystemActive } from "./railway.server-DFY-jLjs.mjs";
import { t as createMiddleware } from "./createMiddleware-B_4t7rW1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/railway-middleware-qp05M-1d.js
var requireRailwaySystemActiveMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
	await requireRailwaySystemActive();
	return next();
});
//#endregion
export { requireRailwaySystemActiveMiddleware as t };
