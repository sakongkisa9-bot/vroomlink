import { o as __toESM } from "../_runtime.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string } from "../_libs/zod.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { c as MessageCircle, h as ChevronLeft, m as ChevronRight, r as ShieldCheck } from "../_libs/lucide-react.mjs";
import { a as DialogContent, c as DialogHeader, i as Dialog, it as useServerFn, l as DialogTitle, o as DialogDescription } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as formatKsh, i as formatKenyaWhatsAppNumber, n as SiteHeader } from "./format-CZHx-9Vt.mjs";
import { t as createBookingDeposit } from "./catalog.functions-LeDGQh_K.mjs";
import { t as Button } from "./button-iKQ2kFtr.mjs";
import { n as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as vehicleQuery, t as Route } from "./cars._id-1tJpiRZm.mjs";
import { t as StatusBadge } from "./StatusBadge-qyaCqCc_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cars._id-DBwpl7Sf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CarDetails() {
	const { id } = Route.useParams();
	const { ref, yard } = Route.useSearch();
	const { data: v } = useSuspenseQuery(vehicleQuery(id, yard));
	const [idx, setIdx] = (0, import_react.useState)(0);
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!v) return null;
	const imgs = v.images.length ? v.images : ["/cars/prado.jpg"];
	const title = `${v.year} ${v.make} ${v.model}`;
	const waText = encodeURIComponent(`Hi, I'm interested in the ${title} (${formatKsh(v.price_ksh)}) on VroomLink.${ref ? ` Ref: ${ref}` : ""}`);
	const waPhone = formatKenyaWhatsAppNumber(v.yard?.whatsapp_phone);
	const canAcceptDeposit = Boolean(v.yard?.deposit_enabled && v.yard.payment_number?.trim());
	const specs = [
		["Year", String(v.year)],
		["Mileage", `${v.mileage_km.toLocaleString()} km`],
		["Engine", v.engine_cc ? `${v.engine_cc.toLocaleString()} cc` : "—"],
		["Transmission", v.transmission],
		["Fuel", v.fuel],
		["Drive", v.drive ?? "—"],
		["Body", v.body_type ?? "—"],
		["Colour", v.color ?? "—"],
		["Status", v.status],
		["ETA", v.eta_date ? new Date(v.eta_date).toLocaleDateString("en-KE", { dateStyle: "medium" }) : "Available now"]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl px-4 py-6",
				children: [v.yard?.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/y/$slug",
					params: { slug: v.yard.slug },
					search: ref ? { ref } : {},
					className: "mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }),
						" ",
						v.yard.name,
						" marketplace"
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), " Choose a car yard"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-8 lg:grid-cols-[1.4fr_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: imgs[idx],
								alt: title,
								width: 1280,
								height: 832,
								className: "h-full w-full object-cover"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								status: v.status,
								available: v.is_available,
								className: "absolute left-4 top-4"
							}),
							imgs.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								"aria-label": "Previous photo",
								onClick: () => setIdx((idx - 1 + imgs.length) % imgs.length),
								className: "absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-card/90 p-2 shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								"aria-label": "Next photo",
								onClick: () => setIdx((idx + 1) % imgs.length),
								className: "absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-card/90 p-2 shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5" })
							})] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex gap-3",
						children: imgs.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setIdx(i),
							className: `h-16 w-24 overflow-hidden rounded-lg border-2 ${i === idx ? "border-primary" : "border-transparent opacity-70"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src,
								alt: "",
								loading: "lazy",
								className: "h-full w-full object-cover"
							})
						}, i))
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-3xl font-bold",
									children: title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: [
										v.yard?.name,
										" · ",
										v.yard?.location
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-3xl font-bold text-primary",
									children: formatKsh(v.price_ksh)
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [waPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `https://wa.me/${waPhone}?text=${waText}`,
									target: "_blank",
									rel: "noreferrer",
									className: "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp font-semibold text-whatsapp-foreground transition hover:opacity-90",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-5 w-5" }), " WhatsApp Agent"]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: true,
									title: "WhatsApp number not configured yet",
									className: "inline-flex h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-whatsapp font-semibold text-whatsapp-foreground opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-5 w-5" }), " WhatsApp Agent"]
								}), canAcceptDeposit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "lg",
									className: "h-12 rounded-xl font-semibold",
									onClick: () => setOpen(true),
									children: "Pay Booking Deposit"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "flex items-center text-xs text-muted-foreground",
									children: "Direct M-Pesa deposit details have not been configured by this yard yet. Please tap “Chat on WhatsApp” to arrange a reservation with the team."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-2 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
									" Booking deposit of",
									" ",
									formatKsh(v.booking_deposit_ksh),
									" reserves this car."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-hidden rounded-2xl border bg-card",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
									className: "w-full text-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: specs.map(([k, val]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b last:border-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "w-1/3 bg-muted/50 px-4 py-2.5 text-left font-medium text-muted-foreground",
											children: k
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2.5 font-medium",
											children: val
										})]
									}, k)) })
								})
							}),
							v.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed text-muted-foreground",
								children: v.description
							}),
							v.video_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: v.video_url,
								target: "_blank",
								rel: "noreferrer",
								className: "inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold text-primary hover:bg-muted",
								children: "Watch vehicle video"
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepositDialog, {
				open,
				onOpenChange: setOpen,
				vehicleId: v.id,
				amount: v.booking_deposit_ksh,
				title,
				referral: ref
			})
		]
	});
}
function DepositDialog({ open, onOpenChange, vehicleId, amount, title, referral }) {
	const pay = useServerFn(createBookingDeposit);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(null);
	async function submit(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		setBusy(true);
		try {
			const ref = referral && string().uuid().safeParse(referral).success ? referral : void 0;
			const res = await pay({ data: {
				vehicleId,
				customerName: String(fd.get("name")),
				customerPhone: String(fd.get("phone")),
				ref
			} });
			setDone(res.reference);
		} catch (err) {
			toast.error(err instanceof Error && err.message.includes("phone") ? "Enter a valid Kenyan phone number" : "Payment could not be completed");
		} finally {
			setBusy(false);
		}
	}
	const field = "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => {
			onOpenChange(o);
			if (!o) setDone(null);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: done ? "Deposit received" : "Pay booking deposit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: done ? `Reference ${done}. The yard will call you shortly about the ${title}.` : `${formatKsh(amount)} via M-Pesa (test mode, no money is charged).` })] }), !done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "name",
					required: true,
					minLength: 2,
					placeholder: "Full name",
					className: field
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "phone",
					required: true,
					placeholder: "M-Pesa phone e.g. 0712345678",
					className: field
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: busy,
					className: "h-11 w-full",
					children: busy ? "Processing…" : `Pay ${formatKsh(amount)}`
				})
			]
		})] })
	});
}
//#endregion
export { CarDetails as component };
