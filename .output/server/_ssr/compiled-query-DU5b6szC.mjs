import { A as freeze, O as createQueryId, v as RawNode } from "./sqlite-introspector-DeY-XxNH-CeT9j-yd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compiled-query-DU5b6szC.js
var CompiledQuery = freeze({ raw(sql, parameters = []) {
	return freeze({
		sql,
		query: RawNode.createWithSql(sql),
		parameters: freeze(parameters),
		queryId: createQueryId()
	});
} });
//#endregion
export { CompiledQuery as t };
