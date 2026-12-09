import { D as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { d as YardMaintenanceScreen, u as SubscriptionExpiredScreen } from "./deals-vwFmhrBV.mjs";
import { u as DealerWorkspace } from "./dealer-gk9UJsop.mjs";
import { n as Route, t as BrokerDashboard } from "./y._slug._role-B3xClqk3.mjs";
import { t as SalespersonWorkspace } from "./SalespersonWorkspace-CZO7vqwl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/y._slug._role-s-zDt49V.js
var import_jsx_runtime = require_jsx_runtime();
function YardPortal() {
	const { slug } = Route.useParams();
	const { dealerId, role, yardName, subscriptionLocked, subscriptionStatus, shutdownReason } = Route.useLoaderData();
	if (subscriptionLocked) {
		if (subscriptionStatus === "suspended" && shutdownReason !== "subscription_expired") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardMaintenanceScreen, { yardName });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscriptionExpiredScreen, {
			owner: role === "OWNER",
			yardName,
			yardSlug: slug
		});
	}
	if (role === "OWNER" || role === "YARD_MANAGER") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealerWorkspace, {
		expectedRole: role,
		dealerId
	});
	if (role === "SALESPERSON") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SalespersonWorkspace, { yardId: dealerId });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrokerDashboard, { initialYardId: dealerId });
}
//#endregion
export { YardPortal as component };
