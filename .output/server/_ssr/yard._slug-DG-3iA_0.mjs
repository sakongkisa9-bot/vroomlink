import { J as redirect, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string, n as number, o as _enum, v as object } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/yard._slug-DG-3iA_0.js
var $$splitComponentImporter = () => import("./yard._slug-CDmtA32M.mjs");
var $$splitNotFoundComponentImporter = () => import("./yard._slug-Bd5dbiF0.mjs");
var searchSchema = object({
	q: string().optional(),
	make: string().optional(),
	model: string().optional(),
	min: number().optional(),
	max: number().optional(),
	loc: _enum(["yard", "importing"]).optional(),
	ref: string().optional()
});
var Route = createFileRoute("/yard/$slug")({
	validateSearch: searchSchema,
	loader: async ({ params, location }) => {
		throw redirect({
			to: "/y/$slug",
			params: { slug: params.slug },
			search: location.search
		});
	},
	head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.yard.name} Marketplace | VroomLink` }, {
		name: "description",
		content: `Browse available cars at ${loaderData.yard.name} in ${loaderData.yard.location}.`
	}] : [{ title: "Car yard unavailable | VroomLink" }] }),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
