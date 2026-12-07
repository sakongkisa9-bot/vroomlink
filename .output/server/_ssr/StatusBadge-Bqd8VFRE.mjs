import { D as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { f as cn } from "./railway-admin.functions-CsYvavnh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StatusBadge-Bqd8VFRE.js
var import_jsx_runtime = require_jsx_runtime();
/** Green when the stage means the car is in the yard, ocean blue while it is still on its way. */
function StatusBadge({ status, available, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm", available ? "bg-yard text-yard-foreground" : "bg-ocean text-ocean-foreground", className),
		children: [available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "live-dot shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1.5 w-1.5 rounded-full bg-current opacity-80" }), available ? "In Yard — Ready" : "Arriving Soon"]
	});
}
//#endregion
export { StatusBadge as t };
