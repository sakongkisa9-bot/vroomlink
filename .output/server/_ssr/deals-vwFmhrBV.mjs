import { o as __toESM } from "../_runtime.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-CRTFl95-.mjs";
import { S as string, o as _enum, v as object } from "../_libs/zod.mjs";
import { c as requireRailwayAuth } from "./railway-auth-middleware-C3VHnHYc.mjs";
import { i as calculateCheckoutBreakdown, t as BILLING_PLANS } from "./billing-plans-CyMNuO12.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { f as Download, o as Printer } from "../_libs/lucide-react.mjs";
import { a as DialogContent, c as DialogHeader, f as cn, g as createSsrRpc, i as Dialog, it as useServerFn, l as DialogTitle, o as DialogDescription } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as PortalShell } from "./PortalShell-p-NxmVOT.mjs";
import { t as BillingPlans } from "./BillingPlans-CD9bIEaT.mjs";
import { i as TabsTrigger$1, n as TabsContent$1, r as TabsList$1, t as Tabs$1 } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/deals-vwFmhrBV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MaintenanceScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-maintenance px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-lg text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xl font-medium text-muted-foreground",
				children: "System Under Emergency Maintenance. Please contact administration."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/developer",
				className: "mt-4 inline-block text-sm font-medium text-muted-foreground underline underline-offset-4",
				children: "Developer control panel"
			})]
		})
	});
}
function YardMaintenanceScreen({ yardName }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-muted/30 px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			role: "status",
			className: "mx-auto max-w-2xl rounded-2xl border bg-card p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-[0.18em] text-primary",
					children: yardName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-2xl font-bold",
					children: "Scheduled Maintenance"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-base leading-7 text-muted-foreground",
					children: "Our technical team is currently performing scheduled maintenance and updates on your yard workspace. We'll be back shortly."
				})
			]
		})
	});
}
var planTier = _enum([
	"growth",
	"pro",
	"enterprise"
]);
var checkoutSchema = object({
	planTier,
	provider: _enum(["mpesa", "paystack"]),
	phone: string().trim().min(7).max(24).optional(),
	billingEmail: string().trim().optional()
});
var scheduleSchema = object({ planTier });
var getBillingDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth]).handler(createSsrRpc("9ef25f686b57535dd06dcfb72af22efb9b9a4befcc03d329d205ca6e9ed7ba5a"));
var scheduleBillingDowngrade = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => scheduleSchema.parse(input)).handler(createSsrRpc("cc2688a4187290d5d76a0f8f516427f8126bc4c374251a2db6dc60ae4b4ac6d8"));
var cancelScheduledBillingDowngrade = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).handler(createSsrRpc("56d63c4170c57c10e6b73a35e2d9aadab6e2b64b91929d2fc6ce57bfd5768f14"));
var startBillingCheckout = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => checkoutSchema.parse(input)).handler(createSsrRpc("83fc1b47dee4f5de2f0c6f0dff765ba84e3fbc61ad11226167e80241bc9c2094"));
var Tabs = Tabs$1;
var TabsList = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList$1, {
	ref,
	className: cn("inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground", className),
	...props
}));
TabsList.displayName = TabsList$1.displayName;
var TabsTrigger = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger$1, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow", className),
	...props
}));
TabsTrigger.displayName = TabsTrigger$1.displayName;
var TabsContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent$1, {
	ref,
	className: cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className),
	...props
}));
TabsContent.displayName = TabsContent$1.displayName;
function formatDate(value) {
	if (!value) return "Not set";
	return new Intl.DateTimeFormat("en-KE", {
		dateStyle: "medium",
		timeZone: "Africa/Nairobi"
	}).format(new Date(value));
}
function formatPhone(value) {
	const digits = value.replace(/\D/g, "");
	if (digits.startsWith("0")) return `254${digits.slice(1, 10)}`;
	if (digits.startsWith("254")) return digits.slice(0, 12);
	return digits.startsWith("7") || digits.startsWith("1") ? `254${digits.slice(0, 9)}` : digits.slice(0, 12);
}
function csvCell(value) {
	return `"${value.replaceAll("\"", "\"\"")}"`;
}
function BillingPanel({ paymentOnly = false }) {
	const loadBilling = useServerFn(getBillingDashboard);
	const beginCheckout = useServerFn(startBillingCheckout);
	const scheduleDowngrade = useServerFn(scheduleBillingDowngrade);
	const cancelDowngrade = useServerFn(cancelScheduledBillingDowngrade);
	const [dashboard, setDashboard] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [selectedTier, setSelectedTier] = (0, import_react.useState)(null);
	const [method, setMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [sandboxPayment, setSandboxPayment] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [simulating, setSimulating] = (0, import_react.useState)(false);
	async function refresh() {
		setLoading(true);
		try {
			setDashboard(await loadBilling());
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not load billing details.");
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		let active = true;
		setLoading(true);
		loadBilling().then((result) => {
			if (active) setDashboard(result);
		}).catch((error) => {
			if (active) toast.error(error instanceof Error ? error.message : "Could not load billing details.");
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [loadBilling]);
	(0, import_react.useEffect)(() => {
		if (!paymentOnly) return;
		let active = true;
		const interval = window.setInterval(() => {
			loadBilling().then((latest) => {
				if (!active) return;
				setDashboard(latest);
				if (latest.subscription_status === "active" && latest.current_period_end && new Date(latest.current_period_end).getTime() > Date.now()) window.location.reload();
			}).catch((error) => {
				if (active) {
					window.clearInterval(interval);
					toast.error(error instanceof Error ? error.message : "Could not check the payment status.");
				}
			});
		}, 1e4);
		return () => {
			active = false;
			window.clearInterval(interval);
		};
	}, [loadBilling, paymentOnly]);
	const graceDaysLeft = dashboard?.current_period_end ? Math.ceil((new Date(dashboard.current_period_end).getTime() + 2592e5 - Date.now()) / 864e5) : 0;
	const inGrace = Boolean(dashboard?.current_period_end && new Date(dashboard.current_period_end).getTime() < Date.now() && graceDaysLeft > 0);
	const tierIndex = dashboard ? BILLING_PLANS.findIndex((plan) => plan.tier === dashboard.plan_tier) : -1;
	async function chooseTier(tier) {
		if (!dashboard) return;
		const nextIndex = BILLING_PLANS.findIndex((plan) => plan.tier === tier);
		if (nextIndex < tierIndex) {
			if (!window.confirm(`Schedule a switch to ${BILLING_PLANS[nextIndex]?.name} at the end of this billing period?`)) return;
			try {
				await scheduleDowngrade({ data: { planTier: tier } });
				toast.success("Downgrade scheduled for the end of this billing period.");
				await refresh();
			} catch (error) {
				toast.error(error instanceof Error ? error.message : "Could not schedule the downgrade.");
			}
			return;
		}
		setMethod("mpesa");
		setSelectedTier(tier);
	}
	async function submitCheckout() {
		if (!selectedTier) return;
		if (method === "mpesa" && !phone) {
			toast.error("Enter the M-Pesa phone number for the STK prompt.");
			return;
		}
		setSubmitting(true);
		setSandboxPayment(null);
		try {
			const result = await beginCheckout({ data: {
				planTier: selectedTier,
				provider: method,
				...method === "mpesa" ? { phone } : {}
			} });
			if (result.provider === "paystack") {
				window.location.assign(result.authorizationUrl);
				return;
			}
			toast.success(result.message);
			setPhone("");
			if (result.sandboxSimulationEnabled) setSandboxPayment({
				checkoutRequestId: result.checkoutRequestId,
				amountKsh: result.amountKsh
			});
			else setSelectedTier(null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not start checkout.");
		} finally {
			setSubmitting(false);
		}
	}
	async function simulateSandboxPayment() {
		if (!sandboxPayment || simulating) return;
		setSimulating(true);
		try {
			if (!(await fetch("/api/webhooks/mpesa", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-vroomlink-sandbox-simulation": "1"
				},
				body: JSON.stringify({ Body: { stkCallback: {
					CheckoutRequestID: sandboxPayment.checkoutRequestId,
					ResultCode: 0,
					ResultDesc: "The service request is processed successfully.",
					CallbackMetadata: { Item: [
						{
							Name: "Amount",
							Value: sandboxPayment.amountKsh
						},
						{
							Name: "MpesaReceiptNumber",
							Value: `SBX${Date.now()}`
						},
						{
							Name: "TransactionDate",
							Value: Number((/* @__PURE__ */ new Date()).toISOString().replace(/\D/g, "").slice(0, 14))
						}
					] }
				} } })
			})).ok) throw new Error("The sandbox payment simulation could not be processed.");
			toast.success("Sandbox payment confirmed. Your yard is being unlocked.");
			window.location.assign("/dealer");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not simulate the sandbox payment.");
		} finally {
			setSimulating(false);
		}
	}
	function downloadInvoices() {
		if (!dashboard) return;
		const csv = [[
			"Invoice Number",
			"Plan Tier",
			"Amount KES",
			"Payment Method",
			"Reference",
			"Status",
			"Period Start",
			"Period End",
			"Created At"
		], ...dashboard.invoices.map((invoice) => [
			invoice.invoice_number,
			invoice.plan_tier,
			invoice.amount_kes,
			invoice.payment_method,
			invoice.transaction_reference,
			invoice.status,
			invoice.period_start,
			invoice.period_end,
			invoice.created_at
		])].map((row) => row.map(csvCell).join(",")).join("\r\n");
		const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "vroomlink-billing-invoices.csv";
		link.click();
		URL.revokeObjectURL(url);
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-8 text-sm text-muted-foreground",
		children: "Loading billing details…"
	});
	if (!dashboard) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-8 text-sm text-muted-foreground",
		children: "Billing details are unavailable for this account."
	});
	const currentPlan = BILLING_PLANS.find((plan) => plan.tier === dashboard.plan_tier);
	const selectedPlan = BILLING_PLANS.find((plan) => plan.tier === selectedTier);
	const checkoutBreakdown = selectedTier ? calculateCheckoutBreakdown(selectedTier, dashboard.setup_deposit_paid_kes, dashboard.setup_fee_paid) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [paymentOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Renew your current plan or choose another tier to restore workspace access." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600",
					children: "Select one of the active plans below. Growth includes up to 35 active vehicles; Pro Yard and Enterprise include unlimited stock."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingPlans, {
					currentTier: dashboard.plan_tier,
					onSelect: (tier) => {
						setMethod("mpesa");
						setSelectedTier(tier);
					}
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			inGrace && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				role: "status",
				className: "border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-bold",
					children: "Subscription payment is overdue"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1",
					children: [
						"Staff dashboards will be locked after the 3-day grace period.",
						" ",
						graceDaysLeft,
						" ",
						graceDaysLeft === 1 ? "day" : "days",
						" remain."
					]
				})]
			}),
			dashboard.subscription_status === "suspended" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				role: "status",
				className: "border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-950",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-bold",
					children: "Staff access is suspended"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1",
					children: "Complete a payment to reactivate your subscription and staff dashboards."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 border-b border-slate-200 pb-6 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase text-slate-500",
						children: "Current plan"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-lg font-bold",
						children: currentPlan?.name
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase text-slate-500",
						children: "Subscription status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-lg font-bold capitalize",
						children: dashboard.subscription_status.replace("_", " ")
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase text-slate-500",
						children: "Current period ends"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-lg font-bold",
						children: formatDate(dashboard.current_period_end)
					})] })
				]
			}),
			dashboard.scheduled_plan_tier && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-3 border border-amber-300 bg-amber-50 p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Downgrade to",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: BILLING_PLANS.find((plan) => plan.tier === dashboard.scheduled_plan_tier)?.name }),
					" ",
					"scheduled for ",
					formatDate(dashboard.current_period_end),
					"."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "border border-slate-400 px-3 py-2 font-semibold",
					onClick: async () => {
						try {
							await cancelDowngrade();
							toast.success("Scheduled downgrade cancelled.");
							await refresh();
						} catch (error) {
							toast.error(error instanceof Error ? error.message : "Could not cancel the downgrade.");
						}
					},
					children: "Cancel downgrade"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-bold",
					children: "Plans and pricing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-slate-600",
					children: [
						"Active vehicles: ",
						dashboard.counts.active_vehicles,
						" · Managers:",
						" ",
						dashboard.counts.managers,
						" · Salespeople:",
						" ",
						dashboard.counts.salespeople,
						" · Brokers:",
						" ",
						dashboard.counts.brokers
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingPlans, {
				currentTier: dashboard.plan_tier,
				onSelect: (tier) => void chooseTier(tier)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "print:break-before-page",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex flex-wrap items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-bold",
						children: "Billing & invoices"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-slate-600",
						children: [dashboard.invoices.length, " recent invoices"]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 print:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							title: "Download invoice history as CSV",
							onClick: downloadInvoices,
							className: "inline-flex h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Download"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							title: "Print invoice history",
							onClick: () => window.print(),
							className: "inline-flex h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4" }), " Print"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto border border-slate-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[820px] border-collapse text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-slate-50 text-xs uppercase text-slate-600",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Invoice"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Plan"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Amount"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Method / reference"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Period"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Status"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: dashboard.invoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-6 text-center text-slate-500",
							colSpan: 7,
							children: "No invoices yet."
						}) }) : dashboard.invoices.map((invoice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-slate-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 font-semibold",
									children: invoice.invoice_number
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3",
									children: formatDate(invoice.created_at)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 capitalize",
									children: invoice.plan_tier
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3",
									children: [
										"KSh",
										" ",
										Number(invoice.amount_kes).toLocaleString("en-KE")
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "capitalize",
											children: invoice.payment_method
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-slate-500",
											children: invoice.transaction_reference
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3",
									children: [
										formatDate(invoice.period_start),
										" –",
										" ",
										formatDate(invoice.period_end)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 capitalize",
									children: invoice.status
								})
							]
						}, invoice.id)) })]
					})
				})]
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: selectedTier !== null,
			onOpenChange: (open) => {
				if (!open) {
					setSelectedTier(null);
					setSandboxPayment(null);
				}
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
				"Checkout ·",
				" ",
				BILLING_PLANS.find((plan) => plan.tier === selectedTier)?.name
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Choose how you would like to pay. Your plan and charge are verified on the server." })] }), selectedTier && selectedPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					selectedPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border bg-muted/40 p-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Setup Fee (KSh",
							" ",
							checkoutBreakdown?.setupFeeKes.toLocaleString("en-KE"),
							") - Deposit Paid (KSh",
							" ",
							checkoutBreakdown?.depositPaidKes.toLocaleString("en-KE"),
							") = Remaining Setup (KSh",
							" ",
							checkoutBreakdown?.remainingSetupKes.toLocaleString("en-KE"),
							") + First Month (KSh",
							" ",
							checkoutBreakdown?.firstMonthKes.toLocaleString("en-KE"),
							")"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 font-bold",
							children: [
								"Total due today: KSh",
								" ",
								checkoutBreakdown?.totalDueTodayKes.toLocaleString("en-KE")
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						value: method,
						onValueChange: (value) => setMethod(value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "grid w-full grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "mpesa",
									children: "M-Pesa"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "paystack",
									children: "Card (Paystack)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "mpesa",
								className: "space-y-3 pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1 text-sm font-semibold",
									children: ["M-Pesa phone number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: phone,
										onChange: (event) => setPhone(formatPhone(event.target.value)),
										inputMode: "tel",
										autoComplete: "tel",
										placeholder: "254712345678",
										className: "h-10 w-full border border-slate-300 px-3 font-normal"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: "The STK prompt will be sent to this number."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "paystack",
								className: "pt-3 text-sm text-slate-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pay securely by card through Paystack." })
							})
						]
					}),
					sandboxPayment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "STK push sent. Confirm it on your phone, or use the sandbox test action below." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: simulating,
							onClick: () => void simulateSandboxPayment(),
							className: "min-h-10 w-full border border-amber-700 px-3 font-bold hover:bg-amber-100 disabled:opacity-50",
							children: simulating ? "Confirming test payment…" : "Simulate Sandbox M-Pesa Payment (Test)"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-slate-200 pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: submitting,
							onClick: () => void submitCheckout(),
							className: "h-11 w-full bg-teal-700 px-4 font-bold text-white hover:bg-teal-800 disabled:opacity-50",
							children: submitting ? "Starting checkout…" : method === "mpesa" ? "Send M-Pesa prompt" : "Continue to Paystack"
						})
					})
				]
			})] })
		})]
	});
}
function SubscriptionExpiredScreen({ owner, yardName, yardSlug }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalShell, {
		yardSlug,
		title: owner ? "Subscription Ended — Choose a Plan & Pay" : "Workspace locked",
		description: yardName ? `${yardName} workspace` : "Yard workspace",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			role: "status",
			className: "mx-auto max-w-3xl space-y-4 border border-red-200 bg-red-50 p-6 text-red-950",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold",
					children: "Subscription Ended"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: owner ? "Your yard workspace is locked. Choose any plan and pay by M-Pesa or card to restore access." : "This yard workspace is locked because its subscription is inactive. Ask the owner to renew the subscription." }),
				owner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingPanel, { paymentOnly: true }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Workspace data and actions will be available again after payment is confirmed."
				})
			]
		})
	});
}
var DEAL_STATUS_LABEL = {
	PENDING: "Pending Manager Approval",
	DEPOSIT_VERIFIED: "Deposit Verified",
	COMPLETED: "Completed",
	REJECTED: "Rejected"
};
var DEAL_STATUS_STYLE = {
	PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
	DEPOSIT_VERIFIED: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
	COMPLETED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
	REJECTED: "bg-red-500/15 text-red-700 dark:text-red-400"
};
var PAYMENT_METHOD_LABEL = {
	MPESA: "M-Pesa",
	BANK_TRANSFER: "Bank transfer",
	FINANCING: "Financing",
	CASH: "Cash"
};
var LEAD_STATUS_LABEL = {
	NEW: "New",
	FOLLOWING_UP: "Following up",
	CONVERTED: "Converted",
	LOST: "Lost"
};
var isOpenDeal = (status) => status === "PENDING" || status === "DEPOSIT_VERIFIED";
var BROKER_LEAD_STATUSES = [
	"NEW",
	"CONTACTED",
	"VIEWING_SCHEDULED",
	"NEGOTIATING",
	"SOLD",
	"LOST"
];
var BROKER_LEAD_STATUS_LABEL = {
	NEW: "New",
	CONTACTED: "Contacted",
	VIEWING_SCHEDULED: "Viewing scheduled",
	NEGOTIATING: "Negotiating",
	SOLD: "Sold",
	LOST: "Lost"
};
var BROKER_LEAD_STATUS_STYLE = {
	NEW: "bg-primary/10 text-primary",
	CONTACTED: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
	VIEWING_SCHEDULED: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
	NEGOTIATING: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
	SOLD: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
	LOST: "bg-red-500/15 text-red-700 dark:text-red-400"
};
//#endregion
export { DEAL_STATUS_LABEL as a, MaintenanceScreen as c, YardMaintenanceScreen as d, isOpenDeal as f, BillingPanel as i, PAYMENT_METHOD_LABEL as l, BROKER_LEAD_STATUS_LABEL as n, DEAL_STATUS_STYLE as o, BROKER_LEAD_STATUS_STYLE as r, LEAD_STATUS_LABEL as s, BROKER_LEAD_STATUSES as t, SubscriptionExpiredScreen as u };
