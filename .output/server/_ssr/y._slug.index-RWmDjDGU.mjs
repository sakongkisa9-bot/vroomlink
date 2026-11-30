import { X as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string, n as number, o as _enum, v as object } from "../_libs/zod.mjs";
import { r as getPublicYardMarketplace } from "./catalog.functions-CqStkhkf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/y._slug.index-RWmDjDGU.js
var $$splitComponentImporter = () => import("./y._slug.index-DWMgyv4J.mjs");
var $$splitNotFoundComponentImporter = () => import("./y._slug.index-DcJB_GoZ.mjs");
var searchSchema = object({
	q: string().optional(),
	make: string().optional(),
	min: number().optional(),
	max: number().optional(),
	loc: _enum(["yard", "transit"]).optional(),
	ref: string().optional()
});
var Route = createFileRoute("/y/$slug/")({
	validateSearch: searchSchema,
	loader: async ({ params }) => {
		const marketplace = await getPublicYardMarketplace({ data: { slug: params.slug } });
		if (!marketplace.yard) throw notFound();
		return marketplace;
	},
	head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.yard?.name ?? "Yard"} | Public Showroom` }, {
		name: "description",
		content: `Browse vehicles at ${loaderData.yard?.name ?? "this yard"}.`
	}] : [{ title: "Public showroom unavailable" }] }),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
