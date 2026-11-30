import { o as __toESM } from "../_runtime.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VehicleFormControls-BmwvGuN7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var inputClass = "h-10 w-full rounded-lg border bg-background px-3 font-normal";
function Field({ label, hint, wide = false, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: `space-y-1.5 text-sm font-medium ${wide ? "sm:col-span-2" : ""}`,
		children: [
			label,
			children,
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-xs font-normal text-muted-foreground",
				children: hint
			})
		]
	});
}
var onlyDigits = (value) => value.replace(/\D/g, "");
var groupDigits = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/**
* Whole-number input that shows thousands separators while typing.
* Submits the plain digits through a hidden input named `name`.
*/
function MoneyInput({ name, value, defaultValue = "", onValueChange, required, placeholder }) {
	const [inner, setInner] = (0, import_react.useState)(onlyDigits(defaultValue));
	const digits = value ?? inner;
	const inputRef = (0, import_react.useRef)(null);
	const caret = (0, import_react.useRef)(null);
	(0, import_react.useLayoutEffect)(() => {
		if (caret.current !== null && inputRef.current) {
			inputRef.current.setSelectionRange(caret.current, caret.current);
			caret.current = null;
		}
	});
	function handleChange(event) {
		const raw = event.target.value;
		const position = event.target.selectionStart ?? raw.length;
		const digitsBeforeCaret = onlyDigits(raw.slice(0, position)).length;
		const next = onlyDigits(raw).replace(/^0+(?=\d)/, "").slice(0, 12);
		const formatted = groupDigits(next);
		let seen = 0;
		let index = 0;
		while (index < formatted.length && seen < digitsBeforeCaret) {
			if (/\d/.test(formatted.charAt(index))) seen += 1;
			index += 1;
		}
		caret.current = index;
		setInner(next);
		onValueChange?.(next);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		ref: inputRef,
		type: "text",
		inputMode: "numeric",
		autoComplete: "off",
		required,
		placeholder,
		value: groupDigits(digits),
		onChange: handleChange,
		className: inputClass
	}), name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type: "hidden",
		name,
		value: digits
	})] });
}
/** Dropdown that also keeps an existing value that is not in the standard list. */
function OptionSelect({ name, options, defaultValue, required = false, placeholder = "Not specified" }) {
	const current = defaultValue ?? "";
	const extra = current && !options.includes(current) ? [current] : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
		name,
		defaultValue: current,
		required,
		className: inputClass,
		children: [!required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: "",
			children: placeholder
		}), [...options, ...extra].map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: option,
			children: option
		}, option))]
	});
}
//#endregion
export { inputClass as i, MoneyInput as n, OptionSelect as r, Field as t };
