import { o as __toESM } from "../_runtime.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as SiteHeader, r as formatKsh } from "./format-DTlaecQJ.mjs";
import { t as StatusBadge } from "./StatusBadge-C6UL4Yw3.mjs";
import { t as Route } from "./yard._slug-CEHVdQs5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/yard._slug-DVJATZAh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function applyFilters(list, filters) {
	const query = filters.q?.toLowerCase().trim();
	return list.filter((vehicle) => {
		if (query && !`${vehicle.make} ${vehicle.model} ${vehicle.year}`.toLowerCase().includes(query)) return false;
		if (filters.make && vehicle.make !== filters.make) return false;
		if (filters.model && vehicle.model !== filters.model) return false;
		if (filters.min != null && vehicle.price_ksh < filters.min) return false;
		if (filters.max != null && vehicle.price_ksh > filters.max) return false;
		if (filters.loc === "yard" && !vehicle.is_available) return false;
		if (filters.loc === "importing" && vehicle.is_available) return false;
		return true;
	});
}
function YardMarketplace() {
	const { slug } = Route.useParams();
	const { yard, vehicles } = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: "/yard/$slug" });
	const set = (patch) => navigate({
		search: (current) => ({
			...current,
			...patch
		}),
		replace: true
	});
	const makes = (0, import_react.useMemo)(() => [...new Set(vehicles.map((vehicle) => vehicle.make))].sort(), [vehicles]);
	const models = (0, import_react.useMemo)(() => [...new Set(vehicles.filter((vehicle) => !search.make || vehicle.make === search.make).map((vehicle) => vehicle.model))].sort(), [search.make, vehicles]);
	const results = applyFilters(vehicles, search);
	const field = "h-10 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {
			q: search.q,
			onSearch: (q) => set({ q: q || void 0 })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-7 rounded-2xl border bg-card p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold uppercase tracking-wider text-primary",
						children: "Car yard marketplace"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-3xl font-bold",
						children: yard.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted-foreground",
						children: yard.location
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-8 lg:grid-cols-[260px_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "h-fit space-y-5 rounded-2xl border bg-card p-5 lg:sticky lg:top-24",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold uppercase tracking-wider text-muted-foreground",
							children: "Filter this yard's cars"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1.5 text-sm font-medium",
							children: ["Make", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: search.make ?? "",
								onChange: (event) => set({
									make: event.target.value || void 0,
									model: void 0
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All makes"
								}), makes.map((make) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: make }, make))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1.5 text-sm font-medium",
							children: ["Model", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: search.model ?? "",
								onChange: (event) => set({ model: event.target.value || void 0 }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All models"
								}), models.map((model) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: model }, model))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Price range (KSh)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									placeholder: "Min",
									className: field,
									value: search.min ?? "",
									onChange: (event) => set({ min: event.target.value ? Number(event.target.value) : void 0 })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									placeholder: "Max",
									className: field,
									value: search.max ?? "",
									onChange: (event) => set({ max: event.target.value ? Number(event.target.value) : void 0 })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "Vehicle location"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2",
								children: [
									[void 0, "All"],
									["yard", "In yard"],
									["importing", "Importing"]
								].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => set({ loc: value }),
									className: `rounded-lg border px-3 py-2 text-left text-sm transition ${search.loc === value ? "border-primary bg-accent font-semibold text-accent-foreground" : "hover:bg-muted"}`,
									children: label
								}, label))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => navigate({
								search: {},
								replace: true
							}),
							className: "text-sm font-medium text-primary hover:underline",
							children: "Clear filters"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex items-baseline justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-bold",
						children: "Available cars"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm text-muted-foreground",
						children: [results.length, " vehicles"]
					})]
				}), results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl border border-dashed p-12 text-center text-muted-foreground",
					children: "No cars in this yard match these filters."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3",
					children: results.map((vehicle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/cars/$id",
						params: { id: vehicle.id },
						search: {
							yard: slug,
							...search.ref ? { ref: search.ref } : {}
						},
						className: "group vroom-card overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative aspect-[16/10] overflow-hidden bg-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: vehicle.images[0],
								alt: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
								loading: "lazy",
								width: 1280,
								height: 832,
								className: "h-full w-full object-cover transition duration-500 group-hover:scale-105"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#090d16]/90 via-[#090d16]/45 to-transparent px-4 pb-4 pt-12",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-lg font-bold tabular-nums text-white",
									children: formatKsh(vehicle.price_ksh)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									status: vehicle.status,
									available: vehicle.is_available
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-semibold",
								children: [
									vehicle.year,
									" ",
									vehicle.make,
									" ",
									vehicle.model
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									vehicle.mileage_km.toLocaleString(),
									" km ·",
									" ",
									vehicle.fuel,
									" · ",
									vehicle.transmission
								]
							})]
						})]
					}, vehicle.id))
				})] })]
			})]
		})]
	});
}
//#endregion
export { YardMarketplace as component };
