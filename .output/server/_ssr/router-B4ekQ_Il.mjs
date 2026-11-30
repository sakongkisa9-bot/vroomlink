import { o as __toESM } from "../_runtime.mjs";
import { a as withRailwayTransaction, t as getRailwayClient } from "./railway.server-DFY-jLjs.mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, q as redirect, v as createFileRoute, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string, o as _enum, v as object } from "../_libs/zod.mjs";
import { i as getRailwayAuth } from "./railway-auth-middleware-eoQ2lYby.mjs";
import { a as isPlanTier, i as findPaystackAttempt, n as failBillingAttempt, o as isValidPaystackSignature, r as findMpesaAttempt, s as startBillingCheckoutForUser, t as completeBillingAttempt } from "./billing.server-CHL-s4jC.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { d as changeTemporaryPassword, et as useServerFn, u as authClient } from "./railway-admin.functions-Cb2NK8Ts.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as PortalAuthControl } from "./format-DTlaecQJ.mjs";
import { a as resolveCustomDomainYard, i as getSystemStatus } from "./catalog.functions-CqStkhkf.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as Route$12 } from "./cars._id-9vBJ_Gem.mjs";
import { f as Route$13, h as isVehicleImageContentType, v as vehicleImageIdFromUrl } from "./dealer-BqFm9Rd6.mjs";
import { t as Route$14 } from "./developer-BTKD8Ccv.mjs";
import { n as Route$16, r as Route$1$15 } from "./y._slug._role-BGViOanl.mjs";
import { t as Route$15 } from "./yard._slug-CEHVdQs5.mjs";
import { t as Route$17 } from "./y._slug.index-RWmDjDGU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-B4ekQ_Il.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-A4AyVfj0.css";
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "This workspace is private. Sign in with your VroomLink account to continue."
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mt-4 text-sm text-destructive",
					children: "We couldn't verify your sign-in. Please try again."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalAuthControl, {})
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
var Route$11 = createRootRouteWithContext()({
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
		return { systemActive: active };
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
	const { queryClient, systemActive } = Route$11.useRouteContext();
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [isPublicMarketPath ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalAccessGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, { richColors: true })]
	});
}
var $$splitComponentImporter$3 = () => import("./routes-B2pPr2jN.mjs");
var Route$10 = createFileRoute("/")({
	loader: async () => {
		const yard = await resolveCustomDomainYard();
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
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./manager-7Y8ePkmm.mjs");
var Route$9 = createFileRoute("/manager")({
	head: () => ({ meta: [{ title: "Yard Manager Workspace | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./salesperson-CBulcrn7.mjs");
var Route$8 = createFileRoute("/salesperson")({
	head: () => ({ meta: [{ title: "Salesperson Workspace | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
function json(body, status) {
	return Response.json(body, { status });
}
function matchesImageSignature(type, bytes) {
	if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216;
	if (type === "image/png") return bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
	const text = (start, end) => String.fromCharCode(...bytes.slice(start, end));
	return text(0, 4) === "RIFF" && text(8, 12) === "WEBP";
}
function isSameSiteUpload(request) {
	const origin = request.headers.get("origin");
	if (!origin) return false;
	const allowed = /* @__PURE__ */ new Set([new URL(request.url).origin]);
	const configured = process.env["BETTER_AUTH_URL"];
	if (configured) allowed.add(new URL(configured).origin);
	return allowed.has(origin);
}
async function uploadImages({ request }) {
	if (!isSameSiteUpload(request)) return json({ error: "Cross-site uploads are not allowed." }, 403);
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return json({ error: "Sign in to upload vehicle images." }, 401);
	if (session.user.mustChangePassword) return json({ error: "Change your temporary password first." }, 403);
	const files = (await request.formData()).getAll("files").filter((entry) => entry instanceof File);
	if (files.length === 0 || files.length > 12) return json({ error: `Upload between 1 and 12 images.` }, 400);
	const prepared = [];
	for (const file of files) {
		if (!isVehicleImageContentType(file.type) || file.size > 10485760) return json({ error: `${file.name} must be JPEG, PNG, or WebP and at most 10 MB.` }, 400);
		const bytes = Buffer.from(await file.arrayBuffer());
		if (!matchesImageSignature(file.type, bytes)) return json({ error: `${file.name} is not a valid ${file.type} image.` }, 400);
		prepared.push({
			type: file.type,
			bytes
		});
	}
	try {
		return json({ urls: (await withRailwayTransaction({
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
		if (error instanceof Error && error.message === "NO_YARD_ACCESS") return json({ error: "Your account is not an active yard worker." }, 403);
		console.error("Vehicle image upload failed", error);
		return json({ error: "Could not store vehicle images." }, 500);
	}
}
var Route$7 = createFileRoute("/api/vehicle-images")({ server: { handlers: { POST: uploadImages } } });
var $$splitComponentImporter = () => import("./y._slug-Del6hjaF.mjs");
var Route$6 = createFileRoute("/y/$slug")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
async function handleAuthRequest({ request }) {
	if (new URL(request.url).pathname === "/api/auth/sign-up/email") return Response.json({ message: "Sign in with Google before adding an email password." }, { status: 403 });
	return getRailwayAuth().handler(request);
}
var Route$5 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: handleAuthRequest,
	POST: handleAuthRequest
} } });
var Route$4 = createFileRoute("/api/vehicle-images/$id")({ server: { handlers: { GET: async ({ params }) => {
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
var Route$3 = createFileRoute("/api/webhooks/mpesa")({ server: { handlers: { POST: handleMpesaCallback } } });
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
var Route$2 = createFileRoute("/api/webhooks/paystack")({ server: { handlers: { POST: handlePaystackWebhook } } });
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
var Route$1 = createFileRoute("/api/billing/mpesa/stkpush")({ server: { handlers: { POST: handleStkPush } } });
var inputSchema = object({ planTier: _enum([
	"growth",
	"pro",
	"enterprise"
]) });
async function handlePaystackInitialize({ request }) {
	const origin = request.headers.get("origin");
	const configuredOrigin = process.env["BETTER_AUTH_URL"];
	if (!origin || origin !== new URL(request.url).origin && (!configuredOrigin || origin !== new URL(configuredOrigin).origin)) return Response.json({ error: "Cross-site billing requests are not allowed." }, { status: 403 });
	const session = await getRailwayAuth().api.getSession({ headers: request.headers });
	if (!session) return Response.json({ error: "Sign in to manage billing." }, { status: 401 });
	try {
		const data = inputSchema.parse(await request.json());
		const result = await startBillingCheckoutForUser({
			...data,
			provider: "paystack"
		}, {
			userId: session.user.id,
			workerEmail: session.user.email
		});
		return Response.json(result);
	} catch (error) {
		return Response.json({ error: error instanceof Error ? error.message : "Could not start card checkout." }, { status: 400 });
	}
}
var Route = createFileRoute("/api/billing/paystack/initialize")({ server: { handlers: { POST: handlePaystackInitialize } } });
var IndexRoute = Route$10.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$11
});
var BrokerRoute = Route$1$15.update({
	id: "/broker",
	path: "/broker",
	getParentRoute: () => Route$11
});
var DealerRoute = Route$13.update({
	id: "/dealer",
	path: "/dealer",
	getParentRoute: () => Route$11
});
var DeveloperRoute = Route$14.update({
	id: "/developer",
	path: "/developer",
	getParentRoute: () => Route$11
});
var ManagerRoute = Route$9.update({
	id: "/manager",
	path: "/manager",
	getParentRoute: () => Route$11
});
var SalespersonRoute = Route$8.update({
	id: "/salesperson",
	path: "/salesperson",
	getParentRoute: () => Route$11
});
var ApiVehicleImagesRoute = Route$7.update({
	id: "/api/vehicle-images",
	path: "/api/vehicle-images",
	getParentRoute: () => Route$11
});
var CarsIdRoute = Route$12.update({
	id: "/cars/$id",
	path: "/cars/$id",
	getParentRoute: () => Route$11
});
var YSlugRoute = Route$6.update({
	id: "/y/$slug",
	path: "/y/$slug",
	getParentRoute: () => Route$11
});
var YardSlugRoute = Route$15.update({
	id: "/yard/$slug",
	path: "/yard/$slug",
	getParentRoute: () => Route$11
});
var ApiAuthSplatRoute = Route$5.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$11
});
var ApiVehicleImagesIdRoute = Route$4.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiVehicleImagesRoute
});
var ApiWebhooksMpesaRoute = Route$3.update({
	id: "/api/webhooks/mpesa",
	path: "/api/webhooks/mpesa",
	getParentRoute: () => Route$11
});
var ApiWebhooksPaystackRoute = Route$2.update({
	id: "/api/webhooks/paystack",
	path: "/api/webhooks/paystack",
	getParentRoute: () => Route$11
});
var YSlugIndexRoute = Route$17.update({
	id: "/",
	path: "/",
	getParentRoute: () => YSlugRoute
});
var YSlugRoleRoute = Route$16.update({
	id: "/$role",
	path: "/$role",
	getParentRoute: () => YSlugRoute
});
var ApiBillingMpesaStkpushRoute = Route$1.update({
	id: "/api/billing/mpesa/stkpush",
	path: "/api/billing/mpesa/stkpush",
	getParentRoute: () => Route$11
});
var ApiBillingPaystackInitializeRoute = Route.update({
	id: "/api/billing/paystack/initialize",
	path: "/api/billing/paystack/initialize",
	getParentRoute: () => Route$11
});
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
	SalespersonRoute,
	ApiVehicleImagesRoute: ApiVehicleImagesRouteWithChildren,
	CarsIdRoute,
	YSlugRoute: YSlugRoute._addFileChildren(YSlugRouteChildren),
	YardSlugRoute,
	ApiAuthSplatRoute,
	ApiWebhooksMpesaRoute,
	ApiWebhooksPaystackRoute,
	ApiBillingMpesaStkpushRoute,
	ApiBillingPaystackInitializeRoute
};
var routeTree = Route$11._addFileChildren(rootRouteChildren)._addFileTypes();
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
