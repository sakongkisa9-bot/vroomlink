import { o as __toESM } from "../_runtime.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as DialogContent, c as DialogHeader, i as Dialog, l as DialogTitle, o as DialogDescription } from "./railway-admin.functions-CsYvavnh.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as QRCodeSVG } from "../_libs/qrcode.react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/YardQrCodeButton-DqX-ViHh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function YardQrCodeButton({ yardName, slug }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [origin, setOrigin] = (0, import_react.useState)("");
	const codeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => setOrigin(window.location.origin), []);
	const marketplaceUrl = origin ? `${origin}/y/${encodeURIComponent(slug)}` : "";
	function downloadQrCode() {
		const svg = codeRef.current?.querySelector("svg");
		if (!svg) {
			toast.error("The yard QR code is not ready to download.");
			return;
		}
		const source = new XMLSerializer().serializeToString(svg);
		const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
		const downloadUrl = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = downloadUrl;
		link.download = `${slug}-marketplace-qr.svg`;
		document.body.append(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1e3);
	}
	async function copyMarketplaceLink() {
		try {
			await navigator.clipboard.writeText(marketplaceUrl);
			toast.success("Yard marketplace link copied.");
		} catch (error) {
			console.error("Could not copy yard marketplace link", error);
			toast.error("Clipboard access is unavailable in this browser.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => setOpen(true),
		className: "h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-accent",
		children: "Yard QR code"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [yardName, " marketplace QR code"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Scan this code to open this yard's own public marketplace." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: codeRef,
						className: "flex min-h-[288px] min-w-[288px] items-center justify-center rounded-xl border bg-white p-4",
						children: marketplaceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
							value: marketplaceUrl,
							size: 256,
							level: "M",
							includeMargin: true
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted-foreground",
							children: "Preparing QR code…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-full break-all text-center text-sm text-muted-foreground",
						children: marketplaceUrl
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void copyMarketplaceLink(),
							className: "h-10 rounded-lg border px-4 text-sm font-semibold",
							children: "Copy marketplace link"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: downloadQrCode,
							className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground",
							children: "Download QR (SVG)"
						})]
					})
				]
			})]
		})
	})] });
}
//#endregion
export { YardQrCodeButton as t };
