import { o as __toESM } from "../_runtime.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Route } from "./handover._token-C2srPIE6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/handover._token-D2g_8mBA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var transferLabels = {
	awaiting_clearance: "Awaiting Full Clearance",
	ready_for_tims: "Ready for NTSA Transfer",
	transferred: "Transferred on TIMS"
};
function HandoverPage() {
	const { token } = Route.useParams();
	const [code, setCode] = (0, import_react.useState)("");
	const [receipt, setReceipt] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [downloaded, setDownloaded] = (0, import_react.useState)(false);
	async function verify(event) {
		event.preventDefault();
		setBusy(true);
		setError("");
		try {
			const response = await fetch(`/api/handover/${token}/verify`, {
				method: "POST",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ code })
			});
			const payload = await response.json();
			if (!response.ok || !payload.receipt) throw new Error(payload.error ?? "Could not verify this handover.");
			setReceipt(payload.receipt);
		} catch (verifyError) {
			setError(verifyError instanceof Error ? verifyError.message : "Could not verify this handover.");
		} finally {
			setBusy(false);
		}
	}
	async function downloadLogbook() {
		setBusy(true);
		setError("");
		try {
			const response = await fetch(`/api/handover/${token}/logbook`, { credentials: "same-origin" });
			if (!response.ok) {
				const payload = await response.json().catch(() => null);
				throw new Error(payload?.error ?? "Could not download the logbook.");
			}
			const blob = await response.blob();
			const extension = blob.type === "application/pdf" ? "pdf" : blob.type === "image/jpeg" ? "jpg" : "png";
			const objectUrl = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = objectUrl;
			link.download = `official-logbook.${extension}`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1e3);
			setDownloaded(true);
		} catch (downloadError) {
			setError(downloadError instanceof Error ? downloadError.message : "Could not download the logbook.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen bg-muted/40 px-4 py-10 sm:py-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mb-6 border-b border-primary/30 pb-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[0.16em] text-primary",
							children: "Vehicle handover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 text-2xl font-bold",
							children: "Official logbook release"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: "Enter the six-digit code sent to your email to view your receipt and access the logbook."
						})
					]
				}),
				!receipt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void verify(event),
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-2 text-sm font-medium",
							children: ["Buyer OTP", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								inputMode: "numeric",
								autoComplete: "one-time-code",
								pattern: "[0-9]{6}",
								minLength: 6,
								maxLength: 6,
								required: true,
								value: code,
								onChange: (event) => setCode(event.currentTarget.value.replace(/\D/g, "").slice(0, 6)),
								className: "h-12 w-full rounded-md border bg-background px-3 text-center text-xl tracking-[0.5em]"
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-sm text-destructive",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy || code.length !== 6,
							className: "h-11 w-full rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
							children: busy ? "Verifying…" : "Verify and view handover"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "receipt-title",
					className: "border bg-background p-5 sm:p-7",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4 border-b pb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold uppercase tracking-[0.14em] text-primary",
								children: receipt.yardName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "receipt-title",
								className: "mt-1 text-xl font-bold",
								children: "Vehicle & Logbook Handover Receipt"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary",
								children: transferLabels[receipt.transferStatus]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "grid gap-x-6 gap-y-4 py-5 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Buyer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 font-semibold",
									children: receipt.buyerName
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Vehicle"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 font-semibold",
									children: receipt.vehicle
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Registration"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 font-semibold",
									children: receipt.registration
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Chassis"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 break-all font-semibold",
									children: receipt.chassisNumber
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Sale date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 font-semibold",
									children: new Date(receipt.saleDate).toLocaleDateString("en-KE")
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t pt-5",
							children: [error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "mb-3 text-sm text-destructive",
								children: error
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void downloadLogbook(),
								disabled: busy || downloaded,
								className: "h-11 w-full rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
								children: downloaded ? "Official logbook downloaded" : busy ? "Preparing download…" : "Download Official Logbook"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-center text-xs text-muted-foreground",
					children: "This secure handover link expires 24 hours after issue."
				})
			]
		})
	});
}
//#endregion
export { HandoverPage as component };
