import { o as __toESM } from "../_runtime.mjs";
import { b as Link, x as useRouteContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { f as Download, i as Search } from "../_libs/lucide-react.mjs";
import { D as linkAuthenticatedWorker, P as resolveAuthenticatedPortalAccess, R as setAccountPassword, a as DialogContent, c as DialogHeader, i as Dialog, it as useServerFn, l as DialogTitle, n as AvatarFallback, o as DialogDescription, r as AvatarImage, t as Avatar, u as authClient } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/format-CZHx-9Vt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PortalAuthControl({ whiteLabel = false }) {
	const { data: session } = authClient.useSession();
	const initial = session?.user.email?.trim().charAt(0).toUpperCase() || "U";
	const [open, setOpen] = (0, import_react.useState)(false);
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const linkWorker = useServerFn(linkAuthenticatedWorker);
	const savePassword = useServerFn(setAccountPassword);
	const userId = session?.user.id;
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		let active = true;
		linkWorker().then(({ linkedWorkers }) => {
			if (active && linkedWorkers > 0) toast.success("Your verified sign-in is linked to the yard worker account.");
		}).catch((error) => {
			if (!active) return;
			console.error("Could not link the authenticated worker identity", error);
			toast.error(error instanceof Error ? error.message : "Could not link this account to a yard worker record.");
		});
		return () => {
			active = false;
		};
	}, [linkWorker, userId]);
	async function signInWithPassword(event) {
		event.preventDefault();
		setBusy(true);
		try {
			const { error } = await authClient.signIn.email({
				email,
				password
			});
			if (error) throw new Error(error.message ?? "Email sign-in failed.");
			setPassword("");
			setOpen(false);
			toast.success("Signed in successfully.");
		} catch (error) {
			console.error("Email sign-in failed", error);
			toast.error(error instanceof Error ? error.message : "Email sign-in failed.");
		} finally {
			setBusy(false);
		}
	}
	async function signInWithGoogle() {
		setBusy(true);
		try {
			const { error } = await authClient.signIn.social({
				provider: "google",
				callbackURL: window.location.href
			});
			if (error) throw new Error(error.message ?? "Google sign-in failed.");
		} catch (error) {
			console.error("Google sign-in failed", error);
			toast.error(error instanceof Error ? error.message : "Google sign-in failed.");
			setBusy(false);
		}
	}
	async function addPassword(event) {
		event.preventDefault();
		setBusy(true);
		try {
			await savePassword({ data: { newPassword } });
			setNewPassword("");
			toast.success("Password saved. You can now sign in with email and password.");
		} catch (error) {
			console.error("Could not save password", error);
			toast.error(error instanceof Error ? error.message : "Could not save password.");
		} finally {
			setBusy(false);
		}
	}
	async function signOut() {
		setBusy(true);
		try {
			const { error } = await authClient.signOut();
			if (error) throw new Error(error.message ?? "Sign-out failed.");
			setOpen(false);
			toast.success("Signed out.");
			window.location.reload();
		} catch (error) {
			console.error("Sign-out failed", error);
			toast.error(error instanceof Error ? error.message : "Sign-out failed.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => setOpen(true),
		"aria-label": session ? `Account menu for ${session.user.email ?? "signed-in user"}` : "Sign in",
		className: `inline-flex h-10 shrink-0 items-center justify-center rounded-full border bg-card text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring ${session ? "w-10" : "px-4"}`,
		title: session?.user.email ?? "Sign in",
		children: session ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
			className: "h-full w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
				src: session.user.image ?? void 0,
				alt: "",
				referrerPolicy: "no-referrer"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
				"aria-hidden": "true",
				className: "bg-transparent",
				children: initial
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign in" })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: session ? whiteLabel ? "Your account" : "Your VroomLink account" : whiteLabel ? "Sign in" : "Sign in to VroomLink" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: session ? "Protected portal actions use your verified identity and assigned role." : "Sign in with Google, or with email and password once you have added one. Yard access is granted only when your account is assigned to an active worker record." })] }), session ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 rounded-lg border bg-muted p-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
						className: "h-10 w-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							src: session.user.image ?? void 0,
							alt: "",
							referrerPolicy: "no-referrer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: initial })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [session.user.name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate font-semibold",
							children: session.user.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate",
							children: session.user.email
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: addPassword,
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1 text-sm font-medium",
						children: ["Add or reset an email password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							required: true,
							minLength: 8,
							maxLength: 128,
							value: newPassword,
							onChange: (event) => setNewPassword(event.target.value),
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "h-10 w-full rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
						children: "Save password"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy,
					onClick: () => void signOut(),
					className: "h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
					children: busy ? "Signing out…" : "Sign out"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy,
					onClick: () => void signInWithGoogle(),
					className: "h-10 w-full rounded-lg border px-4 text-sm font-semibold disabled:opacity-50",
					children: "Continue with Google"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 text-xs text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" }),
						"or use email",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: signInWithPassword,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm font-medium",
							children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								autoComplete: "email",
								required: true,
								value: email,
								onChange: (event) => setEmail(event.target.value),
								className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm font-medium",
							children: ["Password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								autoComplete: "current-password",
								required: true,
								value: password,
								onChange: (event) => setPassword(event.target.value),
								className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
							children: busy ? "Signing in…" : "Sign in with email"
						})
					]
				})
			]
		})] })
	})] });
}
function InstallAppButton() {
	const [installPrompt, setInstallPrompt] = (0, import_react.useState)(null);
	const [isInstalled, setIsInstalled] = (0, import_react.useState)(false);
	const [instructionsOpen, setInstructionsOpen] = (0, import_react.useState)(false);
	const [isIos, setIsIos] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const standaloneQuery = window.matchMedia("(display-mode: standalone)");
		const checkInstalled = () => {
			const navigatorWithStandalone = navigator;
			setIsInstalled(standaloneQuery.matches || navigatorWithStandalone.standalone === true);
		};
		const handleBeforeInstallPrompt = (event) => {
			event.preventDefault();
			setInstallPrompt(event);
		};
		const handleAppInstalled = () => {
			setIsInstalled(true);
			setInstallPrompt(null);
		};
		checkInstalled();
		window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
		window.addEventListener("appinstalled", handleAppInstalled);
		standaloneQuery.addEventListener("change", checkInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
			window.removeEventListener("appinstalled", handleAppInstalled);
			standaloneQuery.removeEventListener("change", checkInstalled);
		};
	}, []);
	const handleInstall = async () => {
		if (!installPrompt) {
			setIsIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
			setInstructionsOpen(true);
			return;
		}
		const prompt = installPrompt;
		setInstallPrompt(null);
		try {
			await prompt.prompt();
			const { outcome } = await prompt.userChoice;
			if (outcome === "accepted") setIsInstalled(true);
		} catch (error) {
			console.error("Could not prompt to install VroomLink", error);
			setInstructionsOpen(true);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!isInstalled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: handleInstall,
		className: "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border bg-card px-3 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4",
		"aria-label": "Install VroomLink",
		title: "Install VroomLink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline",
			children: "Install"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: instructionsOpen,
		onOpenChange: setInstructionsOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Install VroomLink" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: isIos ? "Tap the Share button in your browser, then choose Add to Home Screen." : "Open your browser menu and choose Install app or Add to Home Screen." })] }) })
	})] });
}
function YardLogo({ logoUrl, name, className = "h-9 w-9" }) {
	const [failedLogoUrl, setFailedLogoUrl] = (0, import_react.useState)(null);
	const showImage = Boolean(logoUrl && failedLogoUrl !== logoUrl);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/30 ${className}`,
		children: showImage && logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: logoUrl,
			alt: "",
			className: "h-full w-full object-cover",
			onError: () => setFailedLogoUrl(logoUrl)
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex h-full w-full items-center justify-center rounded-full bg-primary/10 font-bold text-primary",
			children: name.trim().charAt(0).toUpperCase()
		})
	});
}
var workspaceRoleRoutes = {
	OWNER: "owner",
	YARD_MANAGER: "manager",
	SALESPERSON: "sales",
	BROKER: "broker"
};
function SiteHeader({ q, onSearch, preferredYardSlug, whiteLabelYard }) {
	const { data: session } = authClient.useSession();
	const { customDomainYard } = useRouteContext({ from: "__root__" });
	const resolveAccess = useServerFn(resolveAuthenticatedPortalAccess);
	const [workspace, setWorkspace] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!session) {
			setWorkspace(null);
			return;
		}
		setWorkspace(null);
		let active = true;
		resolveAccess().then((access) => {
			if (!active) return;
			const targetYardSlug = customDomainYard?.slug ?? whiteLabelYard?.slug ?? preferredYardSlug;
			const preferredYard = targetYardSlug ? access.yards.find((item) => item.slug === targetYardSlug) : void 0;
			if (preferredYard) {
				setWorkspace({
					kind: "yard",
					slug: preferredYard.slug,
					role: workspaceRoleRoutes[preferredYard.role]
				});
				return;
			}
			if (access.isDeveloper) {
				setWorkspace({ kind: "developer" });
				return;
			}
			const yard = [
				"OWNER",
				"YARD_MANAGER",
				"SALESPERSON",
				"BROKER"
			].map((role) => access.yards.find((item) => item.role === role)).find((item) => item !== void 0);
			setWorkspace(yard ? {
				kind: "yard",
				slug: yard.slug,
				role: workspaceRoleRoutes[yard.role]
			} : null);
		}).catch((error) => {
			if (!active) return;
			console.error("Could not resolve workspace access", error);
			toast.error(error instanceof Error ? error.message : "Could not load your workspace.");
		});
		return () => {
			active = false;
		};
	}, [
		customDomainYard?.slug,
		preferredYardSlug,
		resolveAccess,
		session,
		whiteLabelYard?.slug
	]);
	const whiteLabel = Boolean(customDomainYard || whiteLabelYard);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-40 border-b bg-background/90 backdrop-blur",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:gap-4 sm:py-0",
			children: [
				customDomainYard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					search: {},
					className: "flex items-center gap-2 font-display text-xl font-bold tracking-tight text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardLogo, {
						logoUrl: customDomainYard.logoUrl,
						name: customDomainYard.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: customDomainYard.name })]
				}) : whiteLabelYard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/y/$slug",
					params: { slug: whiteLabelYard.slug },
					className: "flex items-center gap-2 font-display text-xl font-bold tracking-tight text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardLogo, {
						logoUrl: whiteLabelYard.logoUrl,
						name: whiteLabelYard.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: whiteLabelYard.name })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					search: {},
					className: "font-display text-xl font-bold tracking-tight text-foreground",
					children: ["Vroom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-primary",
						children: "Link"
					})]
				}),
				onSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "relative order-last flex w-full basis-full items-center sm:order-none sm:ml-auto sm:w-full sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						defaultValue: q,
						onChange: (e) => onSearch(e.target.value),
						placeholder: "Search make, model, year…",
						className: "h-10 w-full rounded-full border bg-card pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ml-auto flex shrink-0 items-center gap-2 sm:gap-4",
					children: [
						!whiteLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallAppButton, {}),
						workspace?.kind === "developer" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/developer",
							className: "inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-3 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4",
							children: "My Workspace"
						}),
						workspace?.kind === "yard" && (customDomainYard?.slug === workspace.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/${workspace.role}`,
							className: "inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-3 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4",
							children: "My Workspace"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/y/$slug/$role",
							params: {
								slug: workspace.slug,
								role: workspace.role
							},
							className: "inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-3 py-2 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4",
							children: "My Workspace"
						})),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalAuthControl, { whiteLabel })
					]
				})
			]
		})
	});
}
var formatKsh = (n) => `KSh ${Math.round(n).toLocaleString("en-KE")}`;
function formatKenyaWhatsAppNumber(rawPhone) {
	const digits = rawPhone?.replace(/[\s+-]/g, "") ?? "";
	if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
	if (/^254[17]\d{8}$/.test(digits)) return digits;
	return null;
}
//#endregion
export { formatKsh as a, formatKenyaWhatsAppNumber as i, SiteHeader as n, YardLogo as r, PortalAuthControl as t };
