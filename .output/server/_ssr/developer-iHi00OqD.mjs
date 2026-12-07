import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getSystemStatus } from "./catalog.functions-CK_omH4H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/developer-iHi00OqD.js
var $$splitComponentImporter = () => import("./developer-DvmOwQPE.mjs");
var Route = createFileRoute("/developer")({
	loader: () => getSystemStatus(),
	head: () => ({ meta: [{ title: "Developer Admin Panel | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
