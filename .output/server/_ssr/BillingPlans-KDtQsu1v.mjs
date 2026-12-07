import { t as BILLING_PLANS } from "./billing-plans-BfIuc30b.mjs";
import { D as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { g as Check } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BillingPlans-KDtQsu1v.js
var import_jsx_runtime = require_jsx_runtime();
function BillingPlans({ currentTier, onSelect }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
		children: BILLING_PLANS.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: `relative flex min-w-0 flex-col border bg-white p-5 ${plan.badge ? "border-teal-700 ring-1 ring-teal-700" : "border-slate-200"}`,
			children: [
				plan.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3 bg-teal-700 px-2 py-1 text-[10px] font-bold uppercase text-white",
					children: plan.badge
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: plan.badge ? "pr-24" : "",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-lg font-bold text-slate-900",
						children: plan.name
					}), currentTier === plan.tier && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs font-semibold text-teal-800",
						children: "Current plan"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-5 text-2xl font-bold text-slate-950",
					children: [
						"KSh ",
						plan.monthlyKsh.toLocaleString("en-KE"),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium text-slate-500",
							children: " / mo"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-slate-600",
					children: [
						"+ KSh ",
						plan.setupKsh.toLocaleString("en-KE"),
						" one-time setup"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-6 text-slate-600",
					children: plan.onboardingSummary
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-5 flex-1 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-700",
					children: plan.features.map((feature) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "mt-0.5 h-4 w-4 shrink-0 text-teal-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feature })]
					}, feature))
				}),
				onSelect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onSelect(plan.tier),
					className: `mt-5 min-h-10 w-full px-3 text-sm font-bold ${plan.badge ? "bg-teal-700 text-white hover:bg-teal-800" : "border border-slate-300 text-slate-800 hover:bg-slate-50"}`,
					children: currentTier === plan.tier ? "Renew this plan" : "Choose plan"
				})
			]
		}, plan.tier))
	});
}
//#endregion
export { BillingPlans as t };
