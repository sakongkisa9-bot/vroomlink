import { o as __toESM } from "../_runtime.mjs";
import { o as withRailwayTransaction, t as getRailwayClient } from "./railway.server-CvAf2UI0.mjs";
import { C as useRouter, J as redirect, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, x as useRouteContext, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string, o as _enum, v as object } from "../_libs/zod.mjs";
import { a as getRailwayAuthForRequest, i as getRailwayAuth } from "./railway-auth-middleware-C3VHnHYc.mjs";
import { a as isMpesaSimulationEnabled, c as startBillingCheckoutForUser, i as findPaystackAttempt, n as failBillingAttempt, o as isPlanTier, r as findMpesaAttempt, s as isValidPaystackSignature, t as completeBillingAttempt } from "./billing.server-9syrVgbu.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { d as changeTemporaryPassword, it as useServerFn, u as authClient } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as PortalAuthControl } from "./format-CZHx-9Vt.mjs";
import { c as MaintenanceScreen } from "./deals-vwFmhrBV.mjs";
import { a as getSystemStatus, s as resolveCustomDomainYard } from "./catalog.functions-LeDGQh_K.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as Route$23 } from "./cars._id-1tJpiRZm.mjs";
import { n as isLogbookContentType, r as logbookFileIdFromUrl } from "./logbook-BvCg7Nll.mjs";
import { f as Route$24, h as isVehicleImageContentType, v as vehicleImageIdFromUrl } from "./dealer-gk9UJsop.mjs";
import { t as Route$25 } from "./developer-CAHDmSUW.mjs";
import { t as Route$26 } from "./handover._token-C2srPIE6.mjs";
import { n as Route$28, r as Route$1$27 } from "./y._slug._role-B3xClqk3.mjs";
import { t as Route$27 } from "./yard._slug-DZztV_70.mjs";
import { t as Route$29 } from "./y._slug.index-BwODj2DZ.mjs";
import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/router-CjSe5imy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-DBO3ceD-.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
function ChangeTemporaryPassword() {
	const changePassword = useServerFn(changeTemporaryPassword);
	const [currentPassword, setCurrentPassword] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		try {
			await changePassword({ data: {
				currentPassword,
				newPassword
			} });
			toast.success("Password updated.");
			window.location.reload();
		} catch (error) {
			console.error("Could not change the temporary password", error);
			toast.error(error instanceof Error ? error.message : "Could not change password.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-muted/30 px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "w-full max-w-md space-y-4 rounded-2xl border bg-card p-8 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Set your own password"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "You signed in with a temporary password. Choose a new one that only you know to continue."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1 text-sm font-medium",
					children: ["Temporary password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "current-password",
						required: true,
						value: currentPassword,
						onChange: (event) => setCurrentPassword(event.target.value),
						className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1 text-sm font-medium",
					children: ["New password (at least 8 characters)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "new-password",
						required: true,
						minLength: 8,
						maxLength: 128,
						value: newPassword,
						onChange: (event) => setNewPassword(event.target.value),
						className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: busy,
					className: "h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
					children: busy ? "Saving…" : "Save new password"
				})
			]
		})
	});
}
function PortalAccessGate({ children }) {
	const { data: session, isPending, error } = authClient.useSession();
	const { customDomainYard } = useRouteContext({ from: "__root__" });
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-muted/30 px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			className: "text-sm text-muted-foreground",
			children: "Checking sign-in…"
		})
	});
	if (!session) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-muted/30 px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Sign in to continue"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: [
						"This workspace is private. Sign in with your",
						" ",
						customDomainYard ? "account" : "VroomLink account",
						" to continue."
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mt-4 text-sm text-destructive",
					children: "We couldn't verify your sign-in. Please try again."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalAuthControl, { whiteLabel: Boolean(customDomainYard) })
				})
			]
		})
	});
	if (session.user.mustChangePassword) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChangeTemporaryPassword, {});
	return children;
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$22 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{
				name: "theme-color",
				content: "#14b8a6"
			},
			{ title: "VroomLink — Cars in Kenya" },
			{
				name: "description",
				content: "Browse cars in yards and on the ocean from trusted Kenyan dealers."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			},
			{
				rel: "icon",
				href: "/icon.svg",
				type: "image/svg+xml"
			},
			{
				rel: "apple-touch-icon",
				href: "/icon-192.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@600;700&display=swap"
			}
		]
	}),
	beforeLoad: async () => {
		const { active } = await getSystemStatus();
		return {
			systemActive: active,
			customDomainYard: active ? await resolveCustomDomainYard() : null
		};
	},
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient, systemActive, customDomainYard } = Route$22.useRouteContext();
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	(0, import_react.useEffect)(() => {
		if (!("serviceWorker" in navigator)) return;
		navigator.serviceWorker.register("/sw.js").catch((error) => {
			console.error("Could not register the service worker", error);
		});
	}, []);
	const isPublicMarketPath = pathname === "/" || pathname.startsWith("/cars/") || pathname.startsWith("/yard/") || pathname.startsWith("/y/");
	if (!systemActive && pathname !== "/developer") return isPublicMarketPath ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaintenanceScreen, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalAccessGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaintenanceScreen, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, { richColors: true })]
	});
	const brandStyle = customDomainYard ? { "--brand-primary": customDomainYard.brandColor } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: customDomainYard ? "white-label-theme" : void 0,
			style: brandStyle,
			children: isPublicMarketPath ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalAccessGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, { richColors: true })]
	});
}
var $$splitComponentImporter$5 = () => import("./routes-rPNe8DLz.mjs");
var Route$21 = createFileRoute("/")({
	loader: async ({ context }) => {
		const yard = context.customDomainYard;
		if (yard) throw redirect({
			to: "/y/$slug",
			params: { slug: yard.slug }
		});
		return null;
	},
	head: () => ({ meta: [{ title: "VroomLink — One Operating System for Your Car Yard" }, {
		name: "description",
		content: "Track imports, manage yard stock, empower brokers, and protect your margins with VroomLink."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./manager-ymcWIxEH.mjs");
var Route$20 = createFileRoute("/manager")({
	head: () => ({ meta: [{ title: "Yard Manager Workspace | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./owner-DTVCErCq.mjs");
var Route$19 = createFileRoute("/owner")({
	beforeLoad: ({ context }) => {
		if (!context.customDomainYard) throw redirect({ to: "/dealer" });
	},
	head: () => ({ meta: [{ title: "Owner Workspace" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./sales-DUGJYEpZ.mjs");
var Route$18 = createFileRoute("/sales")({
	beforeLoad: ({ context }) => {
		if (!context.customDomainYard) throw redirect({ to: "/salesperson" });
	},
	head: () => ({ meta: [{ title: "Salesperson Workspace" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./salesperson-ZSBcOepS.mjs");
var Route$17 = createFileRoute("/salesperson")({
	head: () => ({ meta: [{ title: "Salesperson Workspace | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
function isSameSitePost(request) {
	const origin = request.headers.get("origin");
	if (!origin) return false;
	const allowed = /* @__PURE__ */ new Set([new URL(request.url).origin]);
	const configured = process.env["BETTER_AUTH_URL"];
	if (configured) allowed.add(new URL(configured).origin);
	return allowed.has(origin);
}
async function getLogbookActor(request) {
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return null;
	if (session.user.mustChangePassword) return null;
	return {
		userId: session.user.id,
		email: session.user.email
	};
}
async function assertLogbookWorker(transaction, yardId, userId) {
	const [worker] = await transaction`
    select w.id, w.email, w.full_name, w.workspace_role
    from workers w
    join dealers d on d.id = w.dealer_id
    where w.dealer_id = ${yardId}
      and w.auth_user_id = ${userId}
      and w.is_active
      and d.is_active
      and d.subscription_status in ('trial', 'active')
      and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      and w.workspace_role in ('OWNER', 'YARD_MANAGER')
    limit 1
  `;
	return worker ?? null;
}
function isUuid(value) {
	return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
function json$5(body, status) {
	return Response.json(body, { status });
}
function validFileSignature(type, bytes) {
	if (type === "application/pdf") return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
	if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
	return type === "image/png" && bytes.subarray(0, 8).equals(Buffer.from([
		137,
		80,
		78,
		71,
		13,
		10,
		26,
		10
	]));
}
async function uploadLogbook({ request }) {
	if (!isSameSitePost(request)) return json$5({ error: "Cross-site uploads are not allowed." }, 403);
	const actor = await getLogbookActor(request);
	if (!actor) return json$5({ error: "Sign in with an owner or manager account to upload logbooks." }, 401);
	let form;
	try {
		form = await request.formData();
	} catch {
		return json$5({ error: "Choose a valid logbook file." }, 400);
	}
	const file = form.get("file");
	const yardId = String(form.get("yardId") ?? "");
	if (!(file instanceof File) || !isUuid(yardId)) return json$5({ error: "Choose a valid logbook file and yard." }, 400);
	if (!isLogbookContentType(file.type) || file.size < 1 || file.size > 10485760) return json$5({ error: "Logbooks must be PDF, JPG, or PNG files no larger than 10 MB." }, 400);
	const bytes = Buffer.from(await file.arrayBuffer());
	if (!validFileSignature(file.type, bytes)) return json$5({ error: "The selected file is not a valid document." }, 400);
	try {
		return json$5({ url: await withRailwayTransaction({
			userId: actor.userId,
			workerEmail: actor.email
		}, async (transaction) => {
			if (!await assertLogbookWorker(transaction, yardId, actor.userId)) throw new Error("LOGBOOK_ACCESS_DENIED");
			const [stored] = await transaction`
          insert into private_logbook_files (yard_id, content_type, data)
          values (${yardId}, ${file.type}, ${bytes})
          returning id
        `;
			if (!stored) throw new Error("Could not store the logbook.");
			return `/api/logbooks/${stored.id}`;
		}) }, 201);
	} catch (error) {
		if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED") return json$5({ error: "Owner or manager access to this yard is required." }, 403);
		console.error("Private logbook upload failed", error);
		return json$5({ error: "Could not store the logbook." }, 500);
	}
}
var Route$16 = createFileRoute("/api/logbooks")({ server: { handlers: { POST: uploadLogbook } } });
function json$4(body, status) {
	return Response.json(body, { status });
}
function matchesImageSignature$1(type, bytes) {
	if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216;
	if (type === "image/png") return bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
	const text = (start, end) => String.fromCharCode(...bytes.slice(start, end));
	return text(0, 4) === "RIFF" && text(8, 12) === "WEBP";
}
function isSameSiteUpload$1(request) {
	const origin = request.headers.get("origin");
	if (!origin) return false;
	const allowed = /* @__PURE__ */ new Set([new URL(request.url).origin]);
	const configured = process.env["BETTER_AUTH_URL"];
	if (configured) allowed.add(new URL(configured).origin);
	return allowed.has(origin);
}
async function uploadImages({ request }) {
	if (!isSameSiteUpload$1(request)) return json$4({ error: "Cross-site uploads are not allowed." }, 403);
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return json$4({ error: "Sign in to upload vehicle images." }, 401);
	if (session.user.mustChangePassword) return json$4({ error: "Change your temporary password first." }, 403);
	const files = (await request.formData()).getAll("files").filter((entry) => entry instanceof File);
	if (files.length === 0 || files.length > 12) return json$4({ error: `Upload between 1 and 12 images.` }, 400);
	const prepared = [];
	for (const file of files) {
		if (!isVehicleImageContentType(file.type) || file.size > 10485760) return json$4({ error: `${file.name} must be JPEG, PNG, or WebP and at most 10 MB.` }, 400);
		const bytes = Buffer.from(await file.arrayBuffer());
		if (!matchesImageSignature$1(file.type, bytes)) return json$4({ error: `${file.name} is not a valid ${file.type} image.` }, 400);
		prepared.push({
			type: file.type,
			bytes
		});
	}
	try {
		return json$4({ urls: (await withRailwayTransaction({
			userId: session.user.id,
			workerEmail: session.user.email
		}, async (transaction) => {
			const [membership] = await transaction`
          select w.dealer_id
          from workers w
          join dealers d on d.id = w.dealer_id
          where w.auth_user_id = ${session.user.id}
            and w.is_active
            and d.is_active
            and d.subscription_status in ('trial', 'active')
            and coalesce(d.current_period_end, d.subscription_expires_at) > now()
            and w.workspace_role in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
          order by w.created_at asc
          limit 1
        `;
			if (!membership) throw new Error("NO_YARD_ACCESS");
			const inserted = [];
			for (const image of prepared) {
				const [row] = await transaction`
            insert into vehicle_images (yard_id, content_type, data)
            values (${membership.dealer_id}, ${image.type}, ${image.bytes})
            returning id
          `;
				if (!row) throw new Error("Could not store the vehicle image.");
				inserted.push(row.id);
			}
			return inserted;
		})).map((id) => `/api/vehicle-images/${id}`) }, 201);
	} catch (error) {
		if (error instanceof Error && error.message === "NO_YARD_ACCESS") return json$4({ error: "Your account is not an active yard worker." }, 403);
		console.error("Vehicle image upload failed", error);
		return json$4({ error: "Could not store vehicle images." }, 500);
	}
}
var Route$15 = createFileRoute("/api/vehicle-images")({ server: { handlers: { POST: uploadImages } } });
function json$3(body, status) {
	return Response.json(body, { status });
}
function isSameSiteUpload(request) {
	const origin = request.headers.get("origin");
	if (!origin) return false;
	const allowed = /* @__PURE__ */ new Set([new URL(request.url).origin]);
	const configured = process.env["BETTER_AUTH_URL"];
	if (configured) allowed.add(new URL(configured).origin);
	return allowed.has(origin);
}
function matchesImageSignature(type, bytes) {
	if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216;
	if (type === "image/png") return bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
	const text = (start, end) => String.fromCharCode(...bytes.slice(start, end));
	return text(0, 4) === "RIFF" && text(8, 12) === "WEBP";
}
async function uploadYardLogoHandler({ request }) {
	if (!isSameSiteUpload(request)) return json$3({ error: "Cross-site uploads are not allowed." }, 403);
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return json$3({ error: "Sign in to upload a yard logo." }, 401);
	if (session.user.mustChangePassword) return json$3({ error: "Change your temporary password first." }, 403);
	const entry = (await request.formData()).get("file");
	if (!(entry instanceof File) || entry.size === 0) return json$3({ error: "Choose an image to upload." }, 400);
	if (!isVehicleImageContentType(entry.type) || entry.size > 10485760) return json$3({ error: "The logo must be JPEG, PNG, or WebP and at most 10 MB." }, 400);
	const bytes = Buffer.from(await entry.arrayBuffer());
	if (!matchesImageSignature(entry.type, bytes)) return json$3({ error: `The file is not a valid ${entry.type} image.` }, 400);
	try {
		return json$3({ url: `/api/vehicle-images/${await withRailwayTransaction({
			userId: session.user.id,
			workerEmail: session.user.email
		}, async (transaction) => {
			const [yard] = await transaction`
          select d.id
          from dealers d
          join workers w on w.dealer_id = d.id
          where w.auth_user_id = ${session.user.id}
            and w.workspace_role = 'OWNER'
            and w.is_active
            and d.is_active
            and coalesce(d.scheduled_plan_tier, d.plan_tier) = 'enterprise'
            and d.subscription_status in ('trial', 'active')
            and coalesce(d.current_period_end, d.subscription_expires_at) > now()
          order by w.created_at asc
          limit 1
        `;
			if (!yard) throw new Error("NO_ENTERPRISE_OWNER_ACCESS");
			const [image] = await transaction`
          insert into vehicle_images (yard_id, content_type, data)
          values (${yard.id}, ${entry.type}, ${bytes})
          returning id
        `;
			if (!image) throw new Error("Could not store the yard logo.");
			return image.id;
		})}` }, 201);
	} catch (error) {
		if (error instanceof Error && error.message === "NO_ENTERPRISE_OWNER_ACCESS") return json$3({ error: "An active Enterprise yard owner account is required." }, 403);
		console.error("Yard logo upload failed", error);
		return json$3({ error: "Could not store the yard logo." }, 500);
	}
}
var Route$14 = createFileRoute("/api/yard-logo")({ server: { handlers: { POST: uploadYardLogoHandler } } });
var $$splitComponentImporter = () => import("./y._slug-Del6hjaF.mjs");
var Route$13 = createFileRoute("/y/$slug")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
async function handleAuthRequest({ request }) {
	if (new URL(request.url).pathname === "/api/auth/sign-up/email") return Response.json({ message: "Sign in with Google before adding an email password." }, { status: 403 });
	return (await getRailwayAuthForRequest(request)).handler(request);
}
var Route$12 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: handleAuthRequest,
	POST: handleAuthRequest
} } });
async function deleteUnlinkedLogbook({ request, params }) {
	if (!isSameSitePost(request)) return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
	if (!isUuid(params.id)) return Response.json({ error: "Logbook not found." }, { status: 404 });
	const actor = await getLogbookActor(request);
	if (!actor) return Response.json({ error: "Sign in to continue." }, { status: 401 });
	try {
		if (!await withRailwayTransaction({
			userId: actor.userId,
			workerEmail: actor.email
		}, async (transaction) => {
			const [file] = await transaction`
          select yard_id from private_logbook_files where id = ${params.id}
        `;
			if (!file) return false;
			if (!await assertLogbookWorker(transaction, file.yard_id, actor.userId)) throw new Error("LOGBOOK_ACCESS_DENIED");
			const [row] = await transaction`
          delete from private_logbook_files f
          where f.id = ${params.id}
            and not exists (
              select 1 from cars c
              where c.dealer_id = f.yard_id
                and c.logbook_file_url = ${`/api/logbooks/${params.id}`}
            )
          returning f.id
        `;
			return Boolean(row);
		})) return Response.json({ error: "Logbook not found or already attached to a vehicle." }, { status: 404 });
		return new Response(null, { status: 204 });
	} catch (error) {
		if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED") return Response.json({ error: "Owner or manager access is required." }, { status: 403 });
		console.error("Private logbook cleanup failed", error);
		return Response.json({ error: "Could not clean up the logbook upload." }, { status: 500 });
	}
}
var Route$11 = createFileRoute("/api/logbooks/$id")({ server: { handlers: { DELETE: deleteUnlinkedLogbook } } });
var Route$10 = createFileRoute("/api/vehicle-images/$id")({ server: { handlers: { GET: async ({ params }) => {
	const id = vehicleImageIdFromUrl(`/api/vehicle-images/${params.id}`);
	if (!id) return new Response("Not found", { status: 404 });
	const image = await withRailwayTransaction({}, async (transaction) => {
		const [row] = await transaction`
            select content_type, data from vehicle_images where id = ${id}
          `;
		return row ?? null;
	});
	if (!image) return new Response("Not found", { status: 404 });
	return new Response(new Uint8Array(image.data), { headers: {
		"content-type": image.content_type,
		"cache-control": "no-store",
		"x-content-type-options": "nosniff"
	} });
} } } });
function callbackItems(value) {
	if (!Array.isArray(value)) return /* @__PURE__ */ new Map();
	return new Map(value.filter((entry) => typeof entry === "object" && entry !== null && "Name" in entry && typeof entry.Name === "string").map((entry) => [entry.Name, entry.Value]));
}
async function handleMpesaCallback({ request }) {
	try {
		if (request.headers.get("x-vroomlink-sandbox-simulation") === "1" && !isMpesaSimulationEnabled()) return Response.json({
			ResultCode: 1,
			ResultDesc: "Sandbox simulation is disabled"
		}, { status: 403 });
		const callback = (await request.json()).Body?.stkCallback;
		if (!callback?.CheckoutRequestID) return Response.json({
			ResultCode: 1,
			ResultDesc: "Invalid callback"
		}, { status: 400 });
		const attempt = await findMpesaAttempt(callback.CheckoutRequestID);
		if (!attempt) return Response.json({
			ResultCode: 0,
			ResultDesc: "Accepted"
		});
		if (Number(callback.ResultCode) !== 0) {
			await failBillingAttempt("mpesa", attempt.id);
			return Response.json({
				ResultCode: 0,
				ResultDesc: "Accepted"
			});
		}
		const items = callbackItems(callback.CallbackMetadata?.Item);
		const receipt = items.get("MpesaReceiptNumber");
		const amount = items.get("Amount");
		if (typeof receipt !== "string" || !receipt || typeof amount !== "number") return Response.json({
			ResultCode: 1,
			ResultDesc: "Missing payment details"
		}, { status: 400 });
		await completeBillingAttempt({
			provider: "mpesa",
			attemptId: attempt.id,
			providerReference: receipt,
			amountKsh: amount
		});
		return Response.json({
			ResultCode: 0,
			ResultDesc: "Accepted"
		});
	} catch (error) {
		console.error("M-Pesa billing callback processing failed", error);
		return Response.json({
			ResultCode: 1,
			ResultDesc: "Callback processing failed"
		}, { status: 500 });
	}
}
var Route$9 = createFileRoute("/api/webhooks/mpesa")({ server: { handlers: { POST: handleMpesaCallback } } });
async function handlePaystackWebhook({ request }) {
	const rawBody = await request.text();
	if (!isValidPaystackSignature(rawBody, request.headers.get("x-paystack-signature"))) return Response.json({ error: "Invalid signature" }, { status: 401 });
	try {
		const event = JSON.parse(rawBody);
		const data = event.data;
		if (event.event === "subscription.create") {
			const subscription = data?.subscription;
			const code = data?.subscription_code ?? (typeof subscription === "string" ? subscription : subscription?.subscription_code);
			const email = data?.customer?.email?.trim().toLowerCase();
			if (code && email) await getRailwayClient()`
          update dealers d set paystack_subscription_code = ${code}, billing_provider = 'paystack'
          where exists (
            select 1 from workers w where w.dealer_id = d.id
              and w.workspace_role = 'OWNER' and lower(w.email) = ${email}
          )
        `;
			return Response.json({ received: true });
		}
		if (event.event !== "charge.success" || !data?.reference) return Response.json({ received: true });
		let attempt = await findPaystackAttempt(data.reference);
		if (!attempt && data.metadata?.attempt_id) {
			const [byId] = await getRailwayClient()`
        update billing_payment_attempts
        set provider_reference = ${data.reference}
        where id = ${data.metadata.attempt_id} and provider = 'paystack'
          and status = 'pending'
        returning id, amount_kes::text
      `;
			attempt = byId;
		}
		if (!attempt) {
			const subscription = data.subscription;
			const subscriptionCode = typeof subscription === "string" ? subscription : subscription?.subscription_code;
			if (!subscriptionCode) return Response.json({ received: true });
			const [yard] = await getRailwayClient()`
        select d.id, d.plan_tier,
          case d.plan_tier
            when 'growth' then 8500
            when 'pro' then 14000 when 'enterprise' then 22000 end as amount_kes
        from dealers d where d.paystack_subscription_code = ${subscriptionCode}
      `;
			if (!yard || !isPlanTier(yard.plan_tier) || data.amount !== yard.amount_kes * 100) return Response.json({ received: true });
			const [created] = await getRailwayClient()`
        insert into billing_payment_attempts (
          yard_id, provider, provider_reference, plan_tier, amount_kes
        ) values (
          ${yard.id}, 'paystack', ${data.reference}, ${yard.plan_tier}, ${yard.amount_kes}
        ) on conflict (provider_reference) do nothing
        returning id, amount_kes::text
      `;
			attempt = created ?? await findPaystackAttempt(data.reference);
		}
		if (!attempt) return Response.json({ received: true });
		const amountKsh = typeof data.amount === "number" ? data.amount / 100 : NaN;
		await completeBillingAttempt({
			provider: "paystack",
			attemptId: attempt.id,
			providerReference: data.reference,
			amountKsh
		});
		return Response.json({ received: true });
	} catch (error) {
		console.error("Paystack billing webhook processing failed", error);
		return Response.json({ error: "Webhook processing failed" }, { status: 500 });
	}
}
var Route$8 = createFileRoute("/api/webhooks/paystack")({ server: { handlers: { POST: handlePaystackWebhook } } });
var inputSchema$1 = object({
	planTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	phone: string().trim().min(7).max(24)
});
async function handleStkPush({ request }) {
	const origin = request.headers.get("origin");
	const configuredOrigin = process.env["BETTER_AUTH_URL"];
	if (!origin || origin !== new URL(request.url).origin && (!configuredOrigin || origin !== new URL(configuredOrigin).origin)) return Response.json({ error: "Cross-site billing requests are not allowed." }, { status: 403 });
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return Response.json({ error: "Sign in to manage billing." }, { status: 401 });
	try {
		const data = inputSchema$1.parse(await request.json());
		const result = await startBillingCheckoutForUser({
			...data,
			provider: "mpesa"
		}, {
			userId: session.user.id,
			workerEmail: session.user.email
		});
		return Response.json(result);
	} catch (error) {
		return Response.json({ error: error instanceof Error ? error.message : "Could not start M-Pesa checkout." }, { status: 400 });
	}
}
var Route$7 = createFileRoute("/api/billing/mpesa/stkpush")({ server: { handlers: { POST: handleStkPush } } });
var inputSchema = object({
	planTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	billingEmail: string().trim().optional()
});
async function handlePaystackInitialize({ request }) {
	const origin = request.headers.get("origin");
	const configuredOrigin = process.env["BETTER_AUTH_URL"];
	if (!origin || origin !== new URL(request.url).origin && (!configuredOrigin || origin !== new URL(configuredOrigin).origin)) return Response.json({ error: "Cross-site billing requests are not allowed." }, { status: 403 });
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return Response.json({ error: "Sign in to manage billing." }, { status: 401 });
	try {
		const data = inputSchema.parse(await request.json());
		const result = await startBillingCheckoutForUser({
			planTier: data.planTier,
			provider: "paystack",
			...data.billingEmail !== void 0 ? { billingEmail: data.billingEmail } : {}
		}, {
			userId: session.user.id,
			workerEmail: session.user.email
		});
		return Response.json(result);
	} catch (error) {
		return Response.json({ error: error instanceof Error ? error.message : "Could not start card checkout." }, { status: 400 });
	}
}
var Route$6 = createFileRoute("/api/billing/paystack/initialize")({ server: { handlers: { POST: handlePaystackInitialize } } });
function hashLogbookReleaseToken(token) {
	return createHash("sha256").update(token).digest();
}
function hmac(otpId, otp) {
	const secret = process.env["BETTER_AUTH_SECRET"];
	if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured.");
	return createHmac("sha256", secret).update(`${otpId}:${otp}`).digest();
}
function hashLogbookOtp(otpId, otp) {
	return hmac(otpId, otp);
}
function matchesLogbookOtp(otpId, otp, storedHash) {
	const expectedHash = hmac(otpId, otp);
	const stored = Buffer.from(storedHash);
	return stored.length === expectedHash.length && timingSafeEqual(stored, expectedHash);
}
var tokenPattern$1 = /^[a-f0-9]{64}$/i;
async function downloadBuyerLogbook({ params }) {
	if (!tokenPattern$1.test(params.token)) return Response.json({ error: "Handover link not found or expired." }, { status: 404 });
	try {
		const result = await withRailwayTransaction({}, async (transaction) => {
			const tokenHash = hashLogbookReleaseToken(params.token);
			await transaction`
        select set_config('app.logbook_release_token_hash', ${tokenHash.toString("hex")}, true)
      `;
			const [release] = await transaction`
        select r.id, r.yard_id, r.sale_id, c.logbook_file_url
        from logbook_release_otps r
        join vehicle_sales vs on vs.id = r.sale_id and vs.yard_id = r.yard_id
        join cars c on c.id = vs.car_id and c.dealer_id = vs.yard_id
        where r.token_hash = ${tokenHash}
          and vs.logbook_release_token = ${tokenHash.toString("hex")}
          and r.verified_at is not null and r.expires_at > now()
          and r.downloaded_at is null
        order by r.created_at desc limit 1 for update of r
      `;
			if (!release?.logbook_file_url) return null;
			const fileId = logbookFileIdFromUrl(release.logbook_file_url);
			if (!fileId) return null;
			const [file] = await transaction`
        select content_type, data from private_logbook_files
        where id = ${fileId} and yard_id = ${release.yard_id}
      `;
			if (!file) return null;
			const [consumed] = await transaction`
        update logbook_release_otps set downloaded_at = now()
        where id = ${release.id} and downloaded_at is null
          and verified_at is not null and expires_at > now()
        returning id
      `;
			return consumed ? {
				file,
				saleId: release.sale_id
			} : null;
		});
		if (!result) return Response.json({ error: "Handover link is invalid, expired, or already used." }, { status: 404 });
		const extension = result.file.content_type === "application/pdf" ? "pdf" : result.file.content_type === "image/jpeg" ? "jpg" : "png";
		return new Response(new Uint8Array(result.file.data), { headers: {
			"content-type": result.file.content_type,
			"content-disposition": `attachment; filename="official-logbook-${result.saleId}.${extension}"`,
			"cache-control": "private, no-store",
			"x-content-type-options": "nosniff"
		} });
	} catch (error) {
		console.error("Could not download buyer logbook", error);
		return Response.json({ error: "Could not download the official logbook." }, { status: 500 });
	}
}
var Route$5 = createFileRoute("/api/handover/$token/logbook")({ server: { handlers: { GET: downloadBuyerLogbook } } });
var tokenPattern = /^[a-f0-9]{64}$/i;
async function verifyBuyerOtp({ request, params }) {
	if (!isSameSitePost(request)) return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
	if (!tokenPattern.test(params.token)) return Response.json({ error: "Handover link not found or expired." }, { status: 404 });
	let code;
	try {
		code = (await request.json()).code;
	} catch {
		return Response.json({ error: "Enter the 6-digit buyer OTP." }, { status: 400 });
	}
	if (typeof code !== "string" || !/^\d{6}$/.test(code)) return Response.json({ error: "Enter a valid 6-digit buyer OTP." }, { status: 400 });
	try {
		const result = await withRailwayTransaction({}, async (transaction) => {
			const tokenHash = hashLogbookReleaseToken(params.token);
			await transaction`
        select set_config('app.logbook_release_token_hash', ${tokenHash.toString("hex")}, true)
      `;
			const [release] = await transaction`
        select r.id, r.otp_hash, r.attempts, r.expires_at <= now() as expired,
          r.buyer_name, d.showroom_name as yard_name, c.brand, c.model, c.year,
          c.chassis_number, c.registration_number, vs.sold_at::text,
          vs.logbook_transfer_status
        from logbook_release_otps r
        join vehicle_sales vs on vs.id = r.sale_id and vs.yard_id = r.yard_id
        join cars c on c.id = vs.car_id and c.dealer_id = vs.yard_id
        join dealers d on d.id = r.yard_id
        where r.token_hash = ${tokenHash}
          and vs.logbook_release_token = ${tokenHash.toString("hex")}
        order by r.created_at desc limit 1 for update of r
      `;
			if (!release || release.expired || release.attempts >= 5) return {
				error: "Handover link or OTP is invalid or expired.",
				status: 400
			};
			if (!matchesLogbookOtp(release.id, code, release.otp_hash)) {
				await transaction`
          update logbook_release_otps set attempts = attempts + 1
          where id = ${release.id} and attempts < 5
        `;
				return {
					error: "Handover link or OTP is invalid or expired.",
					status: 400
				};
			}
			const [verified] = await transaction`
        update logbook_release_otps set verified_at = coalesce(verified_at, now())
        where id = ${release.id} and expires_at > now() and attempts < 5
        returning id
      `;
			if (!verified) return {
				error: "Handover link or OTP is invalid or expired.",
				status: 400
			};
			return { receipt: {
				buyerName: release.buyer_name,
				yardName: release.yard_name,
				vehicle: `${release.year} ${release.brand} ${release.model}`,
				chassisNumber: release.chassis_number || "Not recorded",
				registration: release.registration_number || "Not recorded",
				saleDate: release.sold_at,
				transferStatus: release.logbook_transfer_status
			} };
		});
		if ("error" in result) return Response.json({ error: result.error }, { status: result.status });
		return Response.json(result);
	} catch (error) {
		console.error("Could not verify buyer logbook handover", error);
		return Response.json({ error: "Could not verify the handover OTP." }, { status: 500 });
	}
}
var Route$4 = createFileRoute("/api/handover/$token/verify")({ server: { handlers: { POST: verifyBuyerOtp } } });
function escapeHtml(value) {
	return value.replace(/[&<>"']/g, (character) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[character]);
}
async function sendLogbookOtpEmail(input) {
	const apiKey = process.env["RESEND_API_KEY"];
	if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");
	const rows = [
		["Yard", input.yardName],
		["Vehicle", input.vehicleName],
		["Requested by", `${input.requestedByName} (${input.requestedByEmail})`]
	];
	const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#142d2b"><h1>Logbook download verification</h1><p>A yard worker requested a logbook download. Share this one-time code only with the requester.</p><p style="font-size:30px;font-weight:700;letter-spacing:8px">${escapeHtml(input.otp)}</p><p>This code expires in 10 minutes and can be used once.</p><table>${rows.map(([label, value]) => `<tr><td style="padding:8px;color:#607772">${escapeHtml(label)}</td><td style="padding:8px;font-weight:600">${escapeHtml(value)}</td></tr>`).join("")}</table><p>If you did not expect this request, do not share the code.</p></body></html>`;
	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			from: process.env["RESEND_FROM_EMAIL"] ?? "VroomLink Security <billing@vroomlink.co.ke>",
			to: [input.to],
			subject: `Logbook download OTP · ${input.vehicleName}`,
			html
		})
	});
	if (!response.ok) throw new Error(`Logbook OTP email delivery failed (${response.status}).`);
}
async function sendBuyerLogbookOtpEmail(input) {
	const apiKey = process.env["RESEND_API_KEY"];
	if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");
	const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#142d2b"><h1>Vehicle logbook handover</h1><p>Hello ${escapeHtml(input.buyerName)}, ${escapeHtml(input.yardName)} has shared the official logbook for ${escapeHtml(input.vehicleName)}.</p><p>Open your secure handover link:</p><p><a href="${escapeHtml(input.handoverUrl)}">View vehicle handover</a></p><p>Enter this one-time code to view the handover receipt and download the logbook:</p><p style="font-size:30px;font-weight:700;letter-spacing:8px">${escapeHtml(input.otp)}</p><p>This code expires with the secure link in 24 hours. Do not share it.</p></body></html>`;
	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			from: process.env["RESEND_FROM_EMAIL"] ?? "VroomLink Security <billing@vroomlink.co.ke>",
			to: [input.to],
			subject: `Vehicle logbook handover · ${input.vehicleName}`,
			html
		})
	});
	if (!response.ok) throw new Error(`Buyer logbook OTP email delivery failed (${response.status}).`);
}
function json$2(body, status = 200) {
	return Response.json(body, { status });
}
async function createBuyerRelease({ request, params }) {
	if (!isSameSitePost(request)) return json$2({ error: "Cross-site requests are not allowed." }, 403);
	if (!isUuid(params.id)) return json$2({ error: "Sale not found." }, 404);
	const actor = await getLogbookActor(request);
	if (!actor) return json$2({ error: "Sign in to continue." }, 401);
	let input;
	try {
		input = await request.json();
	} catch {
		return json$2({ error: "Enter buyer details." }, 400);
	}
	const buyerName = typeof input.buyerName === "string" ? input.buyerName.trim() : "";
	const buyerEmail = typeof input.buyerEmail === "string" ? input.buyerEmail.trim() : "";
	const buyerPhone = typeof input.buyerPhone === "string" ? input.buyerPhone.trim() : "";
	if (!buyerName || buyerName.length > 120) return json$2({ error: "Enter a buyer name (maximum 120 characters)." }, 400);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail) || buyerEmail.length > 254) return json$2({ error: "Enter a valid buyer email." }, 400);
	if (buyerPhone.length > 40) return json$2({ error: "Buyer phone must be 40 characters or fewer." }, 400);
	const token = randomBytes(32).toString("hex");
	const tokenHash = hashLogbookReleaseToken(token);
	const tokenHashText = tokenHash.toString("hex");
	const otp = String(randomInt(0, 1e6)).padStart(6, "0");
	const releaseId = randomUUID();
	try {
		const release = await withRailwayTransaction({
			userId: actor.userId,
			workerEmail: actor.email
		}, async (transaction) => {
			const [sale] = await transaction`
          select vs.yard_id, d.showroom_name as yard_name, c.logbook_file_url,
            c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name
          from vehicle_sales vs
          join dealers d on d.id = vs.yard_id
          join cars c on c.id = vs.car_id
          where vs.id = ${params.id}
        `;
			if (!sale || !sale.logbook_file_url) throw new Error("LOGBOOK_NOT_FOUND");
			if (!await assertLogbookWorker(transaction, sale.yard_id, actor.userId)) throw new Error("LOGBOOK_ACCESS_DENIED");
			const [recent] = await transaction`
          select count(*)::integer as count
          from logbook_release_otps
          where yard_id = ${sale.yard_id}
            and sale_id = ${params.id}
            and created_at > now() - interval '15 minutes'
        `;
			if ((recent?.count ?? 0) >= 3) throw new Error("RELEASE_RATE_LIMITED");
			await transaction`
          update logbook_release_otps set expires_at = now()
          where sale_id = ${params.id} and downloaded_at is null
            and expires_at > now()
        `;
			await transaction`
          insert into logbook_release_otps (
            id, yard_id, sale_id, token_hash, otp_hash, buyer_name,
            buyer_email, buyer_phone, expires_at
          ) values (
            ${releaseId}, ${sale.yard_id}, ${params.id}, ${tokenHash},
            ${hashLogbookOtp(releaseId, otp)}, ${buyerName}, ${buyerEmail},
            ${buyerPhone || null}, now() + interval '24 hours'
          )
        `;
			await transaction`
          update vehicle_sales
          set buyer_email = ${buyerEmail}, buyer_phone = ${buyerPhone || null},
            logbook_release_token = ${tokenHashText}
          where id = ${params.id} and yard_id = ${sale.yard_id}
        `;
			return {
				yardName: sale.yard_name,
				vehicleName: sale.vehicle_name
			};
		});
		const handoverUrl = new URL(`/handover/${token}`, request.url).toString();
		try {
			await sendBuyerLogbookOtpEmail({
				to: buyerEmail,
				otp,
				buyerName,
				yardName: release.yardName,
				vehicleName: release.vehicleName,
				handoverUrl
			});
		} catch (error) {
			await withRailwayTransaction({
				userId: actor.userId,
				workerEmail: actor.email
			}, async (transaction) => {
				await transaction`
            update logbook_release_otps set expires_at = now()
            where id = ${releaseId} and downloaded_at is null
          `;
				await transaction`
            update vehicle_sales set logbook_release_token = null
            where id = ${params.id} and logbook_release_token = ${tokenHashText}
          `;
			});
			throw error;
		}
		return json$2({
			handoverUrl,
			message: `Buyer OTP sent to ${buyerEmail}.`
		});
	} catch (error) {
		if (error instanceof Error && error.message === "LOGBOOK_NOT_FOUND") return json$2({ error: "A completed sale with an uploaded logbook is required." }, 404);
		if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED") return json$2({ error: "Owner or manager access is required." }, 403);
		if (error instanceof Error && error.message === "RELEASE_RATE_LIMITED") return json$2({ error: "Too many buyer links. Try again in 15 minutes." }, 429);
		console.error("Could not create buyer logbook release", error);
		return json$2({ error: "Could not create the buyer handover link." }, 500);
	}
}
var Route$3 = createFileRoute("/api/sales/$id/logbook-release")({ server: { handlers: { POST: createBuyerRelease } } });
var statuses = [
	"awaiting_clearance",
	"ready_for_tims",
	"transferred"
];
async function updateTransferStatus({ request, params }) {
	if (!isSameSitePost(request)) return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
	if (!isUuid(params.id)) return Response.json({ error: "Sale not found." }, { status: 404 });
	const actor = await getLogbookActor(request);
	if (!actor) return Response.json({ error: "Sign in to continue." }, { status: 401 });
	let status;
	try {
		status = (await request.json()).status;
	} catch {
		return Response.json({ error: "Choose a valid transfer status." }, { status: 400 });
	}
	if (!statuses.includes(status)) return Response.json({ error: "Choose a valid transfer status." }, { status: 400 });
	try {
		if (!await withRailwayTransaction({
			userId: actor.userId,
			workerEmail: actor.email
		}, async (transaction) => {
			const [sale] = await transaction`
          select yard_id from vehicle_sales where id = ${params.id}
        `;
			if (!sale) return false;
			if (!await assertLogbookWorker(transaction, sale.yard_id, actor.userId)) throw new Error("LOGBOOK_ACCESS_DENIED");
			const [row] = await transaction`
          update vehicle_sales
          set logbook_transfer_status = ${status}
          where id = ${params.id} and yard_id = ${sale.yard_id}
          returning id
        `;
			return Boolean(row);
		})) return Response.json({ error: "Sale not found." }, { status: 404 });
		return Response.json({ message: "Transfer status updated." });
	} catch (error) {
		if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED") return Response.json({ error: "Owner or manager access is required." }, { status: 403 });
		console.error("Could not update logbook transfer status", error);
		return Response.json({ error: "Could not update transfer status." }, { status: 500 });
	}
}
var Route$2 = createFileRoute("/api/sales/$id/logbook-transfer")({ server: { handlers: { PATCH: updateTransferStatus } } });
function json$1(body, status) {
	return Response.json(body, { status });
}
async function requestLogbookOtp({ request, params }) {
	if (!isSameSitePost(request)) return json$1({ error: "Cross-site requests are not allowed." }, 403);
	if (!isUuid(params.id)) return json$1({ error: "Vehicle not found." }, 404);
	const actor = await getLogbookActor(request);
	if (!actor) return json$1({ error: "Sign in with an owner or manager account to continue." }, 401);
	let actionType = "original_download";
	try {
		if ((await request.json()).actionType === "verification_copy") actionType = "verification_copy";
	} catch {}
	const otp = String(randomInt(0, 1e6)).padStart(6, "0");
	const otpId = randomUUID();
	try {
		const requestDetails = await withRailwayTransaction({
			userId: actor.userId,
			workerEmail: actor.email
		}, async (transaction) => {
			const [vehicle] = await transaction`
          select c.dealer_id as yard_id, d.showroom_name as yard_name,
            c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name,
            c.logbook_file_url, owner.email as owner_email
          from cars c
          join dealers d on d.id = c.dealer_id
          join lateral (
            select w.email
            from workers w
            where w.dealer_id = c.dealer_id
              and w.workspace_role = 'OWNER'
              and w.is_active
            order by w.created_at asc
            limit 1
          ) owner on true
          where c.id = ${params.id} and c.deleted_at is null
        `;
			if (!vehicle || !vehicle.logbook_file_url) throw new Error("LOGBOOK_NOT_FOUND");
			const worker = await assertLogbookWorker(transaction, vehicle.yard_id, actor.userId);
			if (!worker) throw new Error("LOGBOOK_ACCESS_DENIED");
			const [limit] = await transaction`
          select count(*)::integer as count
          from document_otps
          where yard_id = ${vehicle.yard_id}
            and vehicle_id = ${params.id}
            and requested_by_user_id = ${actor.userId}
            and created_at > now() - interval '15 minutes'
        `;
			if ((limit?.count ?? 0) >= 3) throw new Error("OTP_RATE_LIMITED");
			const [otpRow] = await transaction`
          insert into document_otps (
            id, yard_id, vehicle_id, requested_by_user_id, otp_hash, expires_at,
            action_type
          ) values (
            ${otpId}, ${vehicle.yard_id}, ${params.id}, ${actor.userId},
            ${hashLogbookOtp(otpId, otp)},
            now() + interval '10 minutes', ${actionType}
          )
          returning id
        `;
			if (!otpRow) throw new Error("Could not create an OTP.");
			return {
				otpId: otpRow.id,
				yardName: vehicle.yard_name,
				vehicleName: vehicle.vehicle_name,
				ownerEmail: vehicle.owner_email,
				requestedByName: worker.full_name,
				requestedByEmail: worker.email
			};
		});
		try {
			await sendLogbookOtpEmail({
				to: requestDetails.ownerEmail,
				otp,
				yardName: requestDetails.yardName,
				vehicleName: requestDetails.vehicleName,
				requestedByName: requestDetails.requestedByName,
				requestedByEmail: requestDetails.requestedByEmail
			});
		} catch (error) {
			await withRailwayTransaction({
				userId: actor.userId,
				workerEmail: actor.email
			}, async (transaction) => {
				await transaction`
            update document_otps set expires_at = now()
            where id = ${requestDetails.otpId} and used_at is null
          `;
			});
			throw error;
		}
		return json$1({ message: "A one-time code was emailed to the yard owner." }, 200);
	} catch (error) {
		if (error instanceof Error && error.message === "LOGBOOK_NOT_FOUND") return json$1({ error: "Vehicle logbook not found." }, 404);
		if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED") return json$1({ error: "Owner or manager access to this yard is required." }, 403);
		if (error instanceof Error && error.message === "OTP_RATE_LIMITED") return json$1({ error: "Too many OTP requests. Try again in 15 minutes." }, 429);
		console.error("Could not request logbook OTP", error);
		return json$1({ error: "Could not email a logbook verification code." }, 500);
	}
}
var Route$1 = createFileRoute("/api/vehicles/$id/logbook/request-otp")({ server: { handlers: { POST: requestLogbookOtp } } });
function json(body, status) {
	return Response.json(body, { status });
}
async function verifyLogbookOtp({ request, params }) {
	if (!isSameSitePost(request)) return json({ error: "Cross-site requests are not allowed." }, 403);
	if (!isUuid(params.id)) return json({ error: "Vehicle not found." }, 404);
	const actor = await getLogbookActor(request);
	if (!actor) return json({ error: "Sign in with an owner or manager account to continue." }, 401);
	let code;
	try {
		code = (await request.json()).code;
	} catch {
		return json({ error: "Enter the 6-digit owner OTP." }, 400);
	}
	if (typeof code !== "string" || !/^\d{6}$/.test(code)) return json({ error: "Enter a valid 6-digit owner OTP." }, 400);
	try {
		const result = await withRailwayTransaction({
			userId: actor.userId,
			workerEmail: actor.email
		}, async (transaction) => {
			const [vehicle] = await transaction`
          select dealer_id as yard_id, logbook_file_url
          from cars where id = ${params.id} and deleted_at is null
        `;
			if (!vehicle?.logbook_file_url) return {
				error: "Vehicle logbook not found.",
				status: 404
			};
			if (!await assertLogbookWorker(transaction, vehicle.yard_id, actor.userId)) return {
				error: "Owner or manager access to this yard is required.",
				status: 403
			};
			const fileId = logbookFileIdFromUrl(vehicle.logbook_file_url);
			if (!fileId) return {
				error: "Vehicle logbook not found.",
				status: 404
			};
			const [file] = await transaction`
          select content_type, data from private_logbook_files
          where id = ${fileId} and yard_id = ${vehicle.yard_id}
        `;
			if (!file) return {
				error: "Vehicle logbook not found.",
				status: 404
			};
			const [otp] = await transaction`
          select id, otp_hash, attempts, expires_at <= now() as expired
          from document_otps
          where vehicle_id = ${params.id}
            and yard_id = ${vehicle.yard_id}
            and requested_by_user_id = ${actor.userId}
            and used_at is null
          order by created_at desc
          limit 1
          for update
        `;
			if (!otp || otp.expired || otp.attempts >= 5) return {
				error: "The OTP is invalid or expired. Request a new code.",
				status: 400
			};
			if (!matchesLogbookOtp(otp.id, code, otp.otp_hash)) {
				await transaction`
            update document_otps set attempts = attempts + 1
            where id = ${otp.id} and attempts < 5
          `;
				return {
					error: "The OTP is invalid or expired. Request a new code.",
					status: 400
				};
			}
			const [consumed] = await transaction`
          update document_otps
          set used_at = now()
          where id = ${otp.id}
            and used_at is null
            and expires_at > now()
            and attempts < 5
          returning id
        `;
			if (!consumed) return {
				error: "The OTP is invalid or expired. Request a new code.",
				status: 400
			};
			return {
				file,
				vehicleId: params.id
			};
		});
		if ("error" in result) return json({ error: result.error }, result.status ?? 400);
		const extension = result.file.content_type === "application/pdf" ? "pdf" : result.file.content_type === "image/jpeg" ? "jpg" : "png";
		return new Response(new Uint8Array(result.file.data), { headers: {
			"content-type": result.file.content_type,
			"content-disposition": `attachment; filename="vehicle-logbook-${result.vehicleId}.${extension}"`,
			"cache-control": "private, no-store",
			"x-content-type-options": "nosniff"
		} });
	} catch (error) {
		console.error("Could not verify logbook OTP", error);
		return json({ error: "Could not verify the logbook OTP." }, 500);
	}
}
var Route = createFileRoute("/api/vehicles/$id/logbook/verify-otp")({ server: { handlers: { POST: verifyLogbookOtp } } });
var IndexRoute = Route$21.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$22
});
var BrokerRoute = Route$1$27.update({
	id: "/broker",
	path: "/broker",
	getParentRoute: () => Route$22
});
var DealerRoute = Route$24.update({
	id: "/dealer",
	path: "/dealer",
	getParentRoute: () => Route$22
});
var DeveloperRoute = Route$25.update({
	id: "/developer",
	path: "/developer",
	getParentRoute: () => Route$22
});
var ManagerRoute = Route$20.update({
	id: "/manager",
	path: "/manager",
	getParentRoute: () => Route$22
});
var OwnerRoute = Route$19.update({
	id: "/owner",
	path: "/owner",
	getParentRoute: () => Route$22
});
var SalesRoute = Route$18.update({
	id: "/sales",
	path: "/sales",
	getParentRoute: () => Route$22
});
var SalespersonRoute = Route$17.update({
	id: "/salesperson",
	path: "/salesperson",
	getParentRoute: () => Route$22
});
var ApiLogbooksRoute = Route$16.update({
	id: "/api/logbooks",
	path: "/api/logbooks",
	getParentRoute: () => Route$22
});
var ApiVehicleImagesRoute = Route$15.update({
	id: "/api/vehicle-images",
	path: "/api/vehicle-images",
	getParentRoute: () => Route$22
});
var ApiYardLogoRoute = Route$14.update({
	id: "/api/yard-logo",
	path: "/api/yard-logo",
	getParentRoute: () => Route$22
});
var CarsIdRoute = Route$23.update({
	id: "/cars/$id",
	path: "/cars/$id",
	getParentRoute: () => Route$22
});
var HandoverTokenRoute = Route$26.update({
	id: "/handover/$token",
	path: "/handover/$token",
	getParentRoute: () => Route$22
});
var YSlugRoute = Route$13.update({
	id: "/y/$slug",
	path: "/y/$slug",
	getParentRoute: () => Route$22
});
var YardSlugRoute = Route$27.update({
	id: "/yard/$slug",
	path: "/yard/$slug",
	getParentRoute: () => Route$22
});
var ApiAuthSplatRoute = Route$12.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$22
});
var ApiLogbooksIdRoute = Route$11.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiLogbooksRoute
});
var ApiVehicleImagesIdRoute = Route$10.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiVehicleImagesRoute
});
var ApiWebhooksMpesaRoute = Route$9.update({
	id: "/api/webhooks/mpesa",
	path: "/api/webhooks/mpesa",
	getParentRoute: () => Route$22
});
var ApiWebhooksPaystackRoute = Route$8.update({
	id: "/api/webhooks/paystack",
	path: "/api/webhooks/paystack",
	getParentRoute: () => Route$22
});
var YSlugIndexRoute = Route$29.update({
	id: "/",
	path: "/",
	getParentRoute: () => YSlugRoute
});
var YSlugRoleRoute = Route$28.update({
	id: "/$role",
	path: "/$role",
	getParentRoute: () => YSlugRoute
});
var ApiBillingMpesaStkpushRoute = Route$7.update({
	id: "/api/billing/mpesa/stkpush",
	path: "/api/billing/mpesa/stkpush",
	getParentRoute: () => Route$22
});
var ApiBillingPaystackInitializeRoute = Route$6.update({
	id: "/api/billing/paystack/initialize",
	path: "/api/billing/paystack/initialize",
	getParentRoute: () => Route$22
});
var ApiHandoverTokenLogbookRoute = Route$5.update({
	id: "/api/handover/$token/logbook",
	path: "/api/handover/$token/logbook",
	getParentRoute: () => Route$22
});
var ApiHandoverTokenVerifyRoute = Route$4.update({
	id: "/api/handover/$token/verify",
	path: "/api/handover/$token/verify",
	getParentRoute: () => Route$22
});
var ApiSalesIdLogbookReleaseRoute = Route$3.update({
	id: "/api/sales/$id/logbook-release",
	path: "/api/sales/$id/logbook-release",
	getParentRoute: () => Route$22
});
var ApiSalesIdLogbookTransferRoute = Route$2.update({
	id: "/api/sales/$id/logbook-transfer",
	path: "/api/sales/$id/logbook-transfer",
	getParentRoute: () => Route$22
});
var ApiVehiclesIdLogbookRequestOtpRoute = Route$1.update({
	id: "/api/vehicles/$id/logbook/request-otp",
	path: "/api/vehicles/$id/logbook/request-otp",
	getParentRoute: () => Route$22
});
var ApiVehiclesIdLogbookVerifyOtpRoute = Route.update({
	id: "/api/vehicles/$id/logbook/verify-otp",
	path: "/api/vehicles/$id/logbook/verify-otp",
	getParentRoute: () => Route$22
});
var ApiLogbooksRouteChildren = { ApiLogbooksIdRoute };
var ApiLogbooksRouteWithChildren = ApiLogbooksRoute._addFileChildren(ApiLogbooksRouteChildren);
var ApiVehicleImagesRouteChildren = { ApiVehicleImagesIdRoute };
var ApiVehicleImagesRouteWithChildren = ApiVehicleImagesRoute._addFileChildren(ApiVehicleImagesRouteChildren);
var YSlugRouteChildren = {
	YSlugRoleRoute,
	YSlugIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	BrokerRoute,
	DealerRoute,
	DeveloperRoute,
	ManagerRoute,
	OwnerRoute,
	SalesRoute,
	SalespersonRoute,
	ApiLogbooksRoute: ApiLogbooksRouteWithChildren,
	ApiVehicleImagesRoute: ApiVehicleImagesRouteWithChildren,
	ApiYardLogoRoute,
	CarsIdRoute,
	HandoverTokenRoute,
	YSlugRoute: YSlugRoute._addFileChildren(YSlugRouteChildren),
	YardSlugRoute,
	ApiAuthSplatRoute,
	ApiWebhooksMpesaRoute,
	ApiWebhooksPaystackRoute,
	ApiBillingMpesaStkpushRoute,
	ApiBillingPaystackInitializeRoute,
	ApiHandoverTokenLogbookRoute,
	ApiHandoverTokenVerifyRoute,
	ApiSalesIdLogbookReleaseRoute,
	ApiSalesIdLogbookTransferRoute,
	ApiVehiclesIdLogbookRequestOtpRoute,
	ApiVehiclesIdLogbookVerifyOtpRoute
};
var routeTree = Route$22._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
