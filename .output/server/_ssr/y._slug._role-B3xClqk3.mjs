import { o as __toESM } from "../_runtime.mjs";
import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as _enum } from "../_libs/zod.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { f as Download, u as Eye } from "../_libs/lucide-react.mjs";
import { C as getBrokerDashboard, F as resolveYardPortalAccess, P as resolveAuthenticatedPortalAccess, W as submitBrokerLead, a as DialogContent, c as DialogHeader, i as Dialog, it as useServerFn, l as DialogTitle, o as DialogDescription } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as formatKsh, n as SiteHeader } from "./format-CZHx-9Vt.mjs";
import { n as PortalShell, t as MetricCard } from "./PortalShell-p-NxmVOT.mjs";
import { d as YardMaintenanceScreen, n as BROKER_LEAD_STATUS_LABEL, u as SubscriptionExpiredScreen } from "./deals-vwFmhrBV.mjs";
import { n as buildWhatsAppPitch, t as buildReferralUrl } from "./broker-share-DmTglHL3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/y._slug._role-B3xClqk3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter$1 = () => import("./broker-BZHMBl6p.mjs");
var Route$1 = createFileRoute("/broker")({
	head: () => ({ meta: [{ title: "Broker Dashboard | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
function BrokerDashboard({ initialYardId }) {
	const loadDashboard = useServerFn(getBrokerDashboard);
	const loadPortalAccess = useServerFn(resolveAuthenticatedPortalAccess);
	const saveLead = useServerFn(submitBrokerLead);
	const [dashboard, setDashboard] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [lockedYardName, setLockedYardName] = (0, import_react.useState)(null);
	const [lockedYardSlug, setLockedYardSlug] = (0, import_react.useState)(null);
	const [lockedSubscriptionStatus, setLockedSubscriptionStatus] = (0, import_react.useState)(null);
	const [lockedShutdownReason, setLockedShutdownReason] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [selectedCarId, setSelectedCarId] = (0, import_react.useState)("");
	const [selectedYardId, setSelectedYardId] = (0, import_react.useState)(initialYardId ?? "");
	const [inventorySearch, setInventorySearch] = (0, import_react.useState)("");
	const [availabilityFilter, setAvailabilityFilter] = (0, import_react.useState)("available");
	const [makeFilter, setMakeFilter] = (0, import_react.useState)("All Makes");
	const [dismissedAlert, setDismissedAlert] = (0, import_react.useState)(false);
	const leadStatusesRef = (0, import_react.useRef)({});
	const autoLoadedYardId = (0, import_react.useRef)(null);
	const referralActivityRef = (0, import_react.useRef)(null);
	const [photosVehicle, setPhotosVehicle] = (0, import_react.useState)(null);
	const refreshDashboard = (0, import_react.useCallback)(async (showToast = true) => {
		setLoading(true);
		try {
			const access = await loadPortalAccess();
			const yardId = initialYardId || selectedYardId;
			const lockedYard = access.yards.find((yard) => yard.role === "BROKER" && yard.subscriptionLocked && (!yardId || yard.dealerId === yardId));
			if (lockedYard) {
				setLockedYardName(lockedYard.yardName);
				setLockedYardSlug(lockedYard.slug);
				setLockedSubscriptionStatus(lockedYard.subscriptionStatus);
				setLockedShutdownReason(lockedYard.shutdownReason);
				setDashboard(null);
				return;
			}
			setLockedYardName(null);
			setLockedYardSlug(null);
			setLockedSubscriptionStatus(null);
			setLockedShutdownReason(null);
			const result = await loadDashboard({ data: { yardId: initialYardId || selectedYardId || void 0 } });
			setSelectedYardId(result.dealerId);
			setDashboard(result);
			setSelectedCarId((current) => result.cars.some((car) => car.id === current && car.is_available && !car.is_reserved && !car.sold_at) ? current : result.cars.find((car) => car.is_available && !car.is_reserved && !car.sold_at)?.id ?? "");
			if (showToast) toast.success("Live broker records loaded.");
		} catch (error) {
			setDashboard(null);
			setLockedYardName(null);
			setLockedYardSlug(null);
			setLockedSubscriptionStatus(null);
			setLockedShutdownReason(null);
			console.error("Could not load broker dashboard", error);
			toast.error(error instanceof Error ? error.message : "Could not load broker records. Sign in as an active broker.");
		} finally {
			setLoading(false);
		}
	}, [
		initialYardId,
		loadDashboard,
		loadPortalAccess,
		selectedYardId
	]);
	(0, import_react.useEffect)(() => {
		const yardId = initialYardId ?? "";
		if (autoLoadedYardId.current === yardId) return;
		autoLoadedYardId.current = yardId;
		refreshDashboard(false);
	}, [initialYardId, refreshDashboard]);
	async function copyReferralLink(vehicleId) {
		if (!dashboard) return;
		const vehicle = dashboard.cars.find((car) => car.id === vehicleId);
		if (!vehicle) return;
		const url = buildReferralUrl(window.location.origin, { id: vehicle.id }, dashboard.yardSlug, dashboard.brokerWorkerId);
		try {
			await navigator.clipboard.writeText(url);
			toast.success("Referral link copied.");
		} catch (error) {
			console.error("Could not copy broker referral link", error);
			toast.error("Clipboard access is unavailable in this browser.");
		}
	}
	async function copyWhatsAppPitch(vehicleId) {
		if (!dashboard) return;
		const vehicle = dashboard.cars.find((car) => car.id === vehicleId);
		if (!vehicle) return;
		const referralUrl = buildReferralUrl(window.location.origin, { id: vehicle.id }, dashboard.yardSlug, dashboard.brokerWorkerId);
		const pitch = buildWhatsAppPitch({
			id: vehicle.id,
			brand: vehicle.brand,
			model: vehicle.model,
			year: vehicle.year,
			selling_price: vehicle.selling_price,
			mileage_km: vehicle.mileage_km,
			transmission: vehicle.transmission,
			fuel: vehicle.fuel,
			stage_name: vehicle.stage_name,
			is_available: vehicle.is_available,
			eta_date: vehicle.eta_date
		}, dashboard.yardName, referralUrl);
		try {
			await navigator.clipboard.writeText(pitch);
			toast.success("WhatsApp pitch copied.");
		} catch (error) {
			console.error("Could not copy WhatsApp pitch", error);
			toast.error("Clipboard access is unavailable in this browser.");
		}
	}
	async function downloadVehiclePhoto(imageUrl, index) {
		const response = await fetch(imageUrl);
		if (!response.ok) throw new Error("Could not download this vehicle photo.");
		const blob = await response.blob();
		const objectUrl = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = objectUrl;
		link.download = `vehicle-photo-${index + 1}.${blob.type.split("/")[1] || "jpg"}`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1e3);
	}
	async function downloadAllVehiclePhotos(images) {
		try {
			await Promise.all(images.map((image, index) => downloadVehiclePhoto(image, index)));
			toast.success(`${images.length} vehicle photos downloaded.`);
		} catch (error) {
			console.error("Could not download all vehicle photos", error);
			toast.error(error instanceof Error ? error.message : "Could not download photos.");
		}
	}
	(0, import_react.useEffect)(() => {
		if (!dashboard) return;
		const nextStatuses = Object.fromEntries(dashboard.leads.map((lead) => [lead.id, lead.status]));
		for (const lead of dashboard.leads) {
			const previous = leadStatusesRef.current[lead.id];
			if (previous && previous !== lead.status) toast.info(`${lead.customer_name} lead: ${BROKER_LEAD_STATUS_LABEL[lead.status] ?? lead.status}`);
		}
		leadStatusesRef.current = nextStatuses;
	}, [dashboard]);
	(0, import_react.useEffect)(() => {
		if (!dashboard) return;
		const currentIds = new Set(dashboard.referralActivity.map((activity) => activity.id));
		if (referralActivityRef.current?.yardId === dashboard.dealerId) {
			for (const activity of dashboard.referralActivity) if (!referralActivityRef.current.ids.has(activity.id)) toast.info(`New referral ${activity.activity_type} from your link${activity.brand ? `: ${activity.year} ${activity.brand} ${activity.model}` : ""}.`);
		}
		referralActivityRef.current = {
			yardId: dashboard.dealerId,
			ids: currentIds
		};
	}, [dashboard]);
	(0, import_react.useEffect)(() => {
		if (!dashboard) return;
		const interval = window.setInterval(() => {
			if (document.visibilityState === "visible") refreshDashboard(false);
		}, 3e4);
		return () => window.clearInterval(interval);
	}, [dashboard, refreshDashboard]);
	const makes = (0, import_react.useMemo)(() => ["All Makes", ...Array.from(new Set((dashboard?.cars ?? []).map((car) => car.brand))).sort()], [dashboard]);
	const filteredCars = (0, import_react.useMemo)(() => {
		if (!dashboard) return [];
		const query = inventorySearch.trim().toLowerCase();
		return dashboard.cars.filter((vehicle) => {
			const matchesSearch = !query || `${vehicle.year} ${vehicle.brand} ${vehicle.model}`.toLowerCase().includes(query);
			const matchesMake = makeFilter === "All Makes" || vehicle.brand === makeFilter;
			const matchesAvailability = availabilityFilter === "available" ? vehicle.is_available && !vehicle.is_reserved && !vehicle.sold_at : availabilityFilter === "reserved" ? Boolean(vehicle.is_reserved) && !vehicle.sold_at : availabilityFilter === "transit" ? !vehicle.is_available && !vehicle.sold_at : Boolean(vehicle.sold_at);
			return matchesSearch && matchesMake && matchesAvailability;
		});
	}, [
		dashboard,
		inventorySearch,
		makeFilter,
		availabilityFilter
	]);
	const vehicleAlert = (0, import_react.useMemo)(() => {
		if (!dashboard || dismissedAlert) return null;
		const leadCarIds = new Set(dashboard.leads.map((lead) => lead.car_id));
		return dashboard.cars.find((vehicle) => leadCarIds.has(vehicle.id) && (vehicle.is_reserved || Boolean(vehicle.sold_at))) ?? null;
	}, [dashboard, dismissedAlert]);
	async function handleSubmitLead(event) {
		event.preventDefault();
		if (!dashboard || !selectedCarId) {
			toast.error("Select an available broker-enabled vehicle.");
			return;
		}
		const formElement = event.currentTarget;
		const form = new FormData(formElement);
		setSubmitting(true);
		try {
			await saveLead({ data: {
				yardId: selectedYardId || dashboard.dealerId,
				carId: selectedCarId,
				customerName: String(form.get("customerName")),
				customerPhone: String(form.get("customerPhone"))
			} });
			formElement.reset();
			toast.success("Customer lead saved.");
			await refreshDashboard(false);
		} catch (error) {
			console.error("Could not submit broker lead", error);
			toast.error(error instanceof Error ? error.message : "Could not save this customer lead.");
		} finally {
			setSubmitting(false);
		}
	}
	if (lockedYardName) {
		if (lockedSubscriptionStatus === "suspended" && lockedShutdownReason !== "subscription_expired") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardMaintenanceScreen, { yardName: lockedYardName });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscriptionExpiredScreen, {
			owner: false,
			yardName: lockedYardName,
			...lockedYardSlug ? { yardSlug: lockedYardSlug } : {}
		});
	}
	if (!dashboard) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center justify-center px-4 py-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-md text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-primary",
						children: "Broker access"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-3 text-3xl font-bold",
						children: "Broker Workspace"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: loading ? "Loading your assigned workspace…" : "Load your assigned workspace to see inventory, leads, and commissions."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void refreshDashboard(),
						disabled: loading,
						className: "mt-6 h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50",
						children: loading ? "Loading workspace…" : "Load broker workspace"
					})
				]
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PortalShell, {
		yardSlug: dashboard?.yardSlug,
		title: "Broker Workspace",
		description: "Your private yard inventory, customer leads, and completed-sale commissions.",
		children: [
			vehicleAlert && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Heads up:" }),
					" ",
					vehicleAlert.year,
					" ",
					vehicleAlert.brand,
					" ",
					vehicleAlert.model,
					" (which you have an active lead on) was marked",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: vehicleAlert.sold_at ? "Sold" : "Reserved / On Hold" }),
					"."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setDismissedAlert(true),
					className: "shrink-0 rounded px-2 py-1 text-xs font-semibold hover:bg-amber-500/10",
					children: "Dismiss"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex justify-end",
				children: [dashboard.yards.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mr-auto flex items-center gap-2 text-sm font-semibold",
					children: ["Yard", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: selectedYardId,
						onChange: (event) => {
							setSelectedYardId(event.target.value);
							(async () => {
								setLoading(true);
								try {
									const result = await loadDashboard({ data: { yardId: event.target.value } });
									setDashboard(result);
									setSelectedCarId(result.cars.find((car) => car.is_available && !car.is_reserved && !car.sold_at)?.id ?? "");
								} catch (error) {
									toast.error(error instanceof Error ? error.message : "Could not switch yards.");
								} finally {
									setLoading(false);
								}
							})();
						},
						className: "h-10 rounded-lg border bg-card px-3",
						children: dashboard.yards.map((yard) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: yard.id,
							children: yard.name
						}, yard.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void refreshDashboard(),
					disabled: loading,
					className: "h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
					children: loading ? "Refreshing…" : "Refresh workspace"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
						label: "Commissions Earned (KSh)",
						value: formatKsh(Number(dashboard.commissionEarnedKsh)),
						detail: "Recorded only after a dealer completes a vehicle sale"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
						label: "Active Leads",
						value: String(dashboard.activeLeadCount),
						detail: "Your new and contacted customer leads"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
						label: "Referral Activity",
						value: String(dashboard.referralActivityCount),
						detail: "Recent visits and inquiries from your links"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "vroom-card mt-8 p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-semibold",
							children: "Private broker inventory"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Wholesale costs and commission rates are private yard records, not public catalog data."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: inventorySearch,
								onChange: (event) => setInventorySearch(event.target.value),
								placeholder: "Search make, model, or year...",
								className: "h-10 min-w-[220px] flex-1 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: makeFilter,
								onChange: (event) => setMakeFilter(event.target.value),
								className: "h-10 rounded-lg border bg-background px-3 text-sm",
								children: makes.map((make) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: make,
									children: make
								}, make))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								["available", "Available (In Yard)"],
								["reserved", "Reserved / On Hold"],
								["transit", "In Transit / Pre-Order"],
								["sold", "Recently Sold (7 days)"]
							].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setAvailabilityFilter(value),
								className: `rounded-full px-3 py-1.5 text-xs font-semibold ${availabilityFilter === value ? "bg-primary text-primary-foreground" : "border bg-background hover:bg-accent"}`,
								children: label
							}, value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "vroom-table w-full min-w-[720px] text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Vehicle"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Retail listing"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Wholesale cost"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Commission rate"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Photos"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Referral"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y",
								children: [filteredCars.map((vehicle) => {
									const sold = Boolean(vehicle.sold_at);
									const status = sold ? "Sold" : vehicle.is_reserved ? "Reserved" : vehicle.is_available ? "In Yard — Ready" : "Pre-Order / In Transit";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: sold ? "bg-muted/40 text-muted-foreground" : "",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "px-3 py-4 font-medium",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-3",
													children: [vehicle.images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: vehicle.images[0],
														alt: `${vehicle.year} ${vehicle.brand} ${vehicle.model}`,
														className: "h-14 w-20 shrink-0 rounded-md object-cover"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex h-14 w-20 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground",
														children: "No photo"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
														vehicle.year,
														" ",
														vehicle.brand,
														" ",
														vehicle.model
													] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${sold ? "bg-red-500/15 text-red-700 dark:text-red-400" : vehicle.is_reserved ? "bg-amber-500/15 text-amber-700 dark:text-amber-400" : vehicle.is_available ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-sky-500/15 text-sky-700 dark:text-sky-400"}`,
													children: status
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-4",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "tabular-nums",
													children: formatKsh(Number(vehicle.selling_price))
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-4",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "tabular-nums",
													children: formatKsh(Number(vehicle.wholesale_price))
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "px-3 py-4 font-semibold text-primary",
												children: [Number(vehicle.broker_commission_rate_percent), "%"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-4",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: !vehicle.images.length,
													onClick: () => setPhotosVehicle(vehicle),
													className: "inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), "View & Download Photos"]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-4",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-nowrap gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: sold || vehicle.is_reserved,
														onClick: () => void copyReferralLink(vehicle.id),
														className: "whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50",
														children: "Generate Referral Link"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: sold || vehicle.is_reserved,
														onClick: () => void copyWhatsAppPitch(vehicle.id),
														className: "whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold text-primary transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50",
														children: "Copy WhatsApp Pitch"
													})]
												})
											})
										]
									}, vehicle.id);
								}), filteredCars.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "px-3 py-8 text-center text-muted-foreground",
									children: "No active vehicles with broker terms are available in your yard."
								}) })]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 grid gap-6 xl:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void handleSubmitLead(event),
					className: "rounded-2xl border bg-card p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-semibold",
							children: "Submit Customer Lead"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Customer contact details are visible only to you and the yard's manager/owner."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1.5 text-sm font-medium",
									children: ["Customer name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "customerName",
										required: true,
										maxLength: 160,
										className: "h-10 w-full rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1.5 text-sm font-medium",
									children: ["Phone number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "customerPhone",
										required: true,
										maxLength: 24,
										className: "h-10 w-full rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1.5 text-sm font-medium",
									children: ["Vehicle of interest", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										required: true,
										value: selectedCarId,
										onChange: (event) => setSelectedCarId(event.target.value),
										disabled: !dashboard?.cars.length,
										className: "h-10 w-full rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring disabled:opacity-50",
										children: [dashboard?.cars.filter((vehicle) => vehicle.is_available && !vehicle.is_reserved && !vehicle.sold_at).map((vehicle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: vehicle.id,
											children: [
												vehicle.year,
												" ",
												vehicle.brand,
												" ",
												vehicle.model
											]
										}, vehicle.id)), !dashboard?.cars.some((vehicle) => vehicle.is_available && !vehicle.is_reserved && !vehicle.sold_at) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "No available vehicles"
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: submitting || !dashboard?.cars.length,
							className: "mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50",
							children: submitting ? "Saving…" : "Submit customer lead"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border bg-card p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-semibold",
							children: "My Customer Leads & Referral Activity"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-3",
							children: [dashboard?.leads.map((lead) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-xl border p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold",
											children: lead.customer_name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: lead.customer_phone
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary",
											children: BROKER_LEAD_STATUS_LABEL[lead.status] ?? lead.status
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-sm",
										children: [
											lead.year,
											" ",
											lead.brand,
											" ",
											lead.model
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: new Date(lead.created_at).toLocaleString("en-KE")
									})
								]
							}, lead.id)), dashboard?.leads.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-6 text-center text-sm text-muted-foreground",
								children: "You have not submitted any customer leads yet."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 border-t pt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-semibold",
								children: [
									"Referral activity (",
									dashboard?.referralActivityCount ?? 0,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 space-y-2",
								children: [dashboard?.referralActivity.map((activity) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "rounded-lg border bg-background p-3 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-medium",
											children: [activity.activity_type === "visit" ? "Showroom visit" : activity.activity_type === "viewing" ? "Viewing request" : activity.activity_type === "deposit" ? "Deposit confirmation" : "WhatsApp chat", activity.brand ? ` · ${activity.year} ${activity.brand} ${activity.model}` : ""]
										}),
										activity.customer_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-muted-foreground",
											children: [activity.customer_name, activity.customer_phone ? ` · ${activity.customer_phone}` : ""]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-muted-foreground",
											children: new Date(activity.created_at).toLocaleString("en-KE")
										})
									]
								}, activity.id)), dashboard?.referralActivity.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "py-4 text-sm text-muted-foreground",
									children: "No one has used your referral links yet."
								})]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "vroom-card mt-8 p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Completed-sale commissions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Commission amounts are calculated by the database from each recorded final sale price."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "vroom-table w-full min-w-[640px] text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Vehicle"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Final sale"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Rate"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Commission earned"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Completed"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3 font-semibold",
										children: "Status"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y",
								children: [dashboard?.commissions.map((commission) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-3 py-4 font-medium",
										children: [
											commission.year,
											" ",
											commission.brand,
											" ",
											commission.model
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4 tabular-nums",
										children: formatKsh(Number(commission.final_sale_price))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-3 py-4",
										children: [Number(commission.commission_rate_percent), "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4 font-semibold tabular-nums text-primary",
										children: formatKsh(Number(commission.commission_amount))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: new Date(commission.sold_at).toLocaleDateString("en-KE")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: commission.broker_commission_paid_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-flex rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400",
											children: "Paid"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-flex rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400",
											children: "Pending"
										})
									})
								] }, commission.id)), dashboard?.commissions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "px-3 py-6 text-center text-muted-foreground",
									children: "No completed-sale commissions have been recorded."
								}) })]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: photosVehicle !== null,
				onOpenChange: (open) => !open && setPhotosVehicle(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] max-w-3xl overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: photosVehicle ? `${photosVehicle.year} ${photosVehicle.brand} ${photosVehicle.model} photos` : "Vehicle photos" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "View the uploaded photos or download them individually or all at once." })] }), photosVehicle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: photosVehicle.images.map((image, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: image,
								alt: `${photosVehicle.year} ${photosVehicle.brand} ${photosVehicle.model} photo ${index + 1}`,
								className: "aspect-[4/3] w-full rounded-lg bg-muted object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void downloadVehiclePhoto(image, index).catch((error) => {
									console.error("Could not download vehicle photo", error);
									toast.error(error instanceof Error ? error.message : "Could not download photo.");
								}),
								className: "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-accent",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }),
									" Download photo",
									" ",
									index + 1
								]
							})]
						}, `${image}-${index}`))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void downloadAllVehiclePhotos(photosVehicle.images),
						className: "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Download all photos"]
					})] })]
				})
			})
		]
	});
}
var $$splitComponentImporter = () => import("./y._slug._role-s-zDt49V.mjs");
var portalRoles = _enum([
	"owner",
	"manager",
	"sales",
	"broker"
]);
var Route = createFileRoute("/y/$slug/$role")({
	loader: ({ params }) => resolveYardPortalAccess({ data: {
		slug: params.slug,
		role: portalRoles.parse(params.role)
	} }),
	head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.yardName} ${loaderData.role.replaceAll("_", " ")} Portal` : "Yard Portal" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as n, Route$1 as r, BrokerDashboard as t };
