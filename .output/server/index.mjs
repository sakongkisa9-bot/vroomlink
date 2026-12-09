globalThis.__nitro_main__ = import.meta.url;
import { n as serve, t as NodeResponse } from "./_libs/srvx.mjs";
import { i as toEventHandler, n as defineHandler, o as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"4f95-3RXc3p2mhEAs1WBwaIvE0Y0uu0Y\"",
		"mtime": "2026-10-29T09:13:49.726Z",
		"size": 20373,
		"path": "../public/favicon.ico"
	},
	"/icon-192.png": {
		"type": "image/png",
		"etag": "\"39f-ukfPnq0oRNSe+CmKU7iVaXpcQzw\"",
		"mtime": "2026-11-06T14:32:32.077Z",
		"size": 927,
		"path": "../public/icon-192.png"
	},
	"/icon-512.png": {
		"type": "image/png",
		"etag": "\"991-O2RQvxIHjscdsd140I443clxPwk\"",
		"mtime": "2026-11-06T14:32:32.144Z",
		"size": 2449,
		"path": "../public/icon-512.png"
	},
	"/icon.svg": {
		"type": "image/svg+xml",
		"etag": "\"fd-+RMkG1NSDJ+K/UFUQjjdSHVVit8\"",
		"mtime": "2026-11-06T14:31:49.051Z",
		"size": 253,
		"path": "../public/icon.svg"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"26e-Fi/7zAt4pe9Hx0DSNPVWf5CXmrs\"",
		"mtime": "2026-11-06T14:42:32.048Z",
		"size": 622,
		"path": "../public/manifest.webmanifest"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-10-29T09:13:58.427Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/sw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-dGDBOKX+o32Za/gTGejaYYF400o\"",
		"mtime": "2026-11-06T14:42:32.015Z",
		"size": 320,
		"path": "../public/sw.js"
	},
	"/cars/cx5.jpg": {
		"type": "image/jpeg",
		"etag": "\"241c1-rcWto33hmGpwTgGUrTiklTvL4PY\"",
		"mtime": "2026-10-29T09:14:58.798Z",
		"size": 147905,
		"path": "../public/cars/cx5.jpg"
	},
	"/cars/forester.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a879-aWp54QtB4+OiKFHsOkbPO2Vn4CE\"",
		"mtime": "2026-10-29T09:15:05.350Z",
		"size": 174201,
		"path": "../public/cars/forester.jpg"
	},
	"/cars/harrier.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a27e-2CMrYJK4EFEm02oXkR9emhEkuQ4\"",
		"mtime": "2026-10-29T09:15:13.431Z",
		"size": 172670,
		"path": "../public/cars/harrier.jpg"
	},
	"/cars/interior.jpg": {
		"type": "image/jpeg",
		"etag": "\"20a2b-oKPEOgg6NEE1ZPSzm2rRfDXe9TU\"",
		"mtime": "2026-10-29T09:15:21.289Z",
		"size": 133675,
		"path": "../public/cars/interior.jpg"
	},
	"/cars/prado.jpg": {
		"type": "image/jpeg",
		"etag": "\"2f28e-/gGYBRxLQXws8m/gSpCzRN2qLd8\"",
		"mtime": "2026-10-29T09:15:33.655Z",
		"size": 193166,
		"path": "../public/cars/prado.jpg"
	},
	"/assets/broker-BFwFCKgZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"512b-PMP/OtZQh/dopasWL5ugSJ3FjVQ\"",
		"mtime": "2026-12-08T15:21:29.223Z",
		"size": 20779,
		"path": "../public/assets/broker-BFwFCKgZ.js"
	},
	"/assets/cars._id-DfaTbZa3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"170-SRMXhIvREAC2xzm6drr7nuOQ5YA\"",
		"mtime": "2026-12-08T15:21:29.224Z",
		"size": 368,
		"path": "../public/assets/cars._id-DfaTbZa3.js"
	},
	"/assets/cars._id-eT6WLUY2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ad7-tr6GggSUlPRSHAdGE8JC+WlULx0\"",
		"mtime": "2026-12-08T15:21:29.225Z",
		"size": 15063,
		"path": "../public/assets/cars._id-eT6WLUY2.js"
	},
	"/assets/dealer-DNkyq3LH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e121-sJQLio7VqKa0EIA4g1+5heoUbuQ\"",
		"mtime": "2026-12-08T15:21:29.226Z",
		"size": 57633,
		"path": "../public/assets/dealer-DNkyq3LH.js"
	},
	"/assets/developer-BN7Yg-Zd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f1f-LUVvza8MUCOJj5r6BrFlTHoortE\"",
		"mtime": "2026-12-08T15:21:29.229Z",
		"size": 28447,
		"path": "../public/assets/developer-BN7Yg-Zd.js"
	},
	"/assets/es-CvFdOdz5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"66885-bKT+r6MYOou58oeDoW1OzaSnmzE\"",
		"mtime": "2026-12-08T15:21:29.230Z",
		"size": 419973,
		"path": "../public/assets/es-CvFdOdz5.js"
	},
	"/assets/format-gfA7nrA0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e77-ZTACE4ysKXrBIGmivJCMxUUQYUI\"",
		"mtime": "2026-12-08T15:21:29.234Z",
		"size": 11895,
		"path": "../public/assets/format-gfA7nrA0.js"
	},
	"/assets/index-Clsleoaq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7ba55-VwQonJtgUAaYxM7MapFpUVScQCo\"",
		"mtime": "2026-12-08T15:21:29.220Z",
		"size": 506453,
		"path": "../public/assets/index-Clsleoaq.js"
	},
	"/assets/handover._token-nLaJW_av.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13f0-VPEsrp+cBjwuSwc8Ou1bvtcv5x4\"",
		"mtime": "2026-12-08T15:21:29.235Z",
		"size": 5104,
		"path": "../public/assets/handover._token-nLaJW_av.js"
	},
	"/assets/invariant-CgFvOqN2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c2-OtvVxjJzKVqOT1XQL6Tnz3B8fGk\"",
		"mtime": "2026-12-08T15:21:29.235Z",
		"size": 450,
		"path": "../public/assets/invariant-CgFvOqN2.js"
	},
	"/assets/link-BDvCc2l6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2449-yKVmqo6F1I5+/GeqVqm24F2UqNg\"",
		"mtime": "2026-12-08T15:21:29.236Z",
		"size": 9289,
		"path": "../public/assets/link-BDvCc2l6.js"
	},
	"/assets/manager-Cr8L02IF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6-zkw1JdQlPw2Ty4LobyMIqC3sQ3s\"",
		"mtime": "2026-12-08T15:21:29.237Z",
		"size": 166,
		"path": "../public/assets/manager-Cr8L02IF.js"
	},
	"/assets/matchContext-DfzQvIwN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-XGJ4rLB6GaOPWQTeJlqRSSGERiY\"",
		"mtime": "2026-12-08T15:21:29.238Z",
		"size": 184,
		"path": "../public/assets/matchContext-DfzQvIwN.js"
	},
	"/assets/message-circle-Df6dcJ-8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189-F4AQBLXmkRHRRDLPhQ4CC/3GczQ\"",
		"mtime": "2026-12-08T15:21:29.240Z",
		"size": 393,
		"path": "../public/assets/message-circle-Df6dcJ-8.js"
	},
	"/assets/not-found-i5RsCZif.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"76-Trmr7GZIBZuvfg4uM18tBiRtOXg\"",
		"mtime": "2026-12-08T15:21:29.241Z",
		"size": 118,
		"path": "../public/assets/not-found-i5RsCZif.js"
	},
	"/assets/owner-BQwPfb_E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f-C3rGLNdbN2FPUiNuQ1hiz9X+jlA\"",
		"mtime": "2026-12-08T15:21:29.242Z",
		"size": 159,
		"path": "../public/assets/owner-BQwPfb_E.js"
	},
	"/assets/rolldown-runtime-CbXtAM7H.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24d-+aXgvbJ1Wwcp2A8AXKIBByksYC8\"",
		"mtime": "2026-12-08T15:21:29.243Z",
		"size": 589,
		"path": "../public/assets/rolldown-runtime-CbXtAM7H.js"
	},
	"/assets/railway-admin.functions-DMc7YSUv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d88e-w+apfC6Afpu/d+cLu0YSVrQ9ECI\"",
		"mtime": "2026-12-08T15:21:29.243Z",
		"size": 186510,
		"path": "../public/assets/railway-admin.functions-DMc7YSUv.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-08T15:21:29.243Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-7Y9iDLlg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"753a-L80f+g18bKf+IMEKct3cZSM5ep4\"",
		"mtime": "2026-12-08T15:21:29.243Z",
		"size": 30010,
		"path": "../public/assets/routes-7Y9iDLlg.js"
	},
	"/assets/sales-Cy1CHuzL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56-4VqScdpD+X3miaL2/zqz5RT0zJI\"",
		"mtime": "2026-12-08T15:21:29.243Z",
		"size": 86,
		"path": "../public/assets/sales-Cy1CHuzL.js"
	},
	"/assets/salesperson-Cy1CHuzL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56-4VqScdpD+X3miaL2/zqz5RT0zJI\"",
		"mtime": "2026-12-08T15:21:29.251Z",
		"size": 86,
		"path": "../public/assets/salesperson-Cy1CHuzL.js"
	},
	"/assets/SalespersonWorkspace-pC68jPQ3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e1a-6R76HkKIP83nNM+w70gsS9owGQA\"",
		"mtime": "2026-12-08T15:21:29.221Z",
		"size": 19994,
		"path": "../public/assets/SalespersonWorkspace-pC68jPQ3.js"
	},
	"/assets/schemas-CGs-jWY_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"146aa-LepkAe+rRyyJSuhSIxWnOJP26/Q\"",
		"mtime": "2026-12-08T15:21:29.252Z",
		"size": 83626,
		"path": "../public/assets/schemas-CGs-jWY_.js"
	},
	"/assets/shield-check-BvEt3-3z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-WUbyCm5IiNmHgzpj/Fvcym+o8e4\"",
		"mtime": "2026-12-08T15:21:29.253Z",
		"size": 328,
		"path": "../public/assets/shield-check-BvEt3-3z.js"
	},
	"/assets/StatusBadge-B5JYIUmT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"229-aVjFgVYZphCWw6aePAet0FLOOUI\"",
		"mtime": "2026-12-08T15:21:29.222Z",
		"size": 553,
		"path": "../public/assets/StatusBadge-B5JYIUmT.js"
	},
	"/assets/styles-DBO3ceD-.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1b838-4PH/92YDSsUkcFFM3G8nIrzkf4M\"",
		"mtime": "2026-12-08T15:21:29.279Z",
		"size": 112696,
		"path": "../public/assets/styles-DBO3ceD-.css"
	},
	"/assets/useRouteContext-DbWbeUuY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e6-YIrmoR8viGmXW8EoTNuISCKhF1Q\"",
		"mtime": "2026-12-08T15:21:29.254Z",
		"size": 742,
		"path": "../public/assets/useRouteContext-DbWbeUuY.js"
	},
	"/assets/useRouter-BpZ__uIK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2090-eO2ShovnC9u+Fo2FlJET5MsLKj4\"",
		"mtime": "2026-12-08T15:21:29.255Z",
		"size": 8336,
		"path": "../public/assets/useRouter-BpZ__uIK.js"
	},
	"/assets/useSelector-CyVGt8Eo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"859-riZP141VSEcfct5zzHkFfLJfYuc\"",
		"mtime": "2026-12-08T15:21:29.255Z",
		"size": 2137,
		"path": "../public/assets/useSelector-CyVGt8Eo.js"
	},
	"/assets/y._slug.index-2mtaTZf-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5cba-GLZIBDMh+v2wo0Sh2ieW5nkD7Jk\"",
		"mtime": "2026-12-08T15:21:29.271Z",
		"size": 23738,
		"path": "../public/assets/y._slug.index-2mtaTZf-.js"
	},
	"/assets/y._slug-B3wAORvd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8c-zd6hyW60z0j8JPYZzCEa8Nsnq7E\"",
		"mtime": "2026-12-08T15:21:29.255Z",
		"size": 140,
		"path": "../public/assets/y._slug-B3wAORvd.js"
	},
	"/assets/y._slug.index-DiIiMGjT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ae-scibt+dgZIt8H4zkv99PS40QrH8\"",
		"mtime": "2026-12-08T15:21:29.275Z",
		"size": 430,
		"path": "../public/assets/y._slug.index-DiIiMGjT.js"
	},
	"/assets/y._slug._role-BCkQVydH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"274-jbYiDajGrAKw32HFwD2NrXGtbCo\"",
		"mtime": "2026-12-08T15:21:29.255Z",
		"size": 628,
		"path": "../public/assets/y._slug._role-BCkQVydH.js"
	},
	"/assets/yard._slug-CMGC8sYg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-LTRrQEljZoAxDds3bsBCfQf0l5Q\"",
		"mtime": "2026-12-08T15:21:29.276Z",
		"size": 372,
		"path": "../public/assets/yard._slug-CMGC8sYg.js"
	},
	"/assets/yard._slug-DExwGI49.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b6-K8bTCu3btDh5IAGnKeic7/9FrxU\"",
		"mtime": "2026-12-08T15:21:29.278Z",
		"size": 5302,
		"path": "../public/assets/yard._slug-DExwGI49.js"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_cvzEjq = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_cvzEjq
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
//#endregion
export { node_server_default as default };
