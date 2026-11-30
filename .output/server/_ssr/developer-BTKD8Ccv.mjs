import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as getSystemStatus } from "./catalog.functions-CqStkhkf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/developer-BTKD8Ccv.js
var $$splitComponentImporter = () => import("./developer-LSFmiDot.mjs");
var Route = createFileRoute("/developer")({
	loader: () => getSystemStatus(),
	head: () => ({ meta: [{ title: "Developer Admin Panel | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
