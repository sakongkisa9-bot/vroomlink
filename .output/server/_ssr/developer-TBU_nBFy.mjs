import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getSystemStatus } from "./catalog.functions-Ciz_QOk0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/developer-TBU_nBFy.js
var $$splitComponentImporter = () => import("./developer-CYSjw5zH.mjs");
var Route = createFileRoute("/developer")({
	loader: () => getSystemStatus(),
	head: () => ({ meta: [{ title: "Developer Admin Panel | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
