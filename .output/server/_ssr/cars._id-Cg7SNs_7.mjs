import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cars._id-Cg7SNs_7.js
var import_jsx_runtime = require_jsx_runtime();
var SplitNotFoundComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "p-12 text-center",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mb-4 text-muted-foreground",
		children: "This car is no longer listed."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/",
		className: "font-medium text-primary",
		children: "Back to catalog"
	})]
});
//#endregion
export { SplitNotFoundComponent as notFoundComponent };
