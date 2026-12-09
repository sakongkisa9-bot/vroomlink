import { o as __toESM } from "../_runtime.mjs";
import { C as useRouter, K as isRedirect } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as TSS_SERVER_FUNCTION, l as createServerFn } from "./createServerFn-CRTFl95-.mjs";
import { S as string, _ as number, c as array, d as discriminatedUnion, h as literal, l as boolean, o as _enum, v as object } from "../_libs/zod.mjs";
import { m as toKebabCase, t as capitalizeFirstLetter } from "./dist-BoXOUdsE.mjs";
import { c as requireRailwayAuth, l as requireRailwayAuthAllowingTemporaryPassword, n as defu, o as isPayloadMethod, r as getBaseURL, s as isSafeUrlScheme, t as createFetch } from "./railway-auth-middleware-C3VHnHYc.mjs";
import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-BC3Vcg-s.mjs";
import { t as requireRailwaySystemActiveMiddleware } from "./railway-middleware-WOpgwAq-.mjs";
import { r as normalizeBrand } from "./brand-Bgwfee1J.mjs";
import { D as require_jsx_runtime, O as require_react, d as DialogContent$1, f as DialogDescription$1, h as DialogTitle$1, l as Dialog$1, m as DialogPortal$1, p as DialogOverlay$1, u as DialogClose } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as X } from "../_libs/lucide-react.mjs";
import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as AvatarFallback$1, r as AvatarImage$1, t as Avatar$1 } from "../_libs/radix-ui__react-avatar.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/railway-admin.functions-DLW_YA0Y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var redirectPlugin = {
	id: "redirect",
	name: "Redirect",
	hooks: { onSuccess(context) {
		if (context.data?.url && context.data?.redirect && isSafeUrlScheme(context.data.url)) {
			if (typeof window !== "undefined" && window.location) {
				if (window.location) try {
					window.location.href = context.data.url;
				} catch {}
			}
		}
	} }
};
var JSON_SIGNATURE = /^\s*["[{]|^\s*-?\d{1,16}(\.\d{1,17})?([Ee][+-]?\d+)?\s*$/;
var SPECIAL_VALUES = {
	true: true,
	false: false,
	null: null,
	undefined: void 0,
	nan: NaN,
	infinity: Number.POSITIVE_INFINITY,
	"-infinity": Number.NEGATIVE_INFINITY
};
var ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,7}))?(?:Z|([+-])(\d{2}):(\d{2}))$/;
function isValidDate(date) {
	return date instanceof Date && !isNaN(date.getTime());
}
function parseISODate(value) {
	const match = ISO_DATE_REGEX.exec(value);
	if (!match) return null;
	const [, year, month, day, hour, minute, second, ms, offsetSign, offsetHour, offsetMinute] = match;
	const date = new Date(Date.UTC(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10), parseInt(hour, 10), parseInt(minute, 10), parseInt(second, 10), ms ? parseInt(ms.padEnd(3, "0"), 10) : 0));
	if (offsetSign) {
		const offset = (parseInt(offsetHour, 10) * 60 + parseInt(offsetMinute, 10)) * (offsetSign === "+" ? -1 : 1);
		date.setUTCMinutes(date.getUTCMinutes() + offset);
	}
	return isValidDate(date) ? date : null;
}
function betterJSONParse(value, options = {}) {
	const { strict = false, warnings = false, reviver, parseDates = true } = options;
	if (typeof value !== "string") return value;
	const trimmed = value.trim();
	const lowerValue = trimmed.toLowerCase();
	if (lowerValue.length <= 9 && lowerValue in SPECIAL_VALUES) return SPECIAL_VALUES[lowerValue];
	if (!JSON_SIGNATURE.test(trimmed)) {
		if (strict) throw new SyntaxError("[better-json] Invalid JSON");
		return value;
	}
	try {
		const secureReviver = (key, value) => {
			if (key === "__proto__" || key === "constructor" && value && typeof value === "object" && "prototype" in value) {
				if (strict) throw new Error("[better-json] Potential prototype pollution attempt detected");
				if (warnings) console.warn(`[better-json] Dropping "${key}" key to prevent prototype pollution`);
				return;
			}
			if (parseDates && typeof value === "string") {
				const date = parseISODate(value);
				if (date) return date;
			}
			return reviver ? reviver(key, value) : value;
		};
		return JSON.parse(trimmed, secureReviver);
	} catch (error) {
		if (strict) throw error;
		return value;
	}
}
function parseJSON(value, options = { strict: true }) {
	return betterJSONParse(value, options);
}
var listenerQueue = [];
var lqIndex = 0;
var batchSeen = null;
var QUEUE_ITEMS_PER_LISTENER = 4;
var nanostoresGlobal = globalThis.nanostoresGlobal ||= { epoch: 0 };
var drainQueue = () => {
	let thrown;
	let i;
	while (lqIndex < listenerQueue.length) {
		i = lqIndex;
		lqIndex += QUEUE_ITEMS_PER_LISTENER;
		let pendingStores = batchSeen?.get(listenerQueue[i]);
		if (pendingStores) {
			if (!pendingStores.has(listenerQueue[i + 1])) continue;
			pendingStores.clear();
		}
		try {
			listenerQueue[i](listenerQueue[i + 1].value, listenerQueue[i + 2], listenerQueue[i + 3]);
		} catch (e) {
			thrown = e;
		}
	}
	listenerQueue.length = lqIndex = 0;
	if (thrown) throw thrown;
};
var atom = /* @__NO_SIDE_EFFECTS__ */ (initialValue) => {
	let listeners = [];
	let $atom = {
		eq: Object.is,
		get() {
			if (!$atom.lc) $atom.listen(() => {})();
			return $atom.value;
		},
		init: initialValue,
		lc: 0,
		listen(listener) {
			$atom.lc = listeners.push(listener);
			return () => {
				batchSeen?.get(listener)?.delete($atom);
				for (let i = lqIndex; i < listenerQueue.length;) if (listenerQueue[i] === listener && listenerQueue[i + 1] === $atom) listenerQueue.splice(i, QUEUE_ITEMS_PER_LISTENER);
				else i += QUEUE_ITEMS_PER_LISTENER;
				let index = listeners.indexOf(listener);
				if (~index) {
					listeners.splice(index, 1);
					if (!--$atom.lc) $atom.off();
				}
			};
		},
		notify(oldValue, changedKey) {
			nanostoresGlobal.epoch++;
			let runListenerQueue = !listenerQueue.length && !batchSeen;
			for (let listener of listeners) {
				if (batchSeen) {
					let pendingStores = batchSeen.get(listener);
					if (!pendingStores) batchSeen.set(listener, pendingStores = /* @__PURE__ */ new Set());
					if (pendingStores.has($atom)) continue;
					pendingStores.add($atom);
				}
				listenerQueue.push(listener, $atom, oldValue, batchSeen ? void 0 : changedKey);
			}
			if (runListenerQueue) drainQueue();
		},
		off() {},
		set(newValue) {
			let oldValue = $atom.value;
			if (!$atom.eq(oldValue, newValue)) {
				$atom.value = newValue;
				$atom.notify(oldValue);
			}
		},
		subscribe(listener) {
			let unbind = $atom.listen(listener);
			listener($atom.value);
			return unbind;
		},
		value: initialValue
	};
	return $atom;
};
var SET = 2;
var MOUNT = 5;
var UNMOUNT = 6;
var REVERT_MUTATION = 10;
var on = (object, listener, eventKey, mutateStore) => {
	object.events = object.events || {};
	if (!object.events[eventKey + REVERT_MUTATION]) object.events[eventKey + REVERT_MUTATION] = mutateStore((eventProps) => {
		object.events[eventKey].reduceRight((event, l) => (l(event), event), {
			shared: {},
			...eventProps
		});
	});
	object.events[eventKey] = object.events[eventKey] || [];
	object.events[eventKey].push(listener);
	return () => {
		let currentListeners = object.events[eventKey];
		let index = currentListeners.indexOf(listener);
		if (~index) {
			currentListeners.splice(index, 1);
			if (!currentListeners.length) {
				object.events[eventKey + REVERT_MUTATION]();
				delete object.events[eventKey + REVERT_MUTATION];
			}
		}
	};
};
var onSet = ($store, listener) => on($store, listener, SET, (runListeners) => {
	let originSet = $store.set;
	let originSetKey = $store.setKey;
	if ($store.setKey) $store.setKey = (changed, changedValue) => {
		let isAborted;
		let abort = () => {
			isAborted = true;
		};
		runListeners({
			abort,
			changed,
			newValue: {
				...$store.value,
				[changed]: changedValue
			}
		});
		if (!isAborted) return originSetKey(changed, changedValue);
	};
	$store.set = (newValue) => {
		let isAborted;
		let abort = () => {
			isAborted = true;
		};
		runListeners({
			abort,
			newValue
		});
		if (!isAborted) return originSet(newValue);
	};
	return () => {
		$store.set = originSet;
		$store.setKey = originSetKey;
	};
});
var STORE_UNMOUNT_DELAY = 1e3;
var onMount = ($store, initialize) => {
	let listener = (payload) => {
		let destroy = initialize(payload);
		if (destroy) $store.events[UNMOUNT].push(destroy);
	};
	return on($store, listener, MOUNT, (runListeners) => {
		let originListen = $store.listen;
		$store.listen = (...args) => {
			if (!$store.lc && !$store.active) {
				$store.active = true;
				runListeners();
			}
			return originListen(...args);
		};
		let originOff = $store.off;
		$store.events[UNMOUNT] = [];
		$store.off = () => {
			originOff();
			setTimeout(() => {
				if ($store.active && !$store.lc) {
					$store.active = false;
					for (let destroy of $store.events[UNMOUNT]) destroy();
					$store.events[UNMOUNT] = [];
				}
			}, STORE_UNMOUNT_DELAY);
		};
		return () => {
			$store.listen = originListen;
			$store.off = originOff;
		};
	});
};
function getPath(obj, path) {
	let allKeys = getAllKeysFromPath(path);
	let res = obj;
	for (let key of allKeys) {
		if (res == null) return;
		res = res[key];
	}
	return res;
}
var ARRAY_INDEX = /(.*)\[(\d+)\]/;
function getAllKeysFromPath(path) {
	return path.split(".").flatMap((key) => getKeyAndIndicesFromKey(key));
}
function getKeyAndIndicesFromKey(key) {
	if (ARRAY_INDEX.test(key)) {
		let [, keyPart, index] = key.match(ARRAY_INDEX);
		return [...getKeyAndIndicesFromKey(keyPart), index];
	}
	return [key];
}
function listenKeys($store, keys, listener) {
	let keysSet = new Set(keys);
	return $store.listen((value, oldValue, changed) => {
		let pathChanged = (key) => !Object.is(getPath(value, key), getPath(oldValue, key));
		if (changed === void 0 ? keys.some((key) => oldValue === void 0 || ($store.eqKey ? !$store.eqKey(oldValue[key], value[key], key) : pathChanged(key))) : keysSet.has(changed) || typeof changed === "string" && (keysSet.has(changed.split(/\.|\[/)[0]) || !$store.eqKey && oldValue !== void 0 && keys.some(pathChanged))) listener(value, oldValue, changed);
	});
}
function isPlainObject(value) {
	if (typeof value !== "object" || value === null) return false;
	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}
/**
* Deep structural equality for JSON-serializable values.
* Handles: primitives, null, arrays, and plain objects.
* Short-circuits on referential equality at every recursion level.
*/
function isJsonEqual(a, b) {
	if (a === b) return true;
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return false;
		for (let i = 0; i < a.length; i++) if (!isJsonEqual(a[i], b[i])) return false;
		return true;
	}
	if (isPlainObject(a) && isPlainObject(b)) {
		const keysA = Object.keys(a);
		const keysB = Object.keys(b);
		if (keysA.length !== keysB.length) return false;
		for (const key of keysA) if (!(key in b) || !isJsonEqual(a[key], b[key])) return false;
		return true;
	}
	return false;
}
/**
* Attach an equality gate to a nanostores atom via `onSet`.
* When `isEqual(currentValue, newValue)` returns true, the `set()` call
* is aborted: no listeners fire, no framework re-renders occur.
*
* Returns the unsubscribe function from `onSet`.
*/
function withEquality(store, isEqual) {
	return onSet(store, ({ newValue, abort }) => {
		if (isEqual(store.value, newValue)) abort();
	});
}
var kAuthQuery = Symbol.for("better-auth:auth-query");
function isAuthQueryStore(store) {
	return kAuthQuery in store && store[kAuthQuery] === true;
}
function createAuthQueryAtom(initialValue) {
	const queryAtom = /* @__PURE__ */ atom(initialValue);
	Object.defineProperty(queryAtom, kAuthQuery, { value: true });
	return queryAtom;
}
var kBroadcastChannel = Symbol.for("better-auth:broadcast-channel");
var now$1 = () => Math.floor(Date.now() / 1e3);
var WindowBroadcastChannel = class {
	listeners = /* @__PURE__ */ new Set();
	name;
	constructor(name = "better-auth.message") {
		this.name = name;
	}
	subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	post(message) {
		if (typeof window === "undefined") return;
		try {
			localStorage.setItem(this.name, JSON.stringify({
				...message,
				timestamp: now$1()
			}));
		} catch {}
	}
	setup() {
		if (typeof window === "undefined" || typeof window.addEventListener === "undefined") return () => {};
		const target = window;
		const handler = (event) => {
			if (event.key !== this.name) return;
			const message = JSON.parse(event.newValue ?? "{}");
			if (message?.event !== "session" || !message?.data) return;
			this.listeners.forEach((listener) => listener(message));
		};
		target.addEventListener("storage", handler);
		return () => {
			target.removeEventListener("storage", handler);
		};
	}
};
function getGlobalBroadcastChannel(name = "better-auth.message") {
	if (!globalThis[kBroadcastChannel]) globalThis[kBroadcastChannel] = new WindowBroadcastChannel(name);
	return globalThis[kBroadcastChannel];
}
var kFocusManager = Symbol.for("better-auth:focus-manager");
var WindowFocusManager = class {
	listeners = /* @__PURE__ */ new Set();
	subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	setFocused(focused) {
		this.listeners.forEach((listener) => listener(focused));
	}
	setup() {
		if (typeof window === "undefined" || typeof document === "undefined" || typeof window.addEventListener === "undefined") return () => {};
		const target = document;
		const visibilityHandler = () => {
			if (document.visibilityState === "visible") this.setFocused(true);
		};
		target.addEventListener("visibilitychange", visibilityHandler, false);
		return () => {
			target.removeEventListener("visibilitychange", visibilityHandler, false);
		};
	}
};
function getGlobalFocusManager() {
	if (!globalThis[kFocusManager]) globalThis[kFocusManager] = new WindowFocusManager();
	return globalThis[kFocusManager];
}
var kOnlineManager = Symbol.for("better-auth:online-manager");
var WindowOnlineManager = class {
	listeners = /* @__PURE__ */ new Set();
	isOnline = globalThis.navigator?.onLine ?? true;
	subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	setOnline(online) {
		this.isOnline = online;
		this.listeners.forEach((listener) => listener(online));
	}
	setup() {
		if (typeof window === "undefined" || typeof window.addEventListener === "undefined") return () => {};
		const target = window;
		const onOnline = () => this.setOnline(true);
		const onOffline = () => this.setOnline(false);
		target.addEventListener("online", onOnline, false);
		target.addEventListener("offline", onOffline, false);
		return () => {
			target.removeEventListener("online", onOnline, false);
			target.removeEventListener("offline", onOffline, false);
		};
	}
};
function getGlobalOnlineManager() {
	if (!globalThis[kOnlineManager]) globalThis[kOnlineManager] = new WindowOnlineManager();
	return globalThis[kOnlineManager];
}
var now = () => Math.floor(Date.now() / 1e3);
/**
* Rate limit: don't refetch on focus if a session request was made within this many seconds
*/
var FOCUS_REFETCH_RATE_LIMIT_SECONDS = 5;
function createSessionRefreshManager(opts) {
	const { fetchSession, shouldPollSession = () => true, sessionSignal, options = {} } = opts;
	const refetchInterval = options.sessionOptions?.refetchInterval ?? 0;
	const refetchOnWindowFocus = options.sessionOptions?.refetchOnWindowFocus ?? true;
	const refetchWhenOffline = options.sessionOptions?.refetchWhenOffline ?? false;
	const state = {
		isInitialized: false,
		lastSessionRequest: 0
	};
	const shouldRefetch = () => {
		return refetchWhenOffline || getGlobalOnlineManager().isOnline;
	};
	const triggerRefetch = (event) => {
		if (!shouldRefetch()) return;
		if (event?.event === "storage") {
			fetchSession();
			return;
		}
		if (event?.event === "poll") {
			state.lastSessionRequest = now();
			fetchSession();
			return;
		}
		if (event?.event === "visibilitychange") {
			if (now() - state.lastSessionRequest < FOCUS_REFETCH_RATE_LIMIT_SECONDS) return;
			state.lastSessionRequest = now();
			fetchSession();
			return;
		}
		fetchSession();
	};
	const broadcastSessionUpdate = (trigger) => {
		getGlobalBroadcastChannel().post({
			event: "session",
			data: { trigger },
			clientId: Math.random().toString(36).substring(7)
		});
	};
	const setupPolling = () => {
		if (refetchInterval && refetchInterval > 0) state.pollInterval = setInterval(() => {
			if (shouldPollSession()) triggerRefetch({ event: "poll" });
		}, refetchInterval * 1e3);
	};
	const setupBroadcast = () => {
		state.unsubscribeBroadcast = getGlobalBroadcastChannel().subscribe(() => {
			triggerRefetch({ event: "storage" });
		});
	};
	const setupFocusRefetch = () => {
		if (!refetchOnWindowFocus) return;
		state.unsubscribeFocus = getGlobalFocusManager().subscribe(() => {
			triggerRefetch({ event: "visibilitychange" });
		});
	};
	const setupOnlineRefetch = () => {
		state.unsubscribeOnline = getGlobalOnlineManager().subscribe((online) => {
			if (online) triggerRefetch({ event: "visibilitychange" });
		});
	};
	const setupSignalSubscription = () => {
		state.unsubscribeSignal = sessionSignal.listen(() => {
			fetchSession();
		});
	};
	const init = () => {
		if (state.isInitialized) return;
		state.isInitialized = true;
		setupSignalSubscription();
		if (typeof window === "undefined") return;
		setupPolling();
		setupBroadcast();
		setupFocusRefetch();
		setupOnlineRefetch();
		state.cleanupBroadcastSetup = getGlobalBroadcastChannel().setup();
		state.cleanupFocusSetup = getGlobalFocusManager().setup();
		state.cleanupOnlineSetup = getGlobalOnlineManager().setup();
	};
	const cleanup = () => {
		if (!state.isInitialized) return;
		if (state.pollInterval) {
			clearInterval(state.pollInterval);
			state.pollInterval = void 0;
		}
		if (state.unsubscribeBroadcast) {
			state.unsubscribeBroadcast();
			state.unsubscribeBroadcast = void 0;
		}
		if (state.unsubscribeFocus) {
			state.unsubscribeFocus();
			state.unsubscribeFocus = void 0;
		}
		if (state.unsubscribeOnline) {
			state.unsubscribeOnline();
			state.unsubscribeOnline = void 0;
		}
		if (state.unsubscribeSignal) {
			state.unsubscribeSignal();
			state.unsubscribeSignal = void 0;
		}
		if (state.cleanupBroadcastSetup) {
			state.cleanupBroadcastSetup();
			state.cleanupBroadcastSetup = void 0;
		}
		if (state.cleanupFocusSetup) {
			state.cleanupFocusSetup();
			state.cleanupFocusSetup = void 0;
		}
		if (state.cleanupOnlineSetup) {
			state.cleanupOnlineSetup();
			state.cleanupOnlineSetup = void 0;
		}
		state.isInitialized = false;
		state.lastSessionRequest = 0;
	};
	return {
		init,
		cleanup,
		triggerRefetch,
		broadcastSessionUpdate
	};
}
var isServer = () => typeof window === "undefined";
var SESSION_MOUNT_DEDUPE_INTERVAL = STORE_UNMOUNT_DELAY;
function hydrateSessionAtom(sessionAtom, session) {
	if (typeof window === "undefined") return;
	const currentSession = sessionAtom.get();
	if (currentSession.data !== null || session === null) return;
	sessionAtom.set({
		...currentSession,
		data: session,
		error: null,
		isPending: false
	});
}
/**
* Normalize $fetch response: `throw: true` returns data directly,
* otherwise `{ data, error }`.
*/
function normalizeSessionResponse(res) {
	if (typeof res === "object" && res !== null && "data" in res && "error" in res) return res;
	return {
		data: res,
		error: null
	};
}
function normalizeSessionData(data) {
	if (!data) return null;
	if (data.session === null && data.user === null) return null;
	return data;
}
function isSessionAtomEqual(a, b) {
	return isJsonEqual(a.data, b.data) && a.error === b.error && a.isPending === b.isPending && a.isRefetching === b.isRefetching && a.refetch === b.refetch;
}
function getSessionAtom($fetch, options) {
	const $signal = /* @__PURE__ */ atom(false);
	let flight;
	let freshUntil = 0;
	let sessionRevision = 0;
	$signal.listen(() => {
		sessionRevision++;
		freshUntil = 0;
	});
	const refetch = (queryParams) => fetchSession(queryParams);
	const session = createAuthQueryAtom({
		data: null,
		error: null,
		isPending: true,
		isRefetching: false,
		refetch
	});
	withEquality(session, isSessionAtomEqual);
	const executeSessionFetch = async (signal, queryParams) => {
		const current = session.value;
		session.set({
			...current,
			isPending: current.data === null,
			isRefetching: true,
			error: null,
			refetch
		});
		if (signal.aborted) return "aborted";
		try {
			const res = await $fetch("/get-session", {
				method: "GET",
				query: queryParams?.query,
				signal
			});
			if (signal.aborted) return "aborted";
			let { data, error } = normalizeSessionResponse(res);
			let outcome = "fresh";
			if (data?.needsRefresh) try {
				const refreshRes = await $fetch("/get-session", {
					method: "POST",
					body: {},
					signal
				});
				if (signal.aborted) return "aborted";
				({data, error} = normalizeSessionResponse(refreshRes));
			} catch {
				if (signal.aborted) return "aborted";
				outcome = "stale";
			}
			if (error) {
				const latest = session.value;
				const isUnauthorized = error?.status === 401;
				session.set({
					data: isUnauthorized ? null : latest.data,
					error,
					isPending: false,
					isRefetching: false,
					refetch
				});
				return "failed";
			}
			const sessionData = normalizeSessionData(data);
			const current = session.value;
			const stableData = current.data != null && sessionData != null && isJsonEqual(current.data, sessionData) ? current.data : sessionData;
			session.set({
				data: stableData,
				error: null,
				isPending: false,
				isRefetching: false,
				refetch
			});
			return outcome;
		} catch (fetchError) {
			if (signal.aborted) return "aborted";
			const latest = session.value;
			session.set({
				data: latest.data,
				error: fetchError,
				isPending: false,
				isRefetching: false,
				refetch
			});
			return "failed";
		}
	};
	const getFreshUntil = () => {
		const expiresAt = session.value.data?.session?.expiresAt;
		const sessionExpiresAt = expiresAt instanceof Date ? expiresAt.getTime() : Number.POSITIVE_INFINITY;
		return Math.min(Date.now() + SESSION_MOUNT_DEDUPE_INTERVAL, sessionExpiresAt);
	};
	const fetchSession = (queryParams) => {
		freshUntil = 0;
		flight?.cancel();
		const controller = new AbortController();
		const request = {
			cancel: () => controller.abort(),
			promise: Promise.resolve().then(() => {
				if (controller.signal.aborted) return "aborted";
				return executeSessionFetch(controller.signal, queryParams);
			}),
			revision: sessionRevision
		};
		flight = request;
		const settleFlight = (outcome) => {
			if (flight !== request) return;
			flight = void 0;
			if (outcome === "fresh" && request.revision === sessionRevision) freshUntil = getFreshUntil();
		};
		request.promise.then(settleFlight, () => settleFlight("failed"));
		return request.promise.then(() => void 0);
	};
	const fetchSessionOnMount = () => {
		if (flight?.revision === sessionRevision) return flight.promise.then(() => void 0);
		if (Date.now() < freshUntil) return Promise.resolve();
		return fetchSession();
	};
	let broadcastSessionUpdate = () => {};
	onMount(session, () => {
		let timeoutId;
		if (!isServer()) timeoutId = setTimeout(() => {
			fetchSessionOnMount();
		}, 0);
		const refreshManager = createSessionRefreshManager({
			fetchSession,
			shouldPollSession: () => session.value.data != null,
			sessionSignal: $signal,
			options
		});
		refreshManager.init();
		broadcastSessionUpdate = refreshManager.broadcastSessionUpdate;
		return () => {
			if (timeoutId) clearTimeout(timeoutId);
			refreshManager.cleanup();
		};
	});
	return {
		session,
		$sessionSignal: $signal,
		broadcastSessionUpdate: (trigger) => broadcastSessionUpdate(trigger)
	};
}
var resolvePublicAuthUrl = (basePath) => {
	if (typeof process === "undefined") return void 0;
	const path = basePath ?? "/api/auth";
	if (process.env.NEXT_PUBLIC_AUTH_URL) return process.env.NEXT_PUBLIC_AUTH_URL;
	if (typeof window === "undefined") {
		if (process.env.NEXTAUTH_URL) try {
			return process.env.NEXTAUTH_URL;
		} catch {}
		if (process.env.VERCEL_URL) try {
			const protocol = process.env.VERCEL_URL.startsWith("http") ? "" : "https://";
			return `${new URL(`${protocol}${process.env.VERCEL_URL}`).origin}${path}`;
		} catch {}
	}
};
var matchesSessionSignal = (path) => path === "/sign-out" || path === "/update-user" || path === "/update-session" || path === "/sign-up/email" || path === "/sign-in/email" || path === "/delete-user" || path === "/verify-email" || path === "/revoke-sessions" || path === "/revoke-session" || path === "/revoke-other-sessions" || path === "/change-email" || path === "/change-password";
var getClientConfig = (options, loadEnv) => {
	const isCredentialsSupported = "credentials" in Request.prototype;
	const baseURL = getBaseURL(options?.baseURL, options?.basePath, void 0, loadEnv) ?? resolvePublicAuthUrl(options?.basePath) ?? "/api/auth";
	const pluginsFetchPlugins = options?.plugins?.flatMap((plugin) => plugin.fetchPlugins).filter((pl) => pl !== void 0) || [];
	const lifeCyclePlugin = {
		id: "lifecycle-hooks",
		name: "lifecycle-hooks",
		hooks: {
			onSuccess: options?.fetchOptions?.onSuccess,
			onError: options?.fetchOptions?.onError,
			onRequest: options?.fetchOptions?.onRequest,
			onResponse: options?.fetchOptions?.onResponse
		}
	};
	const { onSuccess: _onSuccess, onError: _onError, onRequest: _onRequest, onResponse: _onResponse, ...restOfFetchOptions } = options?.fetchOptions || {};
	const $fetch = createFetch({
		baseURL,
		...isCredentialsSupported ? { credentials: "include" } : {},
		method: "GET",
		jsonParser(text) {
			if (!text) return null;
			return parseJSON(text, { strict: false });
		},
		customFetchImpl: fetch,
		...restOfFetchOptions,
		plugins: [
			lifeCyclePlugin,
			...restOfFetchOptions.plugins || [],
			...options?.disableDefaultFetchPlugins ? [] : [redirectPlugin],
			...pluginsFetchPlugins
		]
	});
	const { $sessionSignal, session, broadcastSessionUpdate } = getSessionAtom($fetch, options);
	let hasHydrated = false;
	const hydrateSession = (sessionData) => {
		if (hasHydrated || sessionData === null) return;
		hasHydrated = true;
		hydrateSessionAtom(session, sessionData);
	};
	const plugins = options?.plugins || [];
	let pluginsActions = {};
	const pluginsAtoms = {
		$sessionSignal,
		session
	};
	const pluginPathMethods = {
		"/sign-out": "POST",
		"/revoke-sessions": "POST",
		"/revoke-other-sessions": "POST",
		"/delete-user": "POST"
	};
	const atomListeners = [{
		signal: "$sessionSignal",
		matcher: matchesSessionSignal,
		callback(path) {
			if (path === "/sign-out") broadcastSessionUpdate("signout");
			else if (path === "/update-user" || path === "/update-session") broadcastSessionUpdate("updateUser");
		}
	}];
	for (const plugin of plugins) {
		if (plugin.getAtoms) Object.assign(pluginsAtoms, plugin.getAtoms?.($fetch));
		if (plugin.pathMethods) Object.assign(pluginPathMethods, plugin.pathMethods);
		if (plugin.atomListeners) atomListeners.push(...plugin.atomListeners);
	}
	const $store = {
		notify: (signal) => {
			pluginsAtoms[signal].set(!pluginsAtoms[signal].get());
		},
		listen: (signal, listener) => {
			pluginsAtoms[signal].subscribe(listener);
		},
		atoms: pluginsAtoms
	};
	for (const plugin of plugins) if (plugin.getActions) pluginsActions = defu(plugin.getActions?.($fetch, $store, options) ?? {}, pluginsActions);
	return {
		get baseURL() {
			return baseURL;
		},
		pluginsActions,
		pluginsAtoms,
		pluginPathMethods,
		atomListeners,
		hydrateSession,
		$sessionSignal,
		$fetch,
		$store
	};
};
function isAtom(value) {
	return typeof value === "object" && value !== null && "get" in value && typeof value.get === "function" && "lc" in value && typeof value.lc === "number";
}
function createDynamicPathProxy(routes, client, knownPathMethods, atoms, atomListeners) {
	function createProxy(path = []) {
		return new Proxy(function() {}, {
			get(_, prop) {
				if (typeof prop !== "string") return;
				if (prop === "then" || prop === "catch" || prop === "finally") return;
				const fullPath = [...path, prop];
				let current = routes;
				for (const segment of fullPath) if (current && typeof current === "object" && segment in current) current = current[segment];
				else {
					current = void 0;
					break;
				}
				if (typeof current === "function") return current;
				if (isAtom(current)) return current;
				return createProxy(fullPath);
			},
			apply: async (_, __, args) => {
				const routePath = "/" + path.map(toKebabCase).join("/");
				const arg = args[0] || {};
				const fetchOptions = args[1] || {};
				const { query, fetchOptions: argFetchOptions, ...body } = arg;
				const options = {
					...fetchOptions,
					...argFetchOptions
				};
				const method = knownPathMethods[routePath] || options.method || (Object.keys(body).length > 0 ? "POST" : "GET");
				return await client(routePath, {
					...options,
					body: isPayloadMethod(method) ? {
						...body,
						...options?.body || {}
					} : void 0,
					query: query || options?.query,
					method,
					async onSuccess(context) {
						await options?.onSuccess?.(context);
						if (!atomListeners || options.disableSignal) return;
						/**
						* We trigger listeners
						*/
						const matches = atomListeners.filter((s) => s.matcher(routePath));
						if (!matches.length) return;
						const visited = /* @__PURE__ */ new Set();
						for (const match of matches) {
							const signal = atoms[match.signal];
							if (!signal) return;
							if (visited.has(match.signal)) continue;
							visited.add(match.signal);
							/**
							* To avoid race conditions we set the signal in a setTimeout
							*/
							const val = signal.get();
							setTimeout(() => {
								signal.set(!val);
							}, 10);
							match.callback?.(routePath);
						}
					}
				});
			}
		});
	}
	return createProxy();
}
/**
* Subscribe to store changes and get store's value.
*
* Can be used with store builder too.
*
* ```js
* import { useStore } from 'nanostores/react'
*
* import { router } from '../store/router'
*
* export const Layout = () => {
*   let page = useStore(router)
*   if (page.route === 'home') {
*     return <HomePage />
*   } else {
*     return <Error404 />
*   }
* }
* ```
*
* @param store Store instance.
* @returns Store value.
*/
function useStore(store, options = {}) {
	const snapshotRef = (0, import_react.useRef)(store.get());
	const { keys, deps = [store, keys] } = options;
	const subscribe = (0, import_react.useCallback)((onChange) => {
		const emitChange = (value) => {
			if (snapshotRef.current === value) return;
			snapshotRef.current = value;
			onChange();
		};
		emitChange(store.value);
		if (keys?.length) return listenKeys(store, keys, emitChange);
		return store.listen(emitChange);
	}, deps);
	const get = () => snapshotRef.current;
	return (0, import_react.useSyncExternalStore)(subscribe, get, isAuthQueryStore(store) ? () => store.init : get);
}
function getAtomKey(str) {
	return `use${capitalizeFirstLetter(str)}`;
}
function createAuthClient(options) {
	const { pluginPathMethods, pluginsActions, pluginsAtoms, hydrateSession, $fetch, $store, atomListeners } = getClientConfig(options);
	const resolvedHooks = {};
	for (const [key, value] of Object.entries(pluginsAtoms)) resolvedHooks[getAtomKey(key)] = () => useStore(value);
	return createDynamicPathProxy({
		...pluginsActions,
		...resolvedHooks,
		hydrateSession,
		$fetch,
		$store
	}, $fetch, pluginPathMethods, pluginsAtoms, atomListeners);
}
var PACKAGE_VERSION = "1.7.22";
var inferAdditionalFields = (schema) => {
	return {
		id: "additional-fields-client",
		version: PACKAGE_VERSION,
		$InferServerPlugin: {}
	};
};
var authClient = createAuthClient({ plugins: [inferAdditionalFields({ user: { mustChangePassword: { type: "boolean" } } })] });
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
var Avatar = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar$1, {
	ref,
	className: cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className),
	...props
}));
Avatar.displayName = Avatar$1.displayName;
var AvatarImage = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage$1, {
	ref,
	className: cn("aspect-square h-full w-full", className),
	...props
}));
AvatarImage.displayName = AvatarImage$1.displayName;
var AvatarFallback = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback$1, {
	ref,
	className: cn("flex h-full w-full items-center justify-center rounded-full bg-muted", className),
	...props
}));
AvatarFallback.displayName = AvatarFallback$1.displayName;
var uuid = string().uuid();
var money = number().int().safe().nonnegative();
var dealPaymentMethods = [
	"MPESA",
	"BANK_TRANSFER",
	"FINANCING",
	"CASH"
];
var leadStatuses = [
	"NEW",
	"FOLLOWING_UP",
	"CONVERTED",
	"LOST"
];
var brokerLeadStatuses = [
	"NEW",
	"CONTACTED",
	"VIEWING_SCHEDULED",
	"NEGOTIATING",
	"SOLD",
	"LOST"
];
var createCarSchema = object({
	dealerId: uuid.optional(),
	brand: string().trim().min(1).max(80).transform(normalizeBrand),
	model: string().trim().min(1).max(120),
	chassisNumber: string().trim().min(1).max(100).nullable().optional(),
	registrationNumber: string().trim().max(40).nullable().optional(),
	sellingPrice: money.positive(),
	stageId: uuid,
	year: number().int().min(1900).max(2100),
	mileageKm: number().int().nonnegative(),
	engineCc: number().int().positive().nullable().optional(),
	transmission: string().trim().min(1).max(40),
	fuel: string().trim().min(1).max(40),
	color: string().trim().max(60).nullable().optional(),
	bodyType: string().trim().max(60).nullable().optional(),
	drive: string().trim().max(60).nullable().optional(),
	bookingDepositKsh: money,
	etaDate: string().date().nullable().optional(),
	images: array(string().trim().min(1).max(500)).max(12).default([]),
	videoUrl: string().url().max(500).refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) URL.").nullable().optional(),
	description: string().trim().max(2e3).nullable().optional(),
	bayLocation: string().trim().max(60).nullable().optional(),
	sourceCountry: string().trim().max(80).nullable().optional(),
	sourceSeller: string().trim().max(160).nullable().optional(),
	titleStatus: string().trim().max(80).nullable().optional(),
	logbookNumber: string().trim().max(100).nullable().optional(),
	logbookFileUrl: string().regex(/^\/api\/logbooks\/[0-9a-f-]{36}$/i).nullable().optional(),
	importEntryNumber: string().trim().max(100).nullable().optional(),
	conditionGrade: string().trim().max(40).nullable().optional(),
	accidentHistory: string().trim().max(1e3).nullable().optional(),
	serviceHistory: string().trim().max(1e3).nullable().optional(),
	inspectionNotes: string().trim().max(2e3).nullable().optional(),
	cifPurchasePrice: money,
	kraImportDuty: money,
	portClearanceFees: money,
	flatbedTransport: money,
	brokerWholesalePrice: money,
	brokerCommissionRatePercent: number().min(0).max(100)
});
var updateCarSchema = object({
	dealerId: uuid.optional(),
	carId: uuid,
	brand: string().trim().min(1).max(80).transform(normalizeBrand),
	model: string().trim().min(1).max(120),
	chassisNumber: string().trim().min(1).max(100).nullable(),
	registrationNumber: string().trim().max(40).nullable(),
	sellingPrice: money.positive(),
	stageId: uuid,
	year: number().int().min(1900).max(2100),
	mileageKm: number().int().nonnegative(),
	engineCc: number().int().positive().nullable(),
	transmission: string().trim().min(1).max(40),
	fuel: string().trim().min(1).max(40),
	color: string().trim().max(60).nullable(),
	bodyType: string().trim().max(60).nullable(),
	drive: string().trim().max(60).nullable(),
	bookingDepositKsh: money,
	etaDate: string().date().nullable(),
	images: array(string().trim().min(1).max(500)).max(12),
	videoUrl: string().url().max(500).refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) URL.").nullable(),
	description: string().trim().max(2e3).nullable(),
	cifPurchasePrice: money,
	kraImportDuty: money,
	portClearanceFees: money,
	flatbedTransport: money,
	brokerWholesalePrice: money,
	brokerCommissionRatePercent: number().min(0).max(100),
	bayLocation: string().trim().max(60).nullable(),
	sourceCountry: string().trim().max(80).nullable(),
	sourceSeller: string().trim().max(160).nullable(),
	titleStatus: string().trim().max(80).nullable(),
	logbookNumber: string().trim().max(100).nullable(),
	logbookFileUrl: string().regex(/^\/api\/logbooks\/[0-9a-f-]{36}$/i).nullable(),
	importEntryNumber: string().trim().max(100).nullable(),
	conditionGrade: string().trim().max(40).nullable(),
	accidentHistory: string().trim().max(1e3).nullable(),
	serviceHistory: string().trim().max(1e3).nullable(),
	inspectionNotes: string().trim().max(2e3).nullable()
});
var stageFields = {
	name: string().trim().min(1).max(60),
	isPublic: boolean(),
	isAvailable: boolean()
};
var createYardStageSchema = object(stageFields);
var updateYardStageSchema = object({
	stageId: uuid,
	...stageFields
});
var customDomainSchema = object({ customDomain: string().trim().toLowerCase().max(253).regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/, "Enter a valid domain name.").nullable().transform((value) => value?.replace(/^www\./, "") ?? null) });
var yardBrandingSchema = object({
	logoUrl: string().trim().max(2048).nullable().superRefine((value, context) => {
		if (!value) return;
		if (/^\/api\/vehicle-images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) return;
		try {
			const url = new URL(value);
			if (url.protocol === "https:" || url.protocol === "http:") return;
		} catch {}
		context.addIssue({
			code: "custom",
			message: "Enter an HTTP(S) URL or upload a logo image."
		});
	}),
	brandColor: string().regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid six-digit hex color.")
});
var customerDepositSettingsSchema = object({
	depositEnabled: boolean(),
	depositAmountKsh: number().int().positive().safe().nullable(),
	paymentMethod: _enum([
		"paybill",
		"till",
		"pochi",
		"phone"
	]),
	paymentNumber: string().trim().max(40),
	paymentAccount: string().trim().max(100).nullable(),
	paymentAccountName: string().trim().max(120),
	whatsappPhone: string().trim().max(24).regex(/^[+()\d\s-]*$/, "Enter a valid phone number.")
}).superRefine((settings, context) => {
	if (!settings.depositEnabled) return;
	if (settings.depositAmountKsh === null) context.addIssue({
		code: "custom",
		path: ["depositAmountKsh"],
		message: "Enter the deposit amount."
	});
	if (!settings.paymentNumber) context.addIssue({
		code: "custom",
		path: ["paymentNumber"],
		message: "Enter the M-Pesa payment number."
	});
	if (!settings.paymentAccountName) context.addIssue({
		code: "custom",
		path: ["paymentAccountName"],
		message: "Enter the registered account name."
	});
	if (settings.paymentMethod === "paybill" && !settings.paymentAccount) context.addIssue({
		code: "custom",
		path: ["paymentAccount"],
		message: "Enter the Paybill account number."
	});
});
var reviewCustomerDepositSchema = object({
	reservationId: uuid,
	action: _enum(["verify", "reject"])
});
var moveYardStageSchema = object({
	stageId: uuid,
	direction: _enum(["up", "down"])
});
var deleteYardStageSchema = object({
	stageId: uuid,
	moveCarsToStageId: uuid
});
var moveVehicleStageSchema = object({
	carId: uuid,
	stageId: uuid
});
var deleteVehicleSchema = object({ carId: uuid });
var deleteVehicleImageUploadsSchema = object({ imageIds: array(uuid).max(12) });
var setAccountPasswordSchema = object({ newPassword: string().min(8).max(128) });
var resolveYardPortalSchema = object({
	slug: string().trim().min(1).max(80),
	role: _enum([
		"owner",
		"manager",
		"sales",
		"broker"
	])
});
var temporaryPassword = string().min(8).max(128);
var changeTemporaryPasswordSchema = object({
	currentPassword: string().min(1).max(128),
	newPassword: temporaryPassword
});
var submitBrokerLeadSchema = object({
	yardId: uuid.optional(),
	carId: uuid,
	customerName: string().trim().min(1).max(160),
	customerPhone: string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/)
});
var getBrokerDashboardSchema = object({ yardId: uuid.optional() });
var getSalespersonDashboardSchema = object({ yardId: uuid.optional() });
var recordVehicleSaleSchema = object({
	carId: uuid,
	brokerWorkerId: uuid.nullable(),
	salespersonWorkerId: uuid.nullable().default(null),
	allowPreOrder: boolean().default(false),
	finalSalePrice: money.positive()
});
var phoneField = string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/, "Enter a valid phone number.");
var partnershipRequestSchema = discriminatedUnion("requestType", [object({
	requestType: literal("yard_registration"),
	fullName: string().trim().min(2).max(160),
	email: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	phone: phoneField,
	yardName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	selectedPlanTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	notes: string().trim().max(1e3).nullable().default(null)
}), object({
	requestType: _enum(["independent_broker", "referral_partner"]),
	fullName: string().trim().min(2).max(160),
	email: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	phone: phoneField,
	location: string().trim().min(2).max(160),
	notes: string().trim().max(1e3).nullable().default(null)
})]);
var yardRegistrationSchema = object({
	fullName: string().trim().min(2).max(160),
	phone: phoneField,
	yardName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	selectedPlanTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	notes: string().trim().max(1e3).nullable().default(null)
});
var partnershipRequestStatusSchema = object({
	requestId: uuid,
	status: _enum([
		"pending",
		"approved",
		"rejected"
	]),
	response: string().trim().max(1e3)
});
var submitDealSchema = object({
	carId: uuid,
	clientName: string().trim().min(1).max(160),
	clientPhone: phoneField,
	agreedPrice: money.positive(),
	paymentMethod: _enum(dealPaymentMethods),
	brokerWorkerId: uuid.nullable().default(null),
	note: string().trim().max(500).nullable().default(null),
	leadId: uuid.nullable().default(null)
});
var createLeadSchema = object({
	clientName: string().trim().min(1).max(160),
	clientPhone: phoneField.nullable().default(null),
	carId: uuid.nullable().default(null),
	note: string().trim().max(500).nullable().default(null)
});
var updateLeadSchema = object({
	leadId: uuid,
	status: _enum(leadStatuses)
});
var updateBrokerLeadStatusSchema = object({
	leadId: uuid,
	status: _enum(brokerLeadStatuses)
});
var reviewDealSchema = object({
	dealId: uuid,
	action: _enum([
		"verify_deposit",
		"approve",
		"reject"
	]),
	reason: string().trim().max(300).nullable().default(null),
	agreedPrice: money.positive().optional()
});
var markCommissionPaidSchema = object({ saleId: uuid });
var setCommissionRateSchema = object({
	workerId: uuid,
	ratePercent: number().min(0).max(100)
});
var createDealerSchema = object({
	showroomName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	slug: string().trim().toLowerCase().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the yard slug."),
	whatsappPhone: string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/, "Enter a valid contact number."),
	ownerName: string().trim().min(2).max(160),
	ownerEmail: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	ownerTemporaryPassword: temporaryPassword.nullable().optional(),
	planTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	subscriptionStatus: _enum([
		"trial",
		"active",
		"suspended"
	]),
	setupDepositPaidKes: number().int().nonnegative(),
	subscriptionExpiresAt: string().datetime().refine((value) => Number.isFinite(new Date(value).getTime())),
	customDomain: customDomainSchema.shape.customDomain,
	logoUrl: yardBrandingSchema.shape.logoUrl,
	brandColor: string().trim().regex(/^#[0-9a-f]{6}$/i)
});
var updateDealerSchema = object({
	dealerId: string().trim().min(1),
	showroomName: string().trim().min(2).max(120),
	location: string().trim().min(2).max(160),
	slug: string().trim().toLowerCase().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the yard slug."),
	whatsappPhone: string().trim().min(7).max(24).regex(/^[+()\d\s-]+$/, "Enter a valid contact number."),
	ownerName: string().trim().min(2).max(160),
	ownerEmail: string().trim().email().max(254).transform((value) => value.toLowerCase()),
	planTier: _enum([
		"growth",
		"pro",
		"enterprise"
	]),
	subscriptionStatus: _enum([
		"trial",
		"active",
		"suspended"
	]),
	setupDepositPaidKes: number().int().nonnegative(),
	subscriptionExpiresAt: string().datetime().refine((value) => Number.isFinite(new Date(value).getTime())),
	customDomain: customDomainSchema.shape.customDomain,
	logoUrl: yardBrandingSchema.shape.logoUrl,
	brandColor: string().trim().regex(/^#[0-9a-f]{6}$/i)
});
var createCarWithImportCosts = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createCarSchema.parse(input)).handler(createSsrRpc("8fc7e7a4c3a4d86225b20aab1c2739d6a5e911cb708aa61224096bb616b5cdd4"));
var updateDealerCar = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateCarSchema.parse(input)).handler(createSsrRpc("d15dc5c84eb71c539061bf6a3975bf64b301b67c9eb10617ae4e6e44edcc6d8d"));
var createYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createYardStageSchema.parse(input)).handler(createSsrRpc("ead6aa6abe58bb3ac349544219b99a36757716fff8ca833a36543059c0e86db9"));
var updateCustomerDepositSettings = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => customerDepositSettingsSchema.parse(input)).handler(createSsrRpc("2ce88834f91faa78ad0c86b1b5fecda19f8a5d6c5dfc07ea7a06f5bbf2797636"));
var updateYardCustomDomain = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => customDomainSchema.parse(input)).handler(createSsrRpc("aa16fe8bcc8b2ff53b976e8986a9320626058e0d7d5c8aad11cee3cbed4db132"));
var updateYardBranding = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => yardBrandingSchema.parse(input)).handler(createSsrRpc("fc1f6131915a1b1c6212754af5a146ffbca18e60c02bfffe3d9595df4537c97f"));
var updateYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateYardStageSchema.parse(input)).handler(createSsrRpc("1478b61ccca34f6c1aede24b51515675e5f50269bf1c5dfb1f5822c448255e99"));
var moveYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => moveYardStageSchema.parse(input)).handler(createSsrRpc("f9a223713bef5f0acea02153a15002c7ac1a787448b59bfb8a32c8b57a1a9c25"));
var deleteYardStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => deleteYardStageSchema.parse(input)).handler(createSsrRpc("a52089c62e32beea3c4dc7558facb5ce9ddc3cc46867634688309337f13a1c0e"));
var moveVehicleStage = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => moveVehicleStageSchema.parse(input)).handler(createSsrRpc("1edecb8fbe74391a4733744086cd425a7d2290f2b383fa175b9c3714a2c5f0df"));
var deleteDealerVehicle = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => deleteVehicleSchema.parse(input)).handler(createSsrRpc("274cfbe80dd8ff5b4628834f0860ba594df5c7c3ca7864eefe74a16f51627989"));
var deleteVehicleImageUploads = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => deleteVehicleImageUploadsSchema.parse(input)).handler(createSsrRpc("ba0decb072e5dca12b9dfedefa98fa9e34bc76d1041674716426aedd16c70bc7"));
var getBrokerDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => getBrokerDashboardSchema.parse(input)).handler(createSsrRpc("1eed6f76646041212e0c3b2289f1849f09946135e4fc35337753a0759be8cb9c"));
var submitBrokerLead = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => submitBrokerLeadSchema.parse(input)).handler(createSsrRpc("b0e6ea49962aa652a948265731590ce5f5bf097c91cc56a51884149c2a22dd8d"));
var updateBrokerLeadStatus = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateBrokerLeadStatusSchema.parse(input)).handler(createSsrRpc("87f34bf8cff8aca493b920b02d6919304a4140b824236454ea9aa29b41c2ee04"));
var recordCompletedVehicleSale = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => recordVehicleSaleSchema.parse(input)).handler(createSsrRpc("5d1a3b1a1fc997150819528b423e7ca266f9f1fd91827d5e31faa0582e7a3d0e"));
var getSalespersonDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => getSalespersonDashboardSchema.parse(input)).handler(createSsrRpc("81ee5f6e5651e299f58647b120a6f7b03a5d283f835fc454218dc929cd848b8a"));
var submitVehicleDeal = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => submitDealSchema.parse(input)).handler(createSsrRpc("eaac73718462b11d2b8f26e279df90e49b78757c7e9a4ab8c42ee187128c27ec"));
var createWalkInLead = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createLeadSchema.parse(input)).handler(createSsrRpc("2392a29fa97a80194de7fce2414cd9e3abb626818859cb4c850b354e9cc51223"));
var updateWalkInLeadStatus = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateLeadSchema.parse(input)).handler(createSsrRpc("4d579a1a2df0f8d7affcd3a840a197cfa03360ffb4272df8ded4c004aad83775"));
var reviewVehicleDeal = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => reviewDealSchema.parse(input)).handler(createSsrRpc("a156d57183a47fcb7de87d5168bf14a5f9d3fb8bf85191659a454e04df184e7a"));
var reviewCustomerDepositReservation = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => reviewCustomerDepositSchema.parse(input)).handler(createSsrRpc("dd1cc792b6bc9b15345d34a4aafcc7130defc514f659da9526ad3ddf67608c5c"));
var markSalespersonCommissionPaid = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => markCommissionPaidSchema.parse(input)).handler(createSsrRpc("f50c9bd09009a8c7e94d31d47b6f423d19b4f6dfd0dd4d0db09336e92b36f76d"));
var markBrokerCommissionPaid = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => markCommissionPaidSchema.parse(input)).handler(createSsrRpc("6692814cc37f798aba38026358c0147c5a1fb7e4202887ee2f6ec1d3fb8e6599"));
var setWorkerCommissionRate = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => setCommissionRateSchema.parse(input)).handler(createSsrRpc("4bf796274435a1fd10e17f743b76437f8a9bf74dee1ecff2810998bf0d402c26"));
var setDealerWorkerActiveSchema = object({
	dealerId: uuid,
	workerId: uuid,
	isActive: boolean()
});
var updateDealerWorkerPhoneSchema = object({
	dealerId: uuid,
	workerId: uuid,
	phone: string().trim().max(24).regex(/^[+()\d\s-]*$/, "Enter a valid phone number.")
});
var updateDealerWorkerPhone = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => updateDealerWorkerPhoneSchema.parse(input)).handler(createSsrRpc("ea1268d7f877834ffe01cd1fb0803d8232aa1eef630767946e22115aec5bf6a0"));
var setDealerWorkerActive = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => setDealerWorkerActiveSchema.parse(input)).handler(createSsrRpc("d04ddf5d7c8e7f852f111bd5a7205929f21068c9da0a5872835f9a6a238ace1a"));
var createDealerWorkerSchema = object({
	dealerId: uuid,
	fullName: string().trim().min(2).max(160),
	email: string().trim().email().max(254),
	workspaceRole: _enum([
		"YARD_MANAGER",
		"SALESPERSON",
		"BROKER"
	]),
	phone: string().trim().max(24).regex(/^[+()\d\s-]*$/, "Enter a valid phone number."),
	temporaryPassword: temporaryPassword.nullable().optional()
});
var createDealerWorker = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => createDealerWorkerSchema.parse(input)).handler(createSsrRpc("5e668cc762baf60eadc35dfa34abe7aecec0ef078e15537e0c2a56ce7c1fdf72"));
var setSystemActiveSchema = object({ active: boolean() });
var setRailwaySystemActive = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setSystemActiveSchema.parse(input)).handler(createSsrRpc("c932d77cd1c5cf33339625842b6c104bff2312e48f15f065d742d67dced0aa32"));
var subscriptionPaymentSchema = discriminatedUnion("provider", [object({
	provider: literal("stripe"),
	eventId: string().trim().min(1).max(200),
	dealerId: uuid,
	amountKsh: money.positive(),
	paidAt: string().datetime(),
	subscriptionExpiresAt: string().datetime(),
	providerReference: string().trim().min(1).max(200)
}), object({
	provider: literal("mpesa"),
	eventId: string().trim().min(1).max(200),
	dealerId: uuid,
	amountKsh: money.positive(),
	paidAt: string().datetime(),
	subscriptionExpiresAt: string().datetime(),
	providerReference: string().trim().min(1).max(200)
})]);
createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => subscriptionPaymentSchema.parse(input)).handler(createSsrRpc("599da9517d095b48507c2b6edfa28d64f573dcac99a89b798f866408c7cc9564"));
var dealerDashboardSchema = object({
	dealerId: uuid.optional(),
	workspaceRole: _enum(["OWNER", "YARD_MANAGER"]).default("OWNER")
});
var getDealerDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => dealerDashboardSchema.parse(input)).handler(createSsrRpc("56f73ab75e2767fad75cbf641984c3c0f9345bc54c6783643e389e9a2905b8a4"));
var linkAuthenticatedWorker = createServerFn({ method: "POST" }).middleware([requireRailwayAuthAllowingTemporaryPassword, requireRailwaySystemActiveMiddleware]).handler(createSsrRpc("68c0492ae275f075967ad393a031d19a584f44288ba5326f983e4a8a4b8cfdd5"));
var submitPartnershipRequest = createServerFn({ method: "POST" }).inputValidator((input) => partnershipRequestSchema.parse(input)).handler(createSsrRpc("5e3de3ef4bf4c89e26ea2324377632ada0678a382f2923b6e0b08162e1edc074"));
var submitYardRegistration = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => yardRegistrationSchema.parse(input)).handler(createSsrRpc("7032b43331d640856d32232debb76775459411f1992cb8edde4d2be89ee85761"));
var resolveAuthenticatedPortalAccess = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).handler(createSsrRpc("4f42b91369b66ad8fe4f6ac40d4db8fcaba11a2049a4fdcf472f7b16b7fa2174"));
var resolveYardPortalAccess = createServerFn({ method: "GET" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => resolveYardPortalSchema.parse(input)).handler(createSsrRpc("f4ca033c624052323f561391d4817399ac7988421d5ee16fe00aff7eab97999f"));
var changeTemporaryPassword = createServerFn({ method: "POST" }).middleware([requireRailwayAuthAllowingTemporaryPassword]).inputValidator((input) => changeTemporaryPasswordSchema.parse(input)).handler(createSsrRpc("f62e5b600929ce7114496ef87f81b4f2ac146d189b4e7617ba060a7856ab6cd1"));
var resetWorkerPasswordSchema = object({
	dealerId: uuid,
	workerId: uuid,
	temporaryPassword
});
var resetWorkerPassword = createServerFn({ method: "POST" }).middleware([requireRailwayAuth, requireRailwaySystemActiveMiddleware]).inputValidator((input) => resetWorkerPasswordSchema.parse(input)).handler(createSsrRpc("b0e19ff4d66efae1be2777257e7b64201823c3d41a734520fd56e3de73c27298"));
var setAccountPassword = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setAccountPasswordSchema.parse(input)).handler(createSsrRpc("ae428beda15c7b321df76e1de004d3a90a7324cd73ced9c73ccfebed6cf705a1"));
var getDeveloperDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth]).handler(createSsrRpc("6b738ff8896d0237f07ed6014fcba6253333b26cf68706c021dec59d614706f0"));
var updatePartnershipRequestStatus = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => partnershipRequestStatusSchema.parse(input)).handler(createSsrRpc("c656bddcefac79a4680e54ca89b5310f059fae6327379840f1f6119ab9d0910a"));
var setDealerAvailabilitySchema = object({
	dealerIds: array(uuid).min(1).max(100),
	active: boolean()
});
var setDealerAvailability = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setDealerAvailabilitySchema.parse(input)).handler(createSsrRpc("3faa22ef002d4d641bbb1c6707634483d2c04312f75c214d317912b55847f9a7"));
var setDealerSubscriptionActiveSchema = object({
	dealerId: uuid,
	active: boolean()
});
var setDealerSubscriptionActive = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => setDealerSubscriptionActiveSchema.parse(input)).handler(createSsrRpc("20646bda8d0fa3c2922ac37d2acdd56a294c7860f901dee0edabe1c9dd7f8d2b"));
var deleteDealerSchema = object({ dealerId: string().trim().min(1) });
var deleteDealer = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => deleteDealerSchema.parse(input)).handler(createSsrRpc("54fb6e4362d6607d9ebce25fdec9cd8029fbafe56b121bfc475c6492d712ea78"));
var createDealerAccount = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => createDealerSchema.parse(input)).handler(createSsrRpc("bf33345f6185d1f9862c478fc41e503237a15411491e21b989fa2b2fdbc04c7a"));
var updateDealerAccount = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => updateDealerSchema.parse(input)).handler(createSsrRpc("fb433894e8e17303555ecd87fd530c74990f4d187c314804436c6dfc00759adc"));
//#endregion
export { updatePartnershipRequestStatus as $, moveVehicleStage as A, setDealerSubscriptionActive as B, getBrokerDashboard as C, linkAuthenticatedWorker as D, getSalespersonDashboard as E, resolveYardPortalAccess as F, submitPartnershipRequest as G, setRailwaySystemActive as H, reviewCustomerDepositReservation as I, updateBrokerLeadStatus as J, submitVehicleDeal as K, reviewVehicleDeal as L, recordCompletedVehicleSale as M, resetWorkerPassword as N, markBrokerCommissionPaid as O, resolveAuthenticatedPortalAccess as P, updateDealerWorkerPhone as Q, setAccountPassword as R, deleteYardStage as S, getDeveloperDashboard as T, setWorkerCommissionRate as U, setDealerWorkerActive as V, submitBrokerLead as W, updateDealerAccount as X, updateCustomerDepositSettings as Y, updateDealerCar as Z, createWalkInLead as _, DialogContent as a, deleteDealerVehicle as b, DialogHeader as c, changeTemporaryPassword as d, updateWalkInLeadStatus as et, cn as f, createSsrRpc as g, createDealerWorker as h, Dialog as i, useServerFn as it, moveYardStage as j, markSalespersonCommissionPaid as k, DialogTitle as l, createDealerAccount as m, AvatarFallback as n, updateYardCustomDomain as nt, DialogDescription as o, createCarWithImportCosts as p, submitYardRegistration as q, AvatarImage as r, updateYardStage as rt, DialogFooter as s, Avatar as t, updateYardBranding as tt, authClient as u, createYardStage as v, getDealerDashboard as w, deleteVehicleImageUploads as x, deleteDealer as y, setDealerAvailability as z };
