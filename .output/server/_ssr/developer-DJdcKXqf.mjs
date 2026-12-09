import { o as __toESM } from "../_runtime.mjs";
import { C as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { $ as updatePartnershipRequestStatus, B as setDealerSubscriptionActive, H as setRailwaySystemActive, T as getDeveloperDashboard, X as updateDealerAccount, a as DialogContent, c as DialogHeader, i as Dialog, it as useServerFn, l as DialogTitle, m as createDealerAccount, o as DialogDescription, s as DialogFooter, y as deleteDealer, z as setDealerAvailability } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as formatKsh } from "./format-CZHx-9Vt.mjs";
import { n as PortalShell, t as MetricCard } from "./PortalShell-p-NxmVOT.mjs";
import { t as YardQrCodeButton } from "./YardQrCodeButton-Bs1IMWI8.mjs";
import { t as Route } from "./developer-CAHDmSUW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/developer-DJdcKXqf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function localDateTime(value) {
	const date = value ? new Date(value) : new Date(Date.now() + 2592e6);
	return (/* @__PURE__ */ new Date(date.getTime() - date.getTimezoneOffset() * 6e4)).toISOString().slice(0, 16);
}
function emptyDealerForm() {
	return {
		showroomName: "",
		location: "",
		slug: "",
		whatsappPhone: "",
		ownerName: "",
		ownerEmail: "",
		ownerTemporaryPassword: "",
		planTier: "growth",
		subscriptionStatus: "trial",
		setupDepositPaidKes: "0",
		subscriptionExpiresAt: localDateTime(),
		customDomain: "",
		logoUrl: "",
		brandColor: "#14b8a6"
	};
}
function slugFromYardName(name) {
	return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/g, "");
}
function DeveloperAdmin() {
	const { active: initialActive } = Route.useLoaderData();
	const router = useRouter();
	const setSystemActive = useServerFn(setRailwaySystemActive);
	const loadDashboard = useServerFn(getDeveloperDashboard);
	const saveDealer = useServerFn(createDealerAccount);
	const editDealer = useServerFn(updateDealerAccount);
	const removeDealer = useServerFn(deleteDealer);
	const updateDealerAvailability = useServerFn(setDealerAvailability);
	const updateDealerSubscription = useServerFn(setDealerSubscriptionActive);
	const updateApplication = useServerFn(updatePartnershipRequestStatus);
	const [active, setActive] = (0, import_react.useState)(initialActive);
	const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [dashboard, setDashboard] = (0, import_react.useState)(null);
	const [loadingDashboard, setLoadingDashboard] = (0, import_react.useState)(false);
	const [accessStatus, setAccessStatus] = (0, import_react.useState)("checking");
	const [accessError, setAccessError] = (0, import_react.useState)("");
	const [creatingDealer, setCreatingDealer] = (0, import_react.useState)(false);
	const [dealerDialogOpen, setDealerDialogOpen] = (0, import_react.useState)(false);
	const [dealerForm, setDealerForm] = (0, import_react.useState)(emptyDealerForm);
	const [dealerFormMode, setDealerFormMode] = (0, import_react.useState)({ type: "create" });
	const [slugEdited, setSlugEdited] = (0, import_react.useState)(false);
	const [selectedYardIds, setSelectedYardIds] = (0, import_react.useState)([]);
	const [yardAction, setYardAction] = (0, import_react.useState)(null);
	const [updatingYards, setUpdatingYards] = (0, import_react.useState)(false);
	const [updatingSubscriptionId, setUpdatingSubscriptionId] = (0, import_react.useState)(null);
	const [yardToDelete, setYardToDelete] = (0, import_react.useState)(null);
	const [deletingYard, setDeletingYard] = (0, import_react.useState)(false);
	const [updatingApplicationId, setUpdatingApplicationId] = (0, import_react.useState)(null);
	const [applicationReplies, setApplicationReplies] = (0, import_react.useState)({});
	const refreshDashboard = (0, import_react.useCallback)(async (quiet = false) => {
		setLoadingDashboard(true);
		try {
			const result = await loadDashboard();
			setDashboard(result);
			setAccessStatus("authorized");
			setAccessError("");
			if (!quiet) toast.success("Super-admin access verified.");
		} catch (error) {
			setDashboard(null);
			setAccessStatus("denied");
			const message = error instanceof Error ? error.message : "Could not verify developer access.";
			setAccessError(message);
			if (!quiet) {
				console.error("Could not verify developer access", error);
				toast.error(message);
			}
		} finally {
			setLoadingDashboard(false);
		}
	}, [loadDashboard]);
	(0, import_react.useEffect)(() => {
		refreshDashboard(true);
	}, [refreshDashboard]);
	async function toggleSystem() {
		setBusy(true);
		try {
			const result = await setSystemActive({ data: { active: !active } });
			setActive(result.active);
			setConfirmOpen(false);
			toast.success(result.active ? "System routines are active." : "System routines shut down.");
			await router.invalidate();
		} catch (error) {
			console.error("Could not change global system status", error);
			toast.error(error instanceof Error ? error.message : "Could not update system status. Super-admin authentication is required.");
		} finally {
			setBusy(false);
		}
	}
	function openCreateDealer(prefill) {
		const form = {
			...emptyDealerForm(),
			...prefill
		};
		if (prefill?.showroomName && !prefill.slug) form.slug = slugFromYardName(prefill.showroomName);
		setDealerForm(form);
		setDealerFormMode({ type: "create" });
		setSlugEdited(Boolean(prefill?.slug));
		setDealerDialogOpen(true);
	}
	function openEditDealer(dealer) {
		setDealerForm({
			...emptyDealerForm(),
			showroomName: dealer.showroom_name,
			location: dealer.location,
			slug: dealer.slug,
			whatsappPhone: dealer.whatsapp_phone,
			ownerName: dealer.owner_name,
			ownerEmail: dealer.owner_email,
			planTier: dealer.plan_tier,
			subscriptionStatus: dealer.subscription_status === "suspended" ? "suspended" : dealer.subscription_status === "active" ? "active" : "trial",
			setupDepositPaidKes: String(dealer.setup_deposit_paid_kes),
			subscriptionExpiresAt: localDateTime(dealer.subscription_expires_at),
			customDomain: dealer.custom_domain ?? "",
			logoUrl: dealer.logo_url ?? "",
			brandColor: dealer.brand_color
		});
		setDealerFormMode({
			type: "edit",
			dealerId: dealer.id
		});
		setSlugEdited(true);
		setDealerDialogOpen(true);
	}
	function changeDealerForm(key, value) {
		setDealerForm((current) => ({
			...current,
			[key]: value
		}));
	}
	async function registerDealer(event) {
		event.preventDefault();
		setCreatingDealer(true);
		try {
			const data = {
				showroomName: dealerForm.showroomName,
				location: dealerForm.location,
				slug: dealerForm.slug,
				whatsappPhone: dealerForm.whatsappPhone,
				ownerName: dealerForm.ownerName,
				ownerEmail: dealerForm.ownerEmail,
				planTier: dealerForm.planTier,
				subscriptionStatus: dealerForm.subscriptionStatus,
				setupDepositPaidKes: Number(dealerForm.setupDepositPaidKes),
				subscriptionExpiresAt: new Date(dealerForm.subscriptionExpiresAt).toISOString(),
				customDomain: dealerForm.customDomain.trim() || null,
				logoUrl: dealerForm.logoUrl.trim() || null,
				brandColor: dealerForm.brandColor
			};
			if (dealerFormMode.type === "edit") {
				await editDealer({ data: {
					...data,
					dealerId: dealerFormMode.dealerId
				} });
				toast.success("Yard details and owner account updated.");
			} else {
				await saveDealer({ data: {
					...data,
					ownerTemporaryPassword: dealerForm.ownerTemporaryPassword.trim() || null
				} });
				toast.success("Yard workspace and owner record created.");
			}
			setDealerDialogOpen(false);
			setDealerForm(emptyDealerForm());
			await refreshDashboard(true);
		} catch (error) {
			console.error("Could not create dealer account", error);
			toast.error(error instanceof Error ? error.message : "Could not create dealer account.");
		} finally {
			setCreatingDealer(false);
		}
	}
	async function applyYardAvailability() {
		if (!yardAction) return;
		setUpdatingYards(true);
		try {
			const result = await updateDealerAvailability({ data: yardAction });
			setSelectedYardIds((selected) => selected.filter((id) => !result.dealerIds.includes(id)));
			setYardAction(null);
			toast.success(result.active ? "Selected car yards are active." : "Selected car yards have been shut down.");
			await refreshDashboard(true);
		} catch (error) {
			console.error("Could not change car yard availability", error);
			toast.error(error instanceof Error ? error.message : "Could not update the selected car yards.");
		} finally {
			setUpdatingYards(false);
		}
	}
	async function toggleSubscription(dealerId, active) {
		setUpdatingSubscriptionId(dealerId);
		try {
			await updateDealerSubscription({ data: {
				dealerId,
				active
			} });
			toast.success(active ? "Subscription reactivated. Yard access is restored." : "Subscription deactivated. Staff access is locked.");
			await refreshDashboard(true);
		} catch (error) {
			console.error("Could not change yard subscription status", error);
			toast.error(error instanceof Error ? error.message : "Could not update subscription status.");
		} finally {
			setUpdatingSubscriptionId(null);
		}
	}
	async function permanentlyDeleteYard() {
		if (!yardToDelete) return;
		setDeletingYard(true);
		try {
			await removeDealer({ data: { dealerId: yardToDelete.id } });
			setSelectedYardIds((selected) => selected.filter((id) => id !== yardToDelete.id));
			setYardToDelete(null);
			toast.success(`${yardToDelete.name} and its operational records deleted.`);
			await refreshDashboard(true);
		} catch (error) {
			console.error("Could not permanently delete car yard", error);
			toast.error(error instanceof Error ? error.message : "Could not delete car yard.");
		} finally {
			setDeletingYard(false);
		}
	}
	async function reviewApplication(requestId, status, response, successMessage) {
		setUpdatingApplicationId(requestId);
		try {
			await updateApplication({ data: {
				requestId,
				status,
				response
			} });
			toast.success(successMessage);
			await refreshDashboard(true);
		} catch (error) {
			console.error("Could not update partnership application", error);
			toast.error(error instanceof Error ? error.message : "Could not update the application status.");
		} finally {
			setUpdatingApplicationId(null);
		}
	}
	const monthlyCashflow = dashboard?.payments.reduce((sum, payment) => sum + Number(payment.amount_ksh), 0) ?? 0;
	const activeSubscriptions = dashboard?.dealers.filter((dealer) => dealer.is_active && ["trial", "active"].includes(dealer.subscription_status) && new Date(dealer.subscription_expires_at).getTime() > Date.now()).length ?? 0;
	const publicShowroomSlug = dashboard?.dealers.find((dealer) => dealer.is_active && ["trial", "active"].includes(dealer.subscription_status) && new Date(dealer.subscription_expires_at).getTime() > Date.now())?.slug;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalShell, {
		yardSlug: publicShowroomSlug,
		title: "Developer Admin Panel",
		description: "Platform health, dealer subscriptions, and global maintenance controls.",
		children: accessStatus === "checking" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "rounded-2xl border bg-card p-8 text-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Verifying administrator access…"
			})
		}) : accessStatus === "denied" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Developer access restricted"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Sign in with the VroomLink account assigned the super-admin role using the Sign in control in the header. A password in the page itself would not protect these operations."
				}),
				accessError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 rounded-lg bg-muted p-3 text-left text-xs text-muted-foreground",
					children: accessError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void refreshDashboard(),
					disabled: loadingDashboard,
					className: "mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
					children: loadingDashboard ? "Checking…" : "Verify super-admin access"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mb-8 rounded-2xl border-2 border-red-500 bg-red-50 p-5 shadow-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col justify-between gap-5 md:flex-row md:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[0.18em] text-red-700",
							children: "Emergency control"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2 text-xl font-bold text-red-950",
							children: active ? "Platform routines are active" : "Platform is under maintenance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-2xl text-sm text-red-900",
							children: "Shutdown blocks standard catalog and write operations. Re-enabling requires an authenticated super-admin account."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setConfirmOpen(true),
						className: "min-h-12 shrink-0 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2",
						children: active ? "SHUT DOWN ALL SYSTEM ROUTINES" : "RESTORE SYSTEM ROUTINES"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5 flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Platform overview"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Live subscription and payment records are visible to verified super-admins."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void refreshDashboard(),
					disabled: loadingDashboard,
					className: "h-10 rounded-lg border bg-card px-4 text-sm font-semibold transition hover:bg-accent disabled:opacity-50",
					children: loadingDashboard ? "Loading…" : dashboard ? "Refresh live data" : "Load live data"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Active car yards",
					value: dashboard ? String(activeSubscriptions) : "—",
					detail: dashboard ? `${dashboard.dealers.length} registered yards` : "Load live data to view"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Monthly cashflow (KSh)",
					value: dashboard ? formatKsh(monthlyCashflow) : "—",
					detail: "Recorded subscription events this month"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Create a car yard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Create the yard workspace, configure its subscription, and add the initial owner account."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => openCreateDealer(),
					className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground",
					children: "Create Yard"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 overflow-hidden rounded-2xl border bg-card shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-b p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Car Yard subscriptions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Yard details, staff sign-in emails, and individual access controls."
					})] }), dashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800",
						children: "Live data"
					})]
				}), dashboard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mr-auto text-sm text-muted-foreground",
									children: [selectedYardIds.length, " yards selected"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelectedYardIds(selectedYardIds.length > 0 && selectedYardIds.length === dashboard.dealers.length ? [] : dashboard.dealers.map((dealer) => dealer.id)),
									className: "h-9 rounded-lg border px-3 text-sm font-medium hover:bg-accent",
									children: selectedYardIds.length > 0 && selectedYardIds.length === dashboard.dealers.length ? "Clear selection" : "Select all"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: selectedYardIds.length === 0 || updatingYards,
									onClick: () => setYardAction({
										dealerIds: selectedYardIds,
										active: false
									}),
									className: "h-9 rounded-lg bg-red-700 px-3 text-sm font-semibold text-white disabled:opacity-50",
									children: "Shut down selected"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: selectedYardIds.length === 0 || updatingYards,
									onClick: () => setYardAction({
										dealerIds: selectedYardIds,
										active: true
									}),
									className: "h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50",
									children: "Restore selected"
								})
							]
						}),
						dashboard.dealers.map((dealer) => {
							const subscriptionActive = ["trial", "active"].includes(dealer.subscription_status) && new Date(dealer.subscription_expires_at).getTime() > Date.now();
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-xl border p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"aria-label": `Select ${dealer.showroom_name}`,
											checked: selectedYardIds.includes(dealer.id),
											onChange: (event) => setSelectedYardIds((selected) => event.target.checked ? [...selected, dealer.id] : selected.filter((id) => id !== dealer.id)),
											className: "mt-1 h-4 w-4 accent-primary"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-semibold",
												children: dealer.showroom_name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm text-muted-foreground",
												children: [
													dealer.location,
													" · /",
													dealer.slug
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardQrCodeButton, {
													yardName: dealer.showroom_name,
													slug: dealer.slug
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => openEditDealer(dealer),
													className: "h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-accent",
													children: "Edit Yard"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: updatingSubscriptionId === dealer.id || !subscriptionActive && new Date(dealer.subscription_expires_at).getTime() <= Date.now(),
													onClick: () => void toggleSubscription(dealer.id, !subscriptionActive),
													title: !subscriptionActive && new Date(dealer.subscription_expires_at).getTime() <= Date.now() ? "An expired subscription can be reactivated after payment." : subscriptionActive ? "Deactivate subscription and lock workspace access" : "Reactivate subscription",
													className: `rounded-full px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${subscriptionActive ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-red-100 text-red-800 hover:bg-red-200"}`,
													children: subscriptionActive ? "Subscription active" : "Subscription inactive"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `rounded-full px-2.5 py-1 text-xs font-semibold ${dealer.is_active ? "bg-blue-100 text-blue-800" : "bg-gray-200 text-gray-800"}`,
													children: dealer.is_active ? "Yard online" : "Yard shut down"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: updatingYards,
													onClick: () => setYardAction({
														dealerIds: [dealer.id],
														active: !dealer.is_active
													}),
													className: `h-9 rounded-lg px-3 text-sm font-semibold text-white disabled:opacity-50 ${dealer.is_active ? "bg-red-700 hover:bg-red-800" : "bg-primary hover:bg-primary/90"}`,
													children: dealer.is_active ? "Shut down yard" : "Restore yard"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: deletingYard,
													onClick: () => setYardToDelete({
														id: dealer.id,
														name: dealer.showroom_name
													}),
													className: "h-9 rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50",
													children: "Delete yard"
												})
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
									className: "mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
											children: "Subscription expires"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "mt-1",
											children: new Date(dealer.subscription_expires_at).toLocaleString("en-KE")
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
											children: "Yard contact"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "mt-1",
											children: dealer.whatsapp_phone
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "sm:col-span-2 lg:col-span-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
												children: "Staff sign-in accounts"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "mt-1",
												children: dealer.workers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "No staff accounts"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "space-y-2",
													children: dealer.workers.map((worker) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "rounded-lg bg-muted/50 p-2",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "block font-medium",
																children: [
																	worker.full_name,
																	" ·",
																	" ",
																	worker.workspace_role.replaceAll("_", " ")
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "block break-all text-muted-foreground",
																children: worker.email
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-xs text-muted-foreground",
																children: [
																	worker.login_linked ? "Sign-in linked" : "Login not linked yet",
																	" · ",
																	worker.is_active ? "Account enabled" : "Account deactivated"
																]
															})
														]
													}, `${dealer.id}-${worker.email}`))
												})
											})]
										})
									]
								})]
							}, dealer.id);
						}),
						dashboard.dealers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-5 text-center text-sm text-muted-foreground",
							children: "No car yards have been registered."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-sm text-muted-foreground",
					children: "Dashboard records are private. Authenticate as a super-admin to load them."
				})]
			}),
			dashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-2xl border bg-card p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Yard & partner applications"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Review incoming requests, reply to applicants, and record an approval decision."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 divide-y",
						children: [dashboard.partnershipRequests.map((request) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "flex flex-col gap-4 py-4 sm:flex-row sm:items-start sm:justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold",
											children: request.contact_name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize",
											children: request.status
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
										className: "mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "inline font-semibold",
												children: "Request: "
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "inline capitalize",
												children: request.request_type.replaceAll("_", " ")
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "inline font-semibold",
												children: "Contact: "
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "inline",
												children: request.contact_name
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "inline font-semibold",
												children: "Email: "
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "inline break-all",
												children: request.email
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
												className: "inline font-semibold",
												children: ["Phone / WhatsApp:", " "]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "inline",
												children: request.phone
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "inline font-semibold",
												children: "Yard name: "
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "inline",
												children: request.yard_name ?? "Not provided"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "inline font-semibold",
												children: "Location: "
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "inline",
												children: request.location ?? "Not provided"
											})] })
										]
									}),
									request.request_type === "yard_registration" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-2 inline-flex rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-900",
										children: [
											"Selected Billing Plan:",
											" ",
											request.selected_plan_tier === "pro" ? "Pro Yard" : request.selected_plan_tier === "enterprise" ? "Enterprise" : "Growth"
										]
									}),
									request.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm",
										children: request.notes
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-3 block max-w-xl text-xs font-medium text-muted-foreground",
										children: ["Reply to applicant", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: applicationReplies[request.id] ?? request.developer_response ?? "",
											onChange: (event) => setApplicationReplies((replies) => ({
												...replies,
												[request.id]: event.target.value
											})),
											maxLength: 1e3,
											rows: 2,
											className: "mt-1 w-full resize-y rounded-lg border bg-background px-3 py-2 text-sm font-normal text-foreground",
											placeholder: "Write an update or explain the decision..."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-xs text-muted-foreground",
										children: [
											"Submitted",
											" ",
											new Date(request.created_at).toLocaleString("en-KE")
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex shrink-0 flex-wrap gap-2",
								children: [
									request.request_type === "yard_registration" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openCreateDealer({
											showroomName: request.yard_name ?? "",
											location: request.location ?? "",
											ownerName: request.contact_name,
											ownerEmail: request.email,
											whatsappPhone: request.phone,
											planTier: request.selected_plan_tier ?? "growth"
										}),
										className: "h-9 rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800",
										children: "Create Yard From Request"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: updatingApplicationId === request.id,
										onClick: () => void reviewApplication(request.id, request.status, applicationReplies[request.id] ?? request.developer_response ?? "", "Reply saved."),
										className: "h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50",
										children: "Save reply"
									}),
									request.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: updatingApplicationId === request.id,
										onClick: () => void reviewApplication(request.id, "approved", applicationReplies[request.id] ?? request.developer_response ?? "", "Application approved."),
										className: "h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-50",
										children: "Approve"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: updatingApplicationId === request.id,
										onClick: () => void reviewApplication(request.id, "rejected", applicationReplies[request.id] ?? request.developer_response ?? "", "Application rejected."),
										className: "h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50",
										children: "Reject"
									})] })
								]
							})]
						}, request.id)), dashboard.partnershipRequests.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-5 text-sm text-muted-foreground",
							children: "No partnership applications have been submitted."
						})]
					})
				]
			}),
			dashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-2xl border bg-card p-5 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Monthly subscription cashflows"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 divide-y",
					children: [dashboard.payments.map((payment, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-2 py-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium capitalize",
								children: payment.provider
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatKsh(Number(payment.amount_ksh)) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: new Date(payment.paid_at).toLocaleString("en-KE")
							})
						]
					}, `${payment.provider}-${payment.paid_at}-${index}`)), dashboard.payments.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-5 text-sm text-muted-foreground",
						children: "No subscription payments recorded this month."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: dealerDialogOpen,
				onOpenChange: (open) => {
					if (!creatingDealer) setDealerDialogOpen(open);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] overflow-y-auto sm:max-w-3xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: dealerFormMode.type === "edit" ? "Edit Yard" : "Create Yard" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Set yard details, billing status, and owner contact information." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: (event) => void registerDealer(event),
						className: "grid gap-4 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Yard Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.showroomName,
									onChange: (event) => {
										const showroomName = event.target.value;
										setDealerForm((current) => ({
											...current,
											showroomName,
											slug: slugEdited ? current.slug : slugFromYardName(showroomName)
										}));
									},
									required: true,
									maxLength: 120,
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Slug", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.slug,
									onChange: (event) => {
										setSlugEdited(true);
										changeDealerForm("slug", event.target.value);
									},
									required: true,
									maxLength: 80,
									pattern: "[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*",
									placeholder: "westlands-prime",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Location / City", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.location,
									onChange: (event) => changeDealerForm("location", event.target.value),
									required: true,
									maxLength: 160,
									placeholder: "Westlands, Nairobi",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["WhatsApp Phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.whatsappPhone,
									onChange: (event) => changeDealerForm("whatsappPhone", event.target.value),
									type: "tel",
									required: true,
									maxLength: 24,
									placeholder: "254712345678",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Owner Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.ownerName,
									onChange: (event) => changeDealerForm("ownerName", event.target.value),
									required: true,
									maxLength: 160,
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Owner Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.ownerEmail,
									onChange: (event) => changeDealerForm("ownerEmail", event.target.value),
									type: "email",
									required: true,
									maxLength: 254,
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Plan Tier", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: dealerForm.planTier,
									onChange: (event) => changeDealerForm("planTier", event.target.value),
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "growth",
											children: "Growth"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "pro",
											children: "Pro Yard"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "enterprise",
											children: "Enterprise"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Subscription Status", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: dealerForm.subscriptionStatus,
									onChange: (event) => changeDealerForm("subscriptionStatus", event.target.value),
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "trial",
											children: "Trial"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "active",
											children: "Active"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "suspended",
											children: "Suspended"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Setup Deposit Already Paid (KSh)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.setupDepositPaidKes,
									onChange: (event) => changeDealerForm("setupDepositPaidKes", event.target.value),
									type: "number",
									min: "0",
									step: "1",
									required: true,
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Subscription Ends On", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.subscriptionExpiresAt,
									onChange: (event) => changeDealerForm("subscriptionExpiresAt", event.target.value),
									type: "datetime-local",
									required: true,
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Custom Domain (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.customDomain,
									onChange: (event) => changeDealerForm("customDomain", event.target.value),
									maxLength: 253,
									placeholder: "www.example.co.ke",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Logo URL (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.logoUrl,
									onChange: (event) => changeDealerForm("logoUrl", event.target.value),
									maxLength: 2048,
									placeholder: "https://...",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Brand Color", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.brandColor,
									onChange: (event) => changeDealerForm("brandColor", event.target.value),
									type: "color",
									required: true,
									className: "h-10 w-full rounded-lg border bg-background px-2"
								})]
							}),
							dealerFormMode.type === "create" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium sm:col-span-2",
								children: ["Owner Temporary Password (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: dealerForm.ownerTemporaryPassword,
									onChange: (event) => changeDealerForm("ownerTemporaryPassword", event.target.value),
									type: "text",
									autoComplete: "off",
									minLength: 8,
									maxLength: 128,
									placeholder: "Leave blank if the owner will use Google sign-in",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal sm:max-w-sm"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: creatingDealer,
									onClick: () => setDealerDialogOpen(false),
									className: "h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: creatingDealer,
									className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
									children: creatingDealer ? "Saving…" : dealerFormMode.type === "edit" ? "Save Changes" : "Create Yard"
								})]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: confirmOpen,
				onOpenChange: setConfirmOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: active ? "Shut down all system routines?" : "Restore system routines?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: active ? "The public marketplace and standard database operations will be blocked until a super-admin restores service." : "This will restore normal platform access for active, authorized users." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setConfirmOpen(false),
					className: "h-10 rounded-lg border px-4 text-sm font-semibold",
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy,
					onClick: () => void toggleSystem(),
					className: "h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50",
					children: busy ? "Updating…" : active ? "Confirm shutdown" : "Restore platform"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: yardAction !== null,
				onOpenChange: (open) => {
					if (!open && !updatingYards) setYardAction(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: yardAction?.active ? "Restore selected car yards?" : "Shut down selected car yards?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: yardAction?.active ? "Restoring enables staff access and public vehicle listings again, subject to the subscription being active." : "Shutting down blocks yard staff access and removes its vehicles from the public marketplace. Existing staff accounts and records are retained." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: updatingYards,
					onClick: () => setYardAction(null),
					className: "h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: updatingYards || !yardAction,
					onClick: () => void applyYardAvailability(),
					className: `h-10 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50 ${yardAction?.active ? "bg-primary" : "bg-red-700"}`,
					children: updatingYards ? "Updating…" : yardAction?.active ? "Restore yards" : "Confirm shutdown"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: yardToDelete !== null,
				onOpenChange: (open) => {
					if (!open && !deletingYard) setYardToDelete(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Delete this car yard permanently?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					"This permanently deletes ",
					yardToDelete?.name,
					", including its vehicles, staff, sales, and subscription records. This cannot be undone. Immutable audit logs are retained."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: deletingYard,
					onClick: () => setYardToDelete(null),
					className: "h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: deletingYard || !yardToDelete,
					onClick: () => void permanentlyDeleteYard(),
					className: "h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50",
					children: deletingYard ? "Deleting…" : "Permanently delete yard"
				})] })] })
			})
		] })
	});
}
//#endregion
export { DeveloperAdmin as component };
