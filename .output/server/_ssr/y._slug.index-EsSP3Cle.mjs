import { o as __toESM } from "../_runtime.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string } from "../_libs/zod.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { c as MessageCircle, d as ExternalLink, h as ChevronLeft, i as Search, l as Maximize2, m as ChevronRight, p as Copy, s as Play, t as X, y as ArrowLeft } from "../_libs/lucide-react.mjs";
import { P as resolveAuthenticatedPortalAccess, a as DialogContent, c as DialogHeader, i as Dialog, l as DialogTitle, o as DialogDescription, rt as useServerFn, u as authClient } from "./railway-admin.functions-C2cXO6lS.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as formatKsh, n as SiteHeader, r as formatKenyaWhatsAppNumber } from "./format-BXyK1aBp.mjs";
import { c as submitCustomerDepositProof, n as getPublicBrokerPhone, o as recordPublicBrokerReferralActivity, t as createBookingDeposit } from "./catalog.functions-Ciz_QOk0.mjs";
import { t as StatusBadge } from "./StatusBadge-DGVks08k.mjs";
import { t as YardQrCodeButton } from "./YardQrCodeButton-MEYBgK4Q.mjs";
import { t as Route } from "./y._slug.index-B0URfgTi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/y._slug.index-EsSP3Cle.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function VehiclePhotoGallery({ images, title }) {
	const photos = images.length > 0 ? images : ["/cars/prado.jpg"];
	const [activeIndex, setActiveIndex] = (0, import_react.useState)(0);
	const [zoomed, setZoomed] = (0, import_react.useState)(false);
	const [touchStartX, setTouchStartX] = (0, import_react.useState)(null);
	function showPrevious() {
		setActiveIndex((index) => (index - 1 + photos.length) % photos.length);
	}
	function showNext() {
		setActiveIndex((index) => (index + 1) % photos.length);
	}
	function handleTouchEnd(event) {
		if (touchStartX === null) return;
		const delta = event.changedTouches[0].clientX - touchStartX;
		if (Math.abs(delta) > 40) if (delta < 0) showNext();
		else showPrevious();
		setTouchStartX(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-black",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "group relative aspect-[16/10] overflow-hidden",
			onTouchStart: (event) => setTouchStartX(event.touches[0]?.clientX ?? null),
			onTouchEnd: handleTouchEnd,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setZoomed(true),
					"aria-label": "View photo full screen",
					className: "block h-full w-full cursor-zoom-in",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: photos[activeIndex],
						alt: `${title} photo ${activeIndex + 1}`,
						className: "h-full w-full object-contain"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					"aria-live": "polite",
					className: "absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white",
					children: [
						activeIndex + 1,
						" / ",
						photos.length
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setZoomed(true),
					"aria-label": "Open full-screen photo",
					className: "absolute bottom-3 right-3 rounded-full bg-black/70 p-2 text-white opacity-100 transition hover:bg-black sm:opacity-0 sm:group-hover:opacity-100",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "h-4 w-4" })
				}),
				photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: showPrevious,
					"aria-label": "Previous photo",
					className: "absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white transition hover:bg-black",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: showNext,
					"aria-label": "Next photo",
					className: "absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white transition hover:bg-black",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5" })
				})] })
			]
		}), photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-label": "Vehicle photos",
			className: "flex snap-x gap-2 overflow-x-auto p-2",
			children: photos.map((photo, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setActiveIndex(index),
				"aria-label": `Show photo ${index + 1}`,
				"aria-pressed": index === activeIndex,
				className: `w-20 shrink-0 snap-start overflow-hidden rounded border-2 ${index === activeIndex ? "border-teal-300" : "border-transparent opacity-70 hover:opacity-100"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: photo,
					alt: "",
					className: "aspect-[4/3] w-full object-cover"
				})
			}, `${photo}-${index}`))
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: zoomed,
		onOpenChange: setZoomed,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[95vh] max-w-6xl border-white/10 bg-black p-2 text-white sm:rounded-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
				className: "sr-only",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
					title,
					" photo ",
					activeIndex + 1
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Full-screen vehicle photo. Use the arrows to view other photos." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex min-h-64 items-center justify-center",
				onTouchStart: (event) => setTouchStartX(event.touches[0]?.clientX ?? null),
				onTouchEnd: handleTouchEnd,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: photos[activeIndex],
						alt: `${title} photo ${activeIndex + 1}`,
						className: "max-h-[85vh] w-full object-contain"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold",
						children: [
							activeIndex + 1,
							" / ",
							photos.length
						]
					}),
					photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: showPrevious,
						"aria-label": "Previous photo",
						className: "absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 hover:bg-black",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-6 w-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: showNext,
						"aria-label": "Next photo",
						className: "absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 hover:bg-black",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-6 w-6" })
					})] })
				]
			})]
		})
	})] });
}
function videoEmbedUrl(videoUrl) {
	try {
		const url = new URL(videoUrl);
		const host = url.hostname.toLowerCase().replace(/^www\./, "");
		if (host === "youtube.com" || host === "m.youtube.com") {
			const videoId = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1];
			return videoId && /^[\w-]{11}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
		}
		if (host === "youtu.be") {
			const videoId = url.pathname.slice(1).split("/")[0];
			return videoId && /^[\w-]{11}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
		}
		if (host === "drive.google.com") {
			const fileId = url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1];
			return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : null;
		}
		if (host === "instagram.com") {
			const postId = url.pathname.match(/^\/(?:p|reel|reels|tv)\/([\w-]+)/)?.[1];
			return postId ? `https://www.instagram.com/p/${postId}/embed` : null;
		}
		if (host === "tiktok.com") {
			const videoId = url.pathname.match(/\/video\/(\d+)/)?.[1];
			return videoId ? `https://www.tiktok.com/player/v1/${videoId}` : null;
		}
		return null;
	} catch {
		return null;
	}
}
function VehicleWalkaroundVideo({ videoUrl }) {
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const embedUrl = videoEmbedUrl(videoUrl);
	if (!embedUrl) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href: videoUrl,
		target: "_blank",
		rel: "noreferrer",
		className: "inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-bold text-[#092d32] transition hover:bg-teal-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-4 w-4" }),
			"Watch Walkaround Video",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-5",
		children: playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "overflow-hidden rounded-lg border border-white/10 bg-black",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold",
					children: "Walkaround video"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPlaying(false),
					"aria-label": "Close walkaround video",
					className: "rounded p-1 text-slate-300 hover:bg-white/10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				src: embedUrl,
				title: "Vehicle walkaround video",
				allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
				allowFullScreen: true,
				loading: "lazy",
				className: "aspect-video w-full"
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setPlaying(true),
			className: "inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-bold text-[#092d32] transition hover:bg-teal-200",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-4 w-4" }), "Watch Walkaround Video"]
		})
	});
}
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
	const loadBrokerPhone = useServerFn(getPublicBrokerPhone);
	const recordReferralActivity = useServerFn(recordPublicBrokerReferralActivity);
	const [staffContext, setStaffContext] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [persistedReferral, setPersistedReferral] = (0, import_react.useState)();
	const [brokerPhone, setBrokerPhone] = (0, import_react.useState)(null);
	const [brokerPhoneLoading, setBrokerPhoneLoading] = (0, import_react.useState)(false);
	const referral = search.ref ?? persistedReferral;
	(0, import_react.useEffect)(() => {
		const referralKey = `vroomlink:referral:${slug}`;
		const savedReferral = window.sessionStorage.getItem(referralKey);
		const nextReferral = search.ref || savedReferral || void 0;
		if (search.ref) window.sessionStorage.setItem(referralKey, search.ref);
		setPersistedReferral(nextReferral);
	}, [search.ref, slug]);
	(0, import_react.useEffect)(() => {
		if (!referral || !string().uuid().safeParse(referral).success) {
			setBrokerPhone(null);
			setBrokerPhoneLoading(false);
			return;
		}
		setBrokerPhone(null);
		setBrokerPhoneLoading(true);
		let active = true;
		loadBrokerPhone({ data: {
			yardSlug: slug,
			brokerId: referral
		} }).then((phone) => {
			if (active) setBrokerPhone(phone);
		}).catch((error) => {
			console.error("Could not load broker WhatsApp contact", error);
			toast.error("Could not load the broker's WhatsApp contact.");
		}).finally(() => {
			if (active) setBrokerPhoneLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		loadBrokerPhone,
		referral,
		slug
	]);
	(0, import_react.useEffect)(() => {
		if (!referral || !string().uuid().safeParse(referral).success) return;
		const visitKey = `vroomlink:referral-visit:${slug}:${referral}`;
		if (window.sessionStorage.getItem(visitKey)) return;
		window.sessionStorage.setItem(visitKey, "1");
		recordReferralActivity({ data: {
			yardSlug: slug,
			brokerId: referral,
			activityType: "visit"
		} }).catch((error) => {
			console.error("Could not record broker referral visit", error);
			toast.error("Could not record this broker referral visit.");
		});
	}, [
		recordReferralActivity,
		referral,
		slug
	]);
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
		className: "white-label-theme min-h-screen bg-[#091113] text-slate-100",
		style: { "--brand-primary": yard.brand_color ?? "#14b8a6" },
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
				referral,
				brokerPhone,
				brokerPhoneLoading,
				onOpenChange: (open) => !open && setSelected(null)
			})
		]
	});
}
function ShowroomVehicleDialog({ vehicle, yard, referral, brokerPhone, brokerPhoneLoading, onOpenChange }) {
	const submitBooking = useServerFn(createBookingDeposit);
	const submitDepositProof = useServerFn(submitCustomerDepositProof);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [submitted, setSubmitted] = (0, import_react.useState)(false);
	const [depositOpen, setDepositOpen] = (0, import_react.useState)(false);
	const [depositBusy, setDepositBusy] = (0, import_react.useState)(false);
	const [depositSubmitted, setDepositSubmitted] = (0, import_react.useState)(false);
	const recordReferralActivity = useServerFn(recordPublicBrokerReferralActivity);
	const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
	const whatsappNumber = formatKenyaWhatsAppNumber(brokerPhone) ?? formatKenyaWhatsAppNumber(yard.whatsapp_phone);
	const whatsapp = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi, I'm interested in the ${title} (${formatKsh(vehicle.price_ksh)}) at ${yard.name}.${referral ? ` Ref: ${referral}` : ""}`)}` : null;
	const canAcceptDeposit = Boolean(yard.deposit_enabled) && Boolean(yard.payment_number?.trim());
	async function chatOnWhatsApp() {
		if (!whatsapp) return;
		const chatWindow = window.open("about:blank", "_blank");
		if (!chatWindow) {
			toast.error("Allow pop-ups to open WhatsApp.");
			return;
		}
		chatWindow.opener = null;
		if (referral && string().uuid().safeParse(referral).success) try {
			await recordReferralActivity({ data: {
				yardSlug: yard.slug,
				brokerId: referral,
				vehicleId: vehicle.id,
				activityType: "whatsapp"
			} });
		} catch (error) {
			console.error("Could not record broker WhatsApp referral", error);
			toast.error("Could not record this broker referral activity.");
		}
		chatWindow.location.href = whatsapp;
	}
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
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VehiclePhotoGallery, {
					images: vehicle.images,
					title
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
						vehicle.video_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VehicleWalkaroundVideo, { videoUrl: vehicle.video_url }),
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
								canAcceptDeposit && vehicle.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void chatOnWhatsApp(),
										disabled: !whatsapp || brokerPhoneLoading,
										title: brokerPhoneLoading ? "Loading broker WhatsApp number…" : whatsapp ? void 0 : "WhatsApp number not configured yet",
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
								!(canAcceptDeposit && vehicle.is_available) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void chatOnWhatsApp(),
									disabled: !whatsapp || brokerPhoneLoading,
									title: brokerPhoneLoading ? "Loading broker WhatsApp number…" : whatsapp ? void 0 : "WhatsApp number not configured yet",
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
