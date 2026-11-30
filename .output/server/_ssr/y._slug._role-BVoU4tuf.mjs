import { D as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { l as SubscriptionExpiredScreen } from "./deals-DdgxPqnC.mjs";
import { u as DealerWorkspace } from "./dealer-BqFm9Rd6.mjs";
import { n as Route, t as BrokerDashboard } from "./y._slug._role-BGViOanl.mjs";
import { t as SalespersonWorkspace } from "./SalespersonWorkspace-DPxytYCq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/y._slug._role-BVoU4tuf.js
var import_jsx_runtime = require_jsx_runtime();
function YardPortal() {
	const { slug } = Route.useParams();
	const { dealerId, role, yardName, subscriptionLocked } = Route.useLoaderData();
	if (subscriptionLocked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscriptionExpiredScreen, {
		owner: role === "OWNER",
		yardName,
		yardSlug: slug
	});
	if (role === "OWNER" || role === "YARD_MANAGER") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealerWorkspace, {
		expectedRole: role,
		dealerId
	});
	if (role === "SALESPERSON") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SalespersonWorkspace, { yardId: dealerId });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrokerDashboard, { initialYardId: dealerId });
}
//#endregion
export { YardPortal as component };
