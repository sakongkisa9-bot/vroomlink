import { X as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string, v as object } from "../_libs/zod.mjs";
import { r as formatKsh } from "./format-DTlaecQJ.mjs";
import { n as getPublicVehicle } from "./catalog.functions-CqStkhkf.mjs";
import { t as queryOptions } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cars._id-9vBJ_Gem.js
var vehicleQuery = (id, yardSlug) => queryOptions({
	queryKey: [
		"public-vehicle",
		id,
		yardSlug
	],
	queryFn: () => getPublicVehicle({ data: {
		id,
		...yardSlug ? { yardSlug } : {}
	} })
});
var $$splitComponentImporter = () => import("./cars._id-BLyrz0HB.mjs");
var $$splitNotFoundComponentImporter = () => import("./cars._id-Cg7SNs_7.mjs");
var Route = createFileRoute("/cars/$id")({
	validateSearch: object({
		ref: string().optional(),
		yard: string().optional()
	}),
	loaderDeps: ({ search: { yard } }) => ({ yard }),
	loader: async ({ context, params, deps }) => {
		if (!string().uuid().safeParse(params.id).success) throw notFound();
		const v = await context.queryClient.ensureQueryData(vehicleQuery(params.id, deps.yard));
		if (!v) throw notFound();
		return {
			title: `${v.year} ${v.make} ${v.model}`,
			price: v.price_ksh,
			yard: v.yard
		};
	},
	head: ({ loaderData }) => ({ meta: loaderData ? [
		{ title: `${loaderData.title} — ${formatKsh(loaderData.price)} | VroomLink` },
		{
			name: "description",
			content: `${loaderData.title} for ${formatKsh(loaderData.price)} on VroomLink.`
		},
		{
			property: "og:title",
			content: `${loaderData.title} | VroomLink`
		},
		{
			property: "og:description",
			content: `Available for ${formatKsh(loaderData.price)}. Book with a deposit.`
		}
	] : [{ title: "Car unavailable | VroomLink" }, {
		name: "robots",
		content: "noindex"
	}] }),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { vehicleQuery as n, Route as t };
