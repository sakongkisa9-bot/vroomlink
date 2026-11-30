import { o as __toESM } from "../_runtime.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string } from "../_libs/zod.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { _ as ArrowLeft, d as Copy, i as Search, s as MessageCircle } from "../_libs/lucide-react.mjs";
import { P as resolveAuthenticatedPortalAccess, a as DialogContent, c as DialogHeader, et as useServerFn, i as Dialog, l as DialogTitle, o as DialogDescription, u as authClient } from "./railway-admin.functions-Cb2NK8Ts.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as SiteHeader, r as formatKsh } from "./format-DTlaecQJ.mjs";
import { o as submitCustomerDepositProof, t as createBookingDeposit } from "./catalog.functions-CqStkhkf.mjs";
import { t as StatusBadge } from "./StatusBadge-C6UL4Yw3.mjs";
import { t as YardQrCodeButton } from "./YardQrCodeButton-BKIuXomK.mjs";
import { t as Route } from "./y._slug.index-RWmDjDGU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/y._slug.index-DWMgyv4J.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function portalRole(role) {
	return {
		OWNER: "owner",
		YARD_MANAGER: "manager",
		SALESPERSON: "sales",
		BROKER: "broker"
	}[role];
}
function portalRoleLabel(role) {
	return {
		OWNER: "Owner",
		YARD_MANAGER: "Manager",
		SALESPERSON: "Salesperson",
		BROKER: "Broker"
	}[role];
}
function PublicYardShowroom() {
	const { slug } = Route.useParams();
	const { yard, vehicles } = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const { data: session } = authClient.useSession();
	const resolveAccess = useServerFn(resolveAuthenticatedPortalAccess);
	const [staffContext, setStaffContext] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!session) {
			setStaffContext(null);
			return;
		}
		resolveAccess().then((access) => {
			const linkedYard = access.yards.find((item) => item.slug === slug);
			const staffYard = linkedYard ?? access.yards[0];
			setStaffContext(staffYard || access.isDeveloper ? {
				role: staffYard?.role,
				canReturnToDashboard: Boolean(linkedYard)
			} : null);
		}).catch((error) => {
			console.error("Could not resolve showroom portal access", error);
			toast.error(error instanceof Error ? error.message : "Could not check your showroom access.");
			setStaffContext(null);
		});
	}, [
		resolveAccess,
		session,
		slug
	]);
	const setSearch = (patch) => {
		navigate({
			search: (current) => ({
				...current,
				...patch
			}),
			replace: true
		});
	};
	const makes = (0, import_react.useMemo)(() => ["All", ...Array.from(new Set(vehicles.map((vehicle) => vehicle.make))).sort()], [vehicles]);
	const results = (0, import_react.useMemo)(() => {
		const query = search.q?.trim().toLowerCase();
		return vehicles.filter((vehicle) => {
			if (query) {
				if (!`${vehicle.year} ${vehicle.make} ${vehicle.model}`.toLowerCase().includes(query)) return false;
			}
			if (search.make && search.make !== "All" && vehicle.make !== search.make) return false;
			if (search.min !== void 0 && vehicle.price_ksh < search.min) return false;
			if (search.max !== void 0 && vehicle.price_ksh > search.max) return false;
			if (search.loc === "yard" && !vehicle.is_available) return false;
			if (search.loc === "transit" && vehicle.is_available) return false;
			return true;
		});
	}, [search, vehicles]);
	if (!yard) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#091113] text-slate-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, { preferredYardSlug: slug }),
			staffContext?.role && staffContext.canReturnToDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-teal-300/10 bg-[#10201d] px-4 py-2 text-center text-xs text-teal-100",
				children: [
					"Viewing Public Showroom as ",
					portalRoleLabel(staffContext.role),
					" ·",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/y/$slug/$role",
						params: {
							slug,
							role: portalRole(staffContext.role)
						},
						className: "font-semibold text-teal-300 underline underline-offset-2",
						children: "← Return to Dashboard"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-white/10 bg-[#091113]/95",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [yard.logo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: yard.logo_url,
							alt: "",
							className: "h-12 w-12 rounded-full border border-teal-300/30 object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-12 w-12 items-center justify-center rounded-full border border-teal-300/30 bg-teal-300/10 text-lg font-bold text-teal-200",
							children: yard.name.slice(0, 1).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.18em] text-teal-300",
								children: "Public Showroom"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-1 font-display text-2xl font-bold text-white sm:text-3xl",
								children: yard.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-slate-400",
								children: yard.location
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardQrCodeButton, {
						yardName: yard.name,
						slug
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-7xl px-5 py-8 sm:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "border-y border-white/10 py-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 md:grid-cols-[1fr_auto]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "relative block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: search.q ?? "",
										onChange: (event) => setSearch({ q: event.target.value || void 0 }),
										placeholder: "Search make, model, or year",
										className: "h-11 w-full border border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-400"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: search.min ?? "",
										onChange: (event) => setSearch({ min: event.target.value ? Number(event.target.value) : void 0 }),
										placeholder: "Min KSh",
										className: "h-11 w-28 border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: search.max ?? "",
										onChange: (event) => setSearch({ max: event.target.value ? Number(event.target.value) : void 0 }),
										placeholder: "Max KSh",
										className: "h-11 w-28 border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4 flex gap-2 overflow-x-auto pb-1",
								children: makes.map((make) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSearch({ make: make === "All" ? void 0 : make }),
									className: `shrink-0 px-3 py-2 text-sm font-semibold ${search.make === make || !search.make && make === "All" ? "bg-teal-300 text-[#092d32]" : "border border-white/10 text-slate-300 hover:border-teal-300/50"}`,
									children: make
								}, make))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex gap-2",
								children: [
									void 0,
									"yard",
									"transit"
								].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSearch({ loc: value }),
									className: `px-3 py-2 text-xs font-bold ${search.loc === value ? "bg-white text-[#091113]" : "border border-white/10 text-slate-400"}`,
									children: value === "yard" ? "In Yard Now" : value === "transit" ? "In Transit / Pre-Order" : "All Vehicles"
								}, value ?? "all"))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex items-baseline justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-bold",
							children: "Available vehicles"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-400",
							children: [results.length, " matches"]
						})]
					}),
					results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 border border-dashed border-white/10 py-16 text-center text-slate-400",
						children: "No vehicles match these filters."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3",
						children: results.map((vehicle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSelected(vehicle),
							className: "group overflow-hidden text-left border border-teal-300/10 bg-[#10201d] shadow-[0_18px_50px_rgba(0,0,0,0.22)] transition hover:-translate-y-1 hover:border-teal-300/35 hover:shadow-[0_18px_50px_rgba(20,184,166,0.12)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-[16/10] overflow-hidden bg-slate-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: vehicle.images[0] || "/cars/prado.jpg",
									alt: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
									className: "h-full w-full object-cover transition duration-500 group-hover:scale-105"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									status: vehicle.status,
									available: vehicle.is_available,
									className: "absolute left-3 top-3"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-lg font-bold",
										children: [
											vehicle.year,
											" ",
											vehicle.make,
											" ",
											vehicle.model
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-slate-400",
										children: [
											vehicle.mileage_km.toLocaleString(),
											" km ·",
											" ",
											vehicle.transmission,
											" · ",
											vehicle.fuel,
											vehicle.color ? ` · ${vehicle.color}` : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 text-xl font-bold text-teal-300",
										children: formatKsh(vehicle.price_ksh)
									})
								]
							})]
						}, vehicle.id))
					})
				]
			}),
			selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowroomVehicleDialog, {
				vehicle: selected,
				yard,
				referral: search.ref,
				onOpenChange: (open) => !open && setSelected(null)
			})
		]
	});
}
function ShowroomVehicleDialog({ vehicle, yard, referral, onOpenChange }) {
	const submitBooking = useServerFn(createBookingDeposit);
	const submitDepositProof = useServerFn(submitCustomerDepositProof);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [submitted, setSubmitted] = (0, import_react.useState)(false);
	const [depositOpen, setDepositOpen] = (0, import_react.useState)(false);
	const [depositBusy, setDepositBusy] = (0, import_react.useState)(false);
	const [depositSubmitted, setDepositSubmitted] = (0, import_react.useState)(false);
	const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
	const whatsapp = `https://wa.me/${vehicle.yard?.whatsapp_phone ?? "254700000000"}?text=${encodeURIComponent(`Hi, I'm interested in the ${title} (${formatKsh(vehicle.price_ksh)}) at ${yard.name}.${referral ? ` Ref: ${referral}` : ""}`)}`;
	async function submit(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setBusy(true);
		try {
			await submitBooking({ data: {
				vehicleId: vehicle.id,
				customerName: String(form.get("name")),
				customerPhone: String(form.get("phone")),
				preferredDate: String(form.get("date") || "") || void 0,
				note: String(form.get("note") || "") || void 0,
				ref: referral && string().uuid().safeParse(referral).success ? referral : void 0
			} });
			setSubmitted(true);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not submit your request.");
		} finally {
			setBusy(false);
		}
	}
	async function submitDeposit(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setDepositBusy(true);
		try {
			await submitDepositProof({ data: {
				vehicleId: vehicle.id,
				customerName: String(form.get("depositName")),
				customerPhone: String(form.get("depositPhone")),
				amountSentKsh: Number(form.get("amountSent")),
				transactionCode: String(form.get("transactionCode")),
				ref: referral && string().uuid().safeParse(referral).success ? referral : void 0
			} });
			setDepositSubmitted(true);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not submit your deposit confirmation.");
		} finally {
			setDepositBusy(false);
		}
	}
	async function copyPaymentValue(value, label) {
		try {
			await navigator.clipboard.writeText(value);
			toast.success(`${label} copied.`);
		} catch (error) {
			console.error(`Could not copy ${label}`, error);
			toast.error("Clipboard access is unavailable in this browser.");
		}
	}
	const paymentMethod = yard.payment_method ?? "paybill";
	const paymentMethodLabel = {
		paybill: "Paybill",
		till: "Buy Goods (Till)",
		pochi: "Pochi la Biashara",
		phone: "Send Money (Phone)"
	}[paymentMethod];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] max-w-4xl overflow-y-auto bg-[#10201d] p-0 text-slate-100 sm:rounded-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
				className: "sr-only",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Vehicle details and viewing request" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-[1.25fr_0.75fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-[16/10] overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: vehicle.images[0] || "/cars/prado.jpg",
							alt: title,
							className: "h-full w-full object-cover"
						})
					}), vehicle.images.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-4 gap-1 p-2",
						children: vehicle.images.map((image) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: image,
							alt: "",
							className: "aspect-[4/3] w-full object-cover"
						}, image))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 sm:p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpenChange(false),
							className: "mb-3 inline-flex items-center gap-1 text-xs text-slate-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-3.5 w-3.5" }), " Back"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							status: vehicle.status,
							available: vehicle.is_available
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 text-2xl font-bold",
							children: title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-2xl font-bold text-teal-300",
							children: formatKsh(vehicle.price_ksh)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-white/10 py-4 text-sm",
							children: [
								["Mileage", `${vehicle.mileage_km.toLocaleString()} km`],
								["Engine", vehicle.engine_cc ? `${vehicle.engine_cc} cc` : "—"],
								["Transmission", vehicle.transmission],
								["Fuel", vehicle.fuel],
								["Color", vehicle.color ?? "—"],
								["Drive", vehicle.drive ?? "—"]
							].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-xs text-slate-500",
								children: label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 font-semibold",
								children: value
							})] }, label))
						}),
						submitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 border border-teal-300/20 bg-teal-300/10 p-4 text-sm text-teal-100",
							children: "Your viewing request was submitted. The yard will contact you shortly."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submit,
							className: "mt-5 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "name",
									required: true,
									minLength: 2,
									placeholder: "Client name",
									className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "phone",
									required: true,
									placeholder: "Phone number",
									className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "date",
									type: "date",
									className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									name: "note",
									maxLength: 500,
									placeholder: "Preferred date or note",
									className: "min-h-20 w-full border border-white/10 bg-white/[0.05] px-3 py-2 text-sm outline-none"
								}),
								yard.deposit_enabled && vehicle.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: whatsapp,
										target: "_blank",
										rel: "noreferrer",
										className: "flex h-11 items-center justify-center gap-2 bg-[#25D366] px-2 text-center text-sm font-bold text-[#092d32]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4 shrink-0" }), " Chat on WhatsApp"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setDepositSubmitted(false);
											setDepositOpen(true);
										},
										className: "h-11 bg-teal-300 px-2 text-sm font-bold text-[#092d32] hover:bg-teal-200",
										children: "Reserve / Pay Deposit"
									})]
								}),
								!(yard.deposit_enabled && vehicle.is_available) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: whatsapp,
									target: "_blank",
									rel: "noreferrer",
									className: "flex h-11 items-center justify-center gap-2 bg-[#25D366] font-bold text-[#092d32]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), " Chat on WhatsApp"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: busy,
									className: "h-11 w-full border border-teal-300/40 font-bold text-teal-200 disabled:opacity-50",
									children: busy ? "Submitting…" : "Book Viewing / Request Callback"
								})
							]
						})
					]
				})]
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: depositOpen,
		onOpenChange: setDepositOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] max-w-lg overflow-y-auto bg-[#10201d] text-slate-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Reserve ", title] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
				className: "text-slate-400",
				children: [
					"Send your deposit directly to ",
					yard.name,
					" using the M-Pesa details below."
				]
			})] }), depositSubmitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border border-teal-300/20 bg-teal-300/10 p-4 text-sm text-teal-100",
				children: "Your deposit confirmation is pending verification by the yard manager. The vehicle will be marked Reserved after they verify the payment."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3 border border-white/10 bg-white/[0.03] p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: paymentMethodLabel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-slate-400",
							children: [
								"Deposit amount:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: yard.deposit_amount_kes ? formatKsh(yard.deposit_amount_kes) : "Confirm with the yard"
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-400",
								children: paymentMethod === "paybill" ? "Paybill number" : paymentMethod === "till" ? "Till number" : paymentMethod === "pochi" ? "Pochi number" : "Phone number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2 font-semibold",
								children: [yard.payment_number, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void copyPaymentValue(yard.payment_number ?? "", "Number"),
									"aria-label": "Copy M-Pesa number",
									className: "rounded border border-white/15 p-2 hover:bg-white/10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
								})]
							})]
						}),
						paymentMethod === "paybill" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-400",
								children: "Account number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2 font-semibold",
								children: [yard.payment_account, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void copyPaymentValue(yard.payment_account ?? "", "Account number"),
									"aria-label": "Copy Paybill account number",
									className: "rounded border border-white/15 p-2 hover:bg-white/10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "border-t border-white/10 pt-3 text-sm text-amber-200",
							children: [
								"Before sending, verify the registered M-Pesa name is",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: yard.payment_account_name }),
								". Do not pay if the name does not match."
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void submitDeposit(event),
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Submit M-Pesa Deposit Confirmation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "depositName",
							required: true,
							minLength: 2,
							maxLength: 100,
							placeholder: "Client name",
							className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "depositPhone",
							required: true,
							type: "tel",
							placeholder: "Client phone (e.g. 0712345678)",
							className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "amountSent",
							required: true,
							type: "number",
							min: "1",
							step: "1",
							defaultValue: yard.deposit_amount_kes ?? "",
							placeholder: "Amount sent (KSh)",
							className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "transactionCode",
							required: true,
							minLength: 6,
							maxLength: 16,
							autoCapitalize: "characters",
							placeholder: "M-Pesa transaction code",
							className: "h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm uppercase outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2 text-xs text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								required: true,
								className: "mt-0.5"
							}), "I verified the registered recipient name before sending."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: depositBusy,
							className: "h-11 w-full bg-teal-300 font-bold text-[#092d32] disabled:opacity-50",
							children: depositBusy ? "Submitting…" : "Submit deposit confirmation"
						})
					]
				})]
			})]
		})
	})] });
}
//#endregion
export { PublicYardShowroom as component };
