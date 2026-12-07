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
	"/assets/BillingPlans-BlvoFOin.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d93-xv+kSA5qnnsL2W7nzEv5gEbMGCo\"",
		"mtime": "2026-12-07T16:26:48.488Z",
		"size": 3475,
		"path": "../public/assets/BillingPlans-BlvoFOin.js"
	},
	"/cars/prado.jpg": {
		"type": "image/jpeg",
		"etag": "\"2f28e-/gGYBRxLQXws8m/gSpCzRN2qLd8\"",
		"mtime": "2026-10-29T09:15:33.655Z",
		"size": 193166,
		"path": "../public/cars/prado.jpg"
	},
	"/assets/broker-Blv2fviZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5022-v4MBpAVQL/UOrns7HdcV8eWS2Lk\"",
		"mtime": "2026-12-07T16:26:48.491Z",
		"size": 20514,
		"path": "../public/assets/broker-Blv2fviZ.js"
	},
	"/assets/cars._id-BIFfLSGi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3aaa-lel99GBHGtz0FVKHs6hQGd98H70\"",
		"mtime": "2026-12-07T16:26:48.492Z",
		"size": 15018,
		"path": "../public/assets/cars._id-BIFfLSGi.js"
	},
	"/assets/developer-BviBSSGC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"55d1-TK1lwnOd8VrF/1HZoR/sZfeEUfM\"",
		"mtime": "2026-12-07T16:26:48.495Z",
		"size": 21969,
		"path": "../public/assets/developer-BviBSSGC.js"
	},
	"/assets/dealer-D2QvPsqp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c56b-ffRYdZa4B4JhC50X5ZSBW+JBbbE\"",
		"mtime": "2026-12-07T16:26:48.494Z",
		"size": 50539,
		"path": "../public/assets/dealer-D2QvPsqp.js"
	},
	"/assets/cars._id-mkRQHm2g.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"170-MW3V5cxq28CI2Fp1p5OWAJtoBdE\"",
		"mtime": "2026-12-07T16:26:48.493Z",
		"size": 368,
		"path": "../public/assets/cars._id-mkRQHm2g.js"
	},
	"/assets/format-v4tmgU1a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d3e-rRtvnf6qLWlbK73YFMMhRXCIISM\"",
		"mtime": "2026-12-07T16:26:48.496Z",
		"size": 11582,
		"path": "../public/assets/format-v4tmgU1a.js"
	},
	"/assets/link-BU7iyWeQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"241d-wiae0NNAb7+005g/e5EMzjUb4wo\"",
		"mtime": "2026-12-07T16:26:48.497Z",
		"size": 9245,
		"path": "../public/assets/link-BU7iyWeQ.js"
	},
	"/assets/manager-3UP7fwNC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6-8F1qtSWXH8XWyoUAwCij9CNPPlM\"",
		"mtime": "2026-12-07T16:26:48.498Z",
		"size": 166,
		"path": "../public/assets/manager-3UP7fwNC.js"
	},
	"/assets/matchContext-DYO5Yt95.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8c-I7AcOYiT+I2HAGRsGZqG60dBVBc\"",
		"mtime": "2026-12-07T16:26:48.498Z",
		"size": 140,
		"path": "../public/assets/matchContext-DYO5Yt95.js"
	},
	"/assets/message-circle-BvxJPusT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189-KWgbEgg7ro4JleY5rOJUFsmRyzM\"",
		"mtime": "2026-12-07T16:26:48.499Z",
		"size": 393,
		"path": "../public/assets/message-circle-BvxJPusT.js"
	},
	"/assets/not-found-i5RsCZif.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"76-Trmr7GZIBZuvfg4uM18tBiRtOXg\"",
		"mtime": "2026-12-07T16:26:48.500Z",
		"size": 118,
		"path": "../public/assets/not-found-i5RsCZif.js"
	},
	"/assets/index-DYSiJ_ou.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"787a8-Vr+NMQPJkXuhennOcmgCPZX4AoU\"",
		"mtime": "2026-12-07T16:26:48.487Z",
		"size": 493480,
		"path": "../public/assets/index-DYSiJ_ou.js"
	},
	"/assets/owner-dqHAXCR8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f-w6RT6RJiCa11fsMRnZQBbIsSXVs\"",
		"mtime": "2026-12-07T16:26:48.501Z",
		"size": 159,
		"path": "../public/assets/owner-dqHAXCR8.js"
	},
	"/assets/railway-admin.functions-CeZKIKVj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d95b-qenUBhhmTUfZLX2LmG4pdcZffdE\"",
		"mtime": "2026-12-07T16:26:48.503Z",
		"size": 186715,
		"path": "../public/assets/railway-admin.functions-CeZKIKVj.js"
	},
	"/assets/routes-CBHzgxpu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7334-/H/rILNHX6cMoXNvguKNeYpRNtU\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 29492,
		"path": "../public/assets/routes-CBHzgxpu.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/sales-BOi9ZbKn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56-2yKVXI8Ahem253FoDr/Dd/ZPuLw\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 86,
		"path": "../public/assets/sales-BOi9ZbKn.js"
	},
	"/assets/salesperson-BOi9ZbKn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56-2yKVXI8Ahem253FoDr/Dd/ZPuLw\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 86,
		"path": "../public/assets/salesperson-BOi9ZbKn.js"
	},
	"/assets/SalespersonWorkspace-BV4bUpFV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d17-MWgupz1Sftp2kur1SWwLupiwLz8\"",
		"mtime": "2026-12-07T16:26:48.489Z",
		"size": 19735,
		"path": "../public/assets/SalespersonWorkspace-BV4bUpFV.js"
	},
	"/assets/schemas-CGs-jWY_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"146aa-LepkAe+rRyyJSuhSIxWnOJP26/Q\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 83626,
		"path": "../public/assets/schemas-CGs-jWY_.js"
	},
	"/assets/shield-check-CWQVMacs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-cFyLNKyGyboByVizjjLp4402VEQ\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 328,
		"path": "../public/assets/shield-check-CWQVMacs.js"
	},
	"/assets/StatusBadge-BAQTQcIr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"229-iXyz6i1H4ONqg2jgHHh1Jvmgmqo\"",
		"mtime": "2026-12-07T16:26:48.490Z",
		"size": 553,
		"path": "../public/assets/StatusBadge-BAQTQcIr.js"
	},
	"/assets/useRouter-jReI_Skg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"229c-36sVB4uTGvSd1pXko2MAM7Rg04w\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 8860,
		"path": "../public/assets/useRouter-jReI_Skg.js"
	},
	"/assets/styles-Pn4nuAhf.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1b4f3-Tk1L7ENWVc/yaRViceQdda5TtZ0\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 111859,
		"path": "../public/assets/styles-Pn4nuAhf.css"
	},
	"/assets/y._slug.index-BsmCk3UF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5d23-krcGxf8+44rWHSnTPrpRfG1cTxc\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 23843,
		"path": "../public/assets/y._slug.index-BsmCk3UF.js"
	},
	"/assets/useSelector-ClTGh0tt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"832-UJMrWfUCaHN6Hq55gYVhkjg/1HY\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 2098,
		"path": "../public/assets/useSelector-ClTGh0tt.js"
	},
	"/assets/y._slug.index-BtV44tkP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ae-CBaOmqBNlg+MOY79xmWmn7+X3dA\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 430,
		"path": "../public/assets/y._slug.index-BtV44tkP.js"
	},
	"/assets/y._slug-R5AawLFE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8c-WYg/zsnTLLvFlnTz/iaBJLN4NOQ\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 140,
		"path": "../public/assets/y._slug-R5AawLFE.js"
	},
	"/assets/y._slug._role-LtR9svYM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"200-IV4taG9y/aOZUUK32S5JJ15vJSQ\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 512,
		"path": "../public/assets/y._slug._role-LtR9svYM.js"
	},
	"/assets/yard._slug-DaX45mdg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-tZEjObYgO5f3GDmN5pYfck/67Ng\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 372,
		"path": "../public/assets/yard._slug-DaX45mdg.js"
	},
	"/assets/yard._slug-CNAObbHL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148a-jyZjxiSbycfR32CQ7gzWb4puYWs\"",
		"mtime": "2026-12-07T16:26:48.504Z",
		"size": 5258,
		"path": "../public/assets/yard._slug-CNAObbHL.js"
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
