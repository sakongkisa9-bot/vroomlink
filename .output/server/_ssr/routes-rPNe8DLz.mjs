import { o as __toESM } from "../_runtime.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as QrCode, b as ArrowDown, g as Check, n as Truck, r as ShieldCheck, v as ArrowRight } from "../_libs/lucide-react.mjs";
import { G as submitPartnershipRequest, P as resolveAuthenticatedPortalAccess, a as DialogContent, c as DialogHeader, d as changeTemporaryPassword, i as Dialog, it as useServerFn, l as DialogTitle, n as AvatarFallback, o as DialogDescription, q as submitYardRegistration, r as AvatarImage, t as Avatar, u as authClient } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as BillingPlans } from "./BillingPlans-CD9bIEaT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-rPNe8DLz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var roleCards = [
	{
		name: "Yard Owners",
		description: "See capital invested and net profit per unit, with clear staff and broker commission controls.",
		icon: ShieldCheck
	},
	{
		name: "Yard Managers",
		description: "Move imports from Purchased to Ocean, Port, and In Yard; track bays and approve deals.",
		icon: Truck
	},
	{
		name: "Salespeople & Brokers",
		description: "Share live stock with tracked WhatsApp links and follow transparent commission payouts.",
		icon: ArrowRight
	},
	{
		name: "Walk-In & Online Buyers",
		description: "Browse an instant QR-code showroom with the details buyers need and none of the clutter.",
		icon: QrCode
	}
];
function portalRole(role) {
	return {
		OWNER: "owner",
		YARD_MANAGER: "manager",
		SALESPERSON: "sales",
		BROKER: "broker"
	}[role];
}
function portalUrl(yard) {
	return `/y/${encodeURIComponent(yard.slug)}/${portalRole(yard.role)}`;
}
function VroomLinkLanding() {
	const { data: session, isPending: sessionPending } = authClient.useSession();
	const [activeTab, setActiveTab] = (0, import_react.useState)("yard");
	const [signInOpen, setSignInOpen] = (0, import_react.useState)(false);
	const [yardPickerOpen, setYardPickerOpen] = (0, import_react.useState)(false);
	const [availableYards, setAvailableYards] = (0, import_react.useState)([]);
	const [isDeveloper, setIsDeveloper] = (0, import_react.useState)(false);
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [temporaryPassword, setTemporaryPassword] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [authBusy, setAuthBusy] = (0, import_react.useState)(false);
	const [applicationBusy, setApplicationBusy] = (0, import_react.useState)(false);
	const [applicationMessage, setApplicationMessage] = (0, import_react.useState)("");
	const [accountMessage, setAccountMessage] = (0, import_react.useState)("");
	const formEmail = (0, import_react.useRef)(null);
	const applicationForm = (0, import_react.useRef)(null);
	const lastResolvedUser = (0, import_react.useRef)("");
	const submitApplication = useServerFn(submitPartnershipRequest);
	const submitYardApplication = useServerFn(submitYardRegistration);
	const resolveAccess = useServerFn(resolveAuthenticatedPortalAccess);
	const changePassword = useServerFn(changeTemporaryPassword);
	const checkPortalAccess = (0, import_react.useCallback)(async () => {
		if (!session) return;
		setAuthBusy(true);
		try {
			const access = await resolveAccess();
			setAvailableYards(access.yards);
			setIsDeveloper(access.isDeveloper);
			setSignInOpen(false);
			if (access.yards.length > 0 || access.isDeveloper) {
				setApplicationMessage("");
				if (!access.applicationStatus) {
					setAccountMessage("");
					return;
				}
			}
			const pending = access.applicationStatus === "pending";
			setEmail(session.user.email ?? "");
			setApplicationMessage("");
			const statusMessage = pending ? "Your application is under review. We'll reach out on WhatsApp shortly." : access.applicationStatus === "approved" ? "Your application has been approved. Our team will contact you shortly with next steps." : access.applicationStatus === "rejected" ? "Your previous application was not approved. You can contact us to discuss next steps." : "No active yard account found for this email—apply below to register a yard or join as a partner.";
			setAccountMessage(access.applicationResponse ? `${statusMessage}\n\nDeveloper response: ${access.applicationResponse}` : statusMessage);
			if (!pending && access.applicationStatus !== "approved") setActiveTab("yard");
			setSignInOpen(false);
		} catch (error) {
			console.error("Could not resolve portal access", error);
			toast.error(error instanceof Error ? error.message : "Could not check your VroomLink access.");
		} finally {
			setAuthBusy(false);
		}
	}, [resolveAccess, session]);
	(0, import_react.useEffect)(() => {
		if (!session?.user.id) return;
		const savedDraft = sessionStorage.getItem("yard-registration-draft");
		if (!savedDraft) return;
		let draft;
		try {
			draft = JSON.parse(savedDraft);
		} catch (error) {
			console.error("Could not restore the saved yard registration", error);
			sessionStorage.removeItem("yard-registration-draft");
			return;
		}
		if (typeof draft !== "object" || draft === null || Array.isArray(draft)) {
			sessionStorage.removeItem("yard-registration-draft");
			return;
		}
		for (const [name, value] of Object.entries(draft)) {
			if (typeof value !== "string") continue;
			const field = applicationForm.current?.elements.namedItem(name);
			if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) field.value = value;
		}
		sessionStorage.removeItem("yard-registration-draft");
	}, [session?.user.id]);
	(0, import_react.useEffect)(() => {
		const userId = session?.user.id;
		if (!userId || sessionPending) return;
		if (session.user.mustChangePassword) {
			lastResolvedUser.current = userId;
			setSignInOpen(true);
			return;
		}
		if (lastResolvedUser.current === userId) return;
		lastResolvedUser.current = userId;
		checkPortalAccess();
	}, [
		checkPortalAccess,
		session?.user.id,
		session?.user.mustChangePassword,
		sessionPending
	]);
	async function signInWithEmail(event) {
		event.preventDefault();
		setAuthBusy(true);
		try {
			const result = await authClient.signIn.email({
				email,
				password
			});
			if (result.error) throw new Error(result.error.message ?? "Email sign-in failed.");
			setPassword("");
			setSignInOpen(false);
		} catch (error) {
			console.error("Email sign-in failed", error);
			toast.error(error instanceof Error ? error.message : "Email sign-in failed.");
		} finally {
			setAuthBusy(false);
		}
	}
	async function signInWithGoogle() {
		setAuthBusy(true);
		try {
			const result = await authClient.signIn.social({
				provider: "google",
				callbackURL: window.location.origin
			});
			if (result.error) throw new Error(result.error.message ?? "Google sign-in failed.");
		} catch (error) {
			console.error("Google sign-in failed", error);
			toast.error(error instanceof Error ? error.message : "Google sign-in failed.");
			setAuthBusy(false);
		}
	}
	async function signOut() {
		setAuthBusy(true);
		try {
			const { error } = await authClient.signOut();
			if (error) throw new Error(error.message ?? "Sign-out failed.");
			setAvailableYards([]);
			setIsDeveloper(false);
			setAccountMessage("");
			setApplicationMessage("");
			setSignInOpen(false);
			lastResolvedUser.current = "";
			toast.success("Signed out.");
		} catch (error) {
			console.error("Sign-out failed", error);
			toast.error(error instanceof Error ? error.message : "Sign-out failed.");
		} finally {
			setAuthBusy(false);
		}
	}
	function openWorkspace() {
		if (isDeveloper) window.location.assign("/developer");
		else if (availableYards.length === 1) window.location.assign(portalUrl(availableYards[0]));
		else if (availableYards.length > 1) setYardPickerOpen(true);
	}
	async function submitTemporaryPassword(event) {
		event.preventDefault();
		setAuthBusy(true);
		try {
			await changePassword({ data: {
				currentPassword: temporaryPassword,
				newPassword
			} });
			setTemporaryPassword("");
			setNewPassword("");
			toast.success("Password updated. You can now open your yard portal.");
			window.location.reload();
		} catch (error) {
			console.error("Could not change temporary password", error);
			toast.error(error instanceof Error ? error.message : "Could not update your password.");
			setAuthBusy(false);
		}
	}
	async function submitForm(event) {
		event.preventDefault();
		const formElement = event.currentTarget;
		const form = new FormData(formElement);
		setApplicationBusy(true);
		setApplicationMessage("");
		try {
			const requestType = activeTab === "yard" ? "yard_registration" : String(form.get("partnershipType"));
			if (requestType === "yard_registration") {
				if (!session || session.user.mustChangePassword) {
					if (!session) setEmail(String(form.get("email")));
					sessionStorage.setItem("yard-registration-draft", JSON.stringify({
						yardName: String(form.get("yardName")),
						location: String(form.get("location")),
						fullName: String(form.get("fullName")),
						phone: String(form.get("phone")),
						selectedPlanTier: String(form.get("selectedPlanTier")),
						notes: String(form.get("notes"))
					}));
					setSignInOpen(true);
					setAccountMessage(session ? "Update your temporary password before submitting your yard registration." : "Sign in with Google before submitting. Your application will be linked to that account so you can check its progress later.");
					return;
				}
				await submitYardApplication({ data: {
					fullName: String(form.get("fullName")),
					phone: String(form.get("phone")),
					yardName: String(form.get("yardName")),
					location: String(form.get("location")),
					selectedPlanTier: String(form.get("selectedPlanTier")),
					notes: String(form.get("notes")) || null
				} });
			} else await submitApplication({ data: {
				requestType,
				fullName: String(form.get("fullName")),
				email: String(form.get("email")),
				phone: String(form.get("phone")),
				location: String(form.get("location")),
				notes: String(form.get("notes")) || null
			} });
			sessionStorage.removeItem("yard-registration-draft");
			formElement.reset();
			setApplicationMessage("Thanks for applying. Your request is saved, and our team will be in touch shortly.");
			setAccountMessage("");
		} catch (error) {
			console.error("Could not submit the VroomLink application", error);
			toast.error(error instanceof Error ? error.message : "Could not submit your request. Please try again.");
		} finally {
			setApplicationBusy(false);
		}
	}
	function openApplication(tab) {
		setActiveTab(tab);
		document.getElementById("apply")?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	}
	const inputClass = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10";
	const labelClass = "block space-y-2 text-sm font-semibold text-slate-700";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#f7faf9] text-slate-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "#top",
							className: "font-display text-2xl font-bold tracking-tight",
							children: ["Vroom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#14b8a6]",
								children: "Link"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "transition hover:text-teal-700",
									href: "#how-it-works",
									children: "How It Works"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "transition hover:text-teal-700",
									href: "#tiers",
									children: "Tiers"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "transition hover:text-teal-700",
									href: "#partnerships",
									children: "Partnerships"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 sm:gap-3",
							children: [
								session && (isDeveloper || availableYards.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: openWorkspace,
									className: "hidden h-11 rounded-xl bg-teal-300 px-4 text-sm font-bold text-[#092d32] shadow-[0_0_24px_rgba(94,234,212,0.35)] transition hover:bg-teal-200 sm:inline-flex sm:items-center",
									children: "Open Workspace →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => openApplication("partner"),
									className: "hidden h-11 rounded-xl border border-teal-600 px-4 text-sm font-bold text-teal-700 transition hover:bg-teal-50 sm:inline-flex",
									children: "Partner With Us"
								}),
								session ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSignInOpen(true),
									"aria-label": `Account menu for ${session.user.email ?? session.user.name ?? "signed-in user"}`,
									title: session.user.email ?? session.user.name ?? "Account",
									className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-teal-800 shadow-sm outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-teal-600",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
										className: "h-full w-full",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
											src: session.user.image ?? void 0,
											alt: "",
											referrerPolicy: "no-referrer"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "bg-teal-100",
											children: session.user.email?.trim().charAt(0).toUpperCase() || session.user.name?.trim().charAt(0).toUpperCase() || "U"
										})]
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSignInOpen(true),
									className: "h-11 rounded-xl bg-[#14b8a6] px-5 text-sm font-bold text-white shadow-sm shadow-teal-900/10 transition hover:bg-teal-700",
									children: "Sign In"
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative overflow-hidden bg-[#092d32] text-white",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(20,184,166,0.22),transparent_38%),linear-gradient(120deg,transparent_45%,rgba(255,255,255,0.035)_45%,transparent_45.2%)]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"aria-hidden": "true",
								className: "showroom-ambient pointer-events-none absolute inset-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "showroom-grid absolute inset-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "showroom-orb showroom-orb-teal absolute rounded-full blur-3xl" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "showroom-orb showroom-orb-amber absolute rounded-full blur-3xl" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_0.95fr]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "max-w-2xl",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-200",
											children: "The operating system for car yards"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "mt-7 font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-6xl",
											children: "One Operating System for Your Entire Car Yard."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8",
											children: "Track imports from Japan to Mombasa, manage yard stock, empower brokers with QR links, and protect your profit margins—all in one place."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-9 flex flex-col gap-3 sm:flex-row",
											children: [
												session && (isDeveloper || availableYards.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: openWorkspace,
													className: "inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-teal-300 px-6 text-sm font-bold text-[#092d32] shadow-[0_0_28px_rgba(94,234,212,0.38)] transition hover:bg-teal-200",
													children: "Open Workspace →"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => openApplication("yard"),
													className: "inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-[#14b8a6] px-6 text-sm font-bold text-white transition hover:bg-teal-500",
													children: ["Register Your Car Yard ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setSignInOpen(true),
													className: "inline-flex h-13 items-center justify-center rounded-xl border border-white/25 px-6 text-sm font-bold text-white transition hover:bg-white/10",
													children: "Sign In to Your Portal"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-8 flex items-center gap-2 text-sm text-slate-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-teal-300" }), "Built for the way Kenya's car yards work"]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative mx-auto w-full max-w-[520px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -inset-5 rounded-[32px] bg-teal-400/10 blur-2xl" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative rounded-[26px] border border-white/15 bg-[#103d42] p-5 shadow-2xl shadow-black/30 sm:p-7",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between gap-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-semibold uppercase tracking-widest text-teal-200",
														children: "Yard overview"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
														className: "mt-2 text-xl font-bold",
														children: "Your stock, in motion"
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "rounded-full bg-teal-300/15 px-3 py-1 text-xs font-bold text-teal-200",
														children: "Preview"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-6 grid grid-cols-2 gap-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-2xl bg-white/[0.07] p-4",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs text-slate-300",
																children: "Vehicles in pipeline"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "mt-2 text-3xl font-bold",
																children: "24"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "mt-1 text-xs text-teal-200",
																children: "Across 4 import stages"
															})
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-2xl bg-white/[0.07] p-4",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs text-slate-300",
																children: "Deals to review"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "mt-2 text-3xl font-bold",
																children: "03"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "mt-1 text-xs text-amber-200",
																children: "Owner approval queue"
															})
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-4 rounded-2xl bg-white/[0.07] p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-sm font-bold",
															children: "Import pipeline"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-slate-400",
															children: "This month"
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-5 grid grid-cols-4 gap-2",
														children: [
															["Purchased", "06"],
															["Ocean", "08"],
															["Port", "04"],
															["In Yard", "06"]
														].map(([label, count], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "flex h-2 overflow-hidden rounded-full bg-white/10",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "rounded-full bg-teal-400",
																		style: { width: `${[
																			70,
																			88,
																			42,
																			60
																		][index]}%` }
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "mt-3 text-lg font-bold",
																	children: count
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "truncate text-[10px] text-slate-300 sm:text-xs",
																	children: label
																})
															]
														}, label))
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-4 flex items-center justify-between rounded-2xl border border-white/10 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-3",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "flex h-10 w-10 items-center justify-center rounded-xl bg-teal-300/15 text-teal-200",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-5 w-5" })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-sm font-bold",
															children: "Your digital showroom"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "mt-1 text-xs text-slate-400",
															children: "Stock links, ready to share"
														})] })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-teal-200" })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "absolute -bottom-6 -left-7 hidden rounded-2xl border border-white/15 bg-[#164a4c] p-4 shadow-xl sm:block",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-300",
												children: "Every role, one source of truth"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-2 flex -space-x-2",
												children: [
													"O",
													"M",
													"B",
													"S"
												].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#164a4c] bg-teal-300 text-xs font-bold text-[#092d32]",
													children: item
												}, item))
											})]
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "how-it-works",
						className: "mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-2xl text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold uppercase tracking-[0.16em] text-teal-700",
									children: "One connected yard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl",
									children: "Built for every role"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-slate-600",
									children: "Give every person the right tools and keep the whole operation in sync."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
							children: roleCards.map(({ name, description, icon: Icon }, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `flex h-12 w-12 items-center justify-center rounded-2xl ${index % 2 ? "bg-amber-50 text-amber-700" : "bg-teal-50 text-teal-700"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-5 text-lg font-bold",
										children: name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm leading-6 text-slate-600",
										children: description
									})
								]
							}, name))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "tiers",
						className: "scroll-mt-24 border-y border-slate-200 bg-white py-20 sm:py-24",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-7xl px-5 sm:px-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-auto max-w-2xl text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold uppercase tracking-[0.16em] text-teal-700",
										children: "Three plans, built for growth"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl",
										children: "Choose your VroomLink plan"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 text-slate-600",
										children: "Monthly subscriptions and one-time onboarding fees in Kenyan shillings."
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-12",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingPlans, { onSelect: () => openApplication("yard") })
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "partnerships",
						className: "mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold uppercase tracking-[0.16em] text-teal-700",
										children: "Let's work together"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl",
										children: "Join the VroomLink network"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 leading-7 text-slate-600",
										children: "Register your yard, sell stock as an independent broker, or help more yards get online as a referral partner."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-8 space-y-4",
										children: [
											["For car yards", "Bring your stock, team, and showroom together."],
											["For independent brokers", "Connect buyers with approved yard stock."],
											["For referral partners", "Help yards onboard and grow their digital reach."]
										].map(([title, detail]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-bold",
												children: title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm text-slate-600",
												children: detail
											})] })]
										}, title))
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "apply",
								className: "scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2 border-b border-slate-200 pb-5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setActiveTab("yard");
												setApplicationMessage("");
											},
											className: `rounded-xl px-4 py-2.5 text-sm font-bold ${activeTab === "yard" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`,
											children: "Register a Yard"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setActiveTab("partner");
												setApplicationMessage("");
											},
											className: `rounded-xl px-4 py-2.5 text-sm font-bold ${activeTab === "partner" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`,
											children: "Become a Partner"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xl font-bold",
											children: activeTab === "yard" ? "Register a Car Yard" : "Partner With VroomLink"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-slate-600",
											children: "Share a few details and our team will follow up with you."
										})]
									}),
									accountMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										role: "status",
										className: "mt-5 whitespace-pre-line rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-900",
										children: accountMessage
									}),
									applicationMessage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										role: "status",
										className: "mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm leading-6 text-teal-900",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-bold",
											children: "Request received"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1",
											children: applicationMessage
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										ref: applicationForm,
										onSubmit: submitForm,
										className: "mt-6 grid gap-4 sm:grid-cols-2",
										children: [activeTab === "yard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Yard Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "yardName",
													required: true,
													minLength: 2,
													maxLength: 120,
													className: inputClass,
													placeholder: "e.g., Riverside Motors"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Location", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "location",
													required: true,
													minLength: 2,
													maxLength: 160,
													className: inputClass,
													placeholder: "Kiambu Rd, Mombasa Rd, Nakuru"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Contact Person", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "fullName",
													required: true,
													minLength: 2,
													maxLength: 160,
													className: inputClass,
													autoComplete: "name",
													placeholder: "Your full name"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Phone / WhatsApp", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "phone",
													type: "tel",
													required: true,
													minLength: 7,
													maxLength: 24,
													className: inputClass,
													autoComplete: "tel",
													placeholder: "+254 7XX XXX XXX"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													ref: formEmail,
													name: "email",
													type: "email",
													required: true,
													maxLength: 254,
													className: inputClass,
													autoComplete: "email",
													value: session?.user.email ?? email,
													readOnly: Boolean(session),
													onChange: (event) => setEmail(event.target.value),
													placeholder: "you@youryard.co.ke"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Selected Billing Plan", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													name: "selectedPlanTier",
													className: inputClass,
													defaultValue: "growth",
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
												className: `${labelClass} sm:col-span-2`,
												children: ["Notes (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													name: "notes",
													maxLength: 1e3,
													rows: 3,
													className: "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10",
													placeholder: "Anything our onboarding team should know?"
												})]
											})
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: `${labelClass} sm:col-span-2`,
												children: ["Partnership Type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													name: "partnershipType",
													className: inputClass,
													defaultValue: "independent_broker",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "independent_broker",
														children: "Independent Car Broker (Sell Yard Stock)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "referral_partner",
														children: "Referral / Onboarding Partner (Refer Car Yards)"
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Full Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "fullName",
													required: true,
													minLength: 2,
													maxLength: 160,
													className: inputClass,
													autoComplete: "name",
													placeholder: "Your full name"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Phone / WhatsApp", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "phone",
													type: "tel",
													required: true,
													minLength: 7,
													maxLength: 24,
													className: inputClass,
													autoComplete: "tel",
													placeholder: "+254 7XX XXX XXX"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "email",
													type: "email",
													required: true,
													maxLength: 254,
													className: inputClass,
													autoComplete: "email",
													value: email,
													onChange: (event) => setEmail(event.target.value),
													placeholder: "you@example.com"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: labelClass,
												children: ["City / Area", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													name: "location",
													required: true,
													minLength: 2,
													maxLength: 160,
													className: inputClass,
													placeholder: "Nairobi, Nakuru, Mombasa..."
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: `${labelClass} sm:col-span-2`,
												children: ["Brief Experience / Notes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													name: "notes",
													maxLength: 1e3,
													rows: 3,
													className: "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10",
													placeholder: "Tell us a little about your experience or network."
												})]
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "submit",
											disabled: applicationBusy,
											className: "mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#14b8a6] px-5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60 sm:col-span-2",
											children: [applicationBusy ? "Submitting..." : activeTab === "yard" ? "Submit Yard Application" : "Submit Partner Application", !applicationBusy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
										})]
									})
								]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-slate-200 bg-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-lg font-bold text-slate-900",
							children: ["Vroom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#14b8a6]",
								children: "Link"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "One connected platform for Kenya's car yards." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "#top",
							className: "inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline",
							children: ["Back to top ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4 rotate-180" })]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: signInOpen,
				onOpenChange: setSignInOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: session ? "Your VroomLink account" : "Sign in to your VroomLink portal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: session ? "Manage your signed-in account and continue to your portal." : "Sign in with Google to submit a yard registration. New applicants can create an account with Google." })] }), session?.user.mustChangePassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitTemporaryPassword,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-900",
								children: "Your temporary password must be replaced before you continue."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: labelClass,
								children: ["Temporary password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									autoComplete: "current-password",
									required: true,
									value: temporaryPassword,
									onChange: (event) => setTemporaryPassword(event.target.value),
									className: inputClass
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: labelClass,
								children: ["New password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									autoComplete: "new-password",
									required: true,
									minLength: 8,
									maxLength: 128,
									value: newPassword,
									onChange: (event) => setNewPassword(event.target.value),
									className: inputClass
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: authBusy,
								className: "h-11 w-full rounded-xl bg-[#14b8a6] font-bold text-white disabled:opacity-50",
								children: authBusy ? "Updating password..." : "Update password"
							})
						]
					}) : session ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 items-center gap-3 rounded-xl bg-slate-50 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
									className: "h-10 w-10 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
										src: session.user.image ?? void 0,
										alt: "",
										referrerPolicy: "no-referrer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
										className: "bg-teal-100 text-teal-800",
										children: session.user.email?.trim().charAt(0).toUpperCase() || session.user.name?.trim().charAt(0).toUpperCase() || "U"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm text-slate-700",
									children: session.user.email ?? session.user.name ?? "Signed in"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: authBusy,
								onClick: () => void checkPortalAccess(),
								className: "h-11 w-full rounded-xl bg-[#14b8a6] font-bold text-white disabled:opacity-50",
								children: authBusy ? "Checking access..." : "Continue to your portal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: authBusy,
								onClick: () => void signOut(),
								className: "h-11 w-full rounded-xl border border-slate-200 font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50",
								children: authBusy ? "Signing out..." : "Sign Out"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: authBusy,
								onClick: () => void signInWithGoogle(),
								className: "h-11 w-full rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50",
								children: "Continue with Google"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 text-xs text-slate-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-slate-200" }),
									"or use email",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-slate-200" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: signInWithEmail,
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: labelClass,
										children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "email",
											autoComplete: "email",
											required: true,
											value: email,
											onChange: (event) => setEmail(event.target.value),
											className: inputClass
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: labelClass,
										children: ["Password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "password",
											autoComplete: "current-password",
											required: true,
											value: password,
											onChange: (event) => setPassword(event.target.value),
											className: inputClass
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: authBusy,
										className: "h-11 w-full rounded-xl bg-[#14b8a6] font-bold text-white disabled:opacity-50",
										children: authBusy ? "Signing in..." : "Sign in with email"
									})
								]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: yardPickerOpen,
				onOpenChange: setYardPickerOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Choose a yard portal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "You have approved access to more than one yard. Select the yard and role you want to open." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: availableYards.map((yard) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => window.location.assign(portalUrl(yard)),
							className: "flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-teal-500 hover:bg-teal-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-bold text-slate-900",
									children: yard.yardName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-slate-500",
									children: yard.role.replaceAll("_", " ").toLowerCase()
								}),
								yard.subscriptionLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs font-semibold text-red-700",
									children: "Subscription expired · workspace locked"
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-teal-700" })]
						}, `${yard.dealerId}-${yard.role}`))
					})]
				})
			})
		]
	});
}
//#endregion
export { VroomLinkLanding as component };
