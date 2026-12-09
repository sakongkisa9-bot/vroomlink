import { o as __toESM } from "../_runtime.mjs";
import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as string, v as object } from "../_libs/zod.mjs";
import { n as PLAN_LIMITS } from "./billing-plans-CyMNuO12.mjs";
import { n as brandKey, t as brandCounts } from "./brand-Bgwfee1J.mjs";
import { D as require_jsx_runtime, O as require_react, a as AlertDialogDescription$1, c as AlertDialogTitle$1, i as AlertDialogContent$1, n as AlertDialogAction$1, o as AlertDialogOverlay$1, r as AlertDialogCancel$1, s as AlertDialogPortal$1, t as AlertDialog$1 } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { _ as ArrowUp, b as ArrowDown } from "../_libs/lucide-react.mjs";
import { A as moveVehicleStage, I as reviewCustomerDepositReservation, J as updateBrokerLeadStatus, L as reviewVehicleDeal, M as recordCompletedVehicleSale, N as resetWorkerPassword, O as markBrokerCommissionPaid, P as resolveAuthenticatedPortalAccess, Q as updateDealerWorkerPhone, S as deleteYardStage, U as setWorkerCommissionRate, V as setDealerWorkerActive, Y as updateCustomerDepositSettings, Z as updateDealerCar, a as DialogContent, b as deleteDealerVehicle, c as DialogHeader, f as cn, h as createDealerWorker, i as Dialog, it as useServerFn, j as moveYardStage, k as markSalespersonCommissionPaid, l as DialogTitle, nt as updateYardCustomDomain, o as DialogDescription, p as createCarWithImportCosts, rt as updateYardStage, tt as updateYardBranding, v as createYardStage, w as getDealerDashboard, x as deleteVehicleImageUploads } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as formatKsh } from "./format-CZHx-9Vt.mjs";
import { n as PortalShell, t as MetricCard } from "./PortalShell-p-NxmVOT.mjs";
import { a as DEAL_STATUS_LABEL, d as YardMaintenanceScreen, f as isOpenDeal, i as BillingPanel, l as PAYMENT_METHOD_LABEL, n as BROKER_LEAD_STATUS_LABEL, o as DEAL_STATUS_STYLE, r as BROKER_LEAD_STATUS_STYLE, t as BROKER_LEAD_STATUSES, u as SubscriptionExpiredScreen } from "./deals-vwFmhrBV.mjs";
import { n as buttonVariants } from "./button-iKQ2kFtr.mjs";
import { i as uploadLogbookFile, n as isLogbookContentType, t as deleteUnlinkedLogbookFile } from "./logbook-BvCg7Nll.mjs";
import { i as inputClass$1, n as MoneyInput, r as OptionSelect, t as Field } from "./VehicleFormControls-BmwvGuN7.mjs";
import { t as YardQrCodeButton } from "./YardQrCodeButton-Bs1IMWI8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dealer-gk9UJsop.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AlertDialog = AlertDialog$1;
var AlertDialogPortal = AlertDialogPortal$1;
var AlertDialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay$1, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
AlertDialogOverlay.displayName = AlertDialogOverlay$1.displayName;
var AlertDialogContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props
})] }));
AlertDialogContent.displayName = AlertDialogContent$1.displayName;
var AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold", className),
	...props
}));
AlertDialogTitle.displayName = AlertDialogTitle$1.displayName;
var AlertDialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
AlertDialogDescription.displayName = AlertDialogDescription$1.displayName;
var AlertDialogAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction$1, {
	ref,
	className: cn(buttonVariants(), className),
	...props
}));
AlertDialogAction.displayName = AlertDialogAction$1.displayName;
var AlertDialogCancel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel$1, {
	ref,
	className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
	...props
}));
AlertDialogCancel.displayName = AlertDialogCancel$1.displayName;
var PRESETS = [
	"Local",
	"Japan",
	"Germany"
];
var OTHER = "__other__";
function initialChoice(value) {
	const trimmed = value?.trim() ?? "";
	if (!trimmed) return {
		choice: "",
		other: ""
	};
	const preset = PRESETS.find((name) => name.toLowerCase() === trimmed.toLowerCase());
	return preset ? {
		choice: preset,
		other: ""
	} : {
		choice: OTHER,
		other: trimmed
	};
}
/** Where the vehicle was bought. Submits a single `sourceCountry` form value. */
function PurchaseSourceField({ defaultValue, required = false, className = "" }) {
	const initial = initialChoice(defaultValue);
	const [choice, setChoice] = (0, import_react.useState)(initial.choice);
	const [other, setOther] = (0, import_react.useState)(initial.other);
	const value = choice === OTHER ? other.trim() : choice;
	const fieldClass = "h-10 w-full rounded-lg border bg-background px-3 font-normal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-y-1 text-sm font-medium ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: ["Purchased from", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: choice,
					required,
					onChange: (event) => setChoice(event.target.value),
					className: `${fieldClass} mt-1`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select where it was bought…"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Local",
							children: "Local (bought in Kenya)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Japan",
							children: "Japan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Germany",
							children: "Germany"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: OTHER,
							children: "Other country / place"
						})
					]
				})]
			}),
			choice === OTHER && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: other,
				onChange: (event) => setOther(event.target.value),
				required: true,
				maxLength: 80,
				placeholder: "Where was it bought? e.g. United Kingdom",
				"aria-label": "Other place the vehicle was purchased from",
				className: fieldClass
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "hidden",
				name: "sourceCountry",
				value
			})
		]
	});
}
var TRANSMISSIONS = [
	"Automatic",
	"Manual",
	"CVT",
	"Semi-automatic"
];
var FUELS = [
	"Petrol",
	"Diesel",
	"Hybrid",
	"Electric",
	"LPG"
];
var BODY_TYPES = [
	"SUV",
	"Sedan",
	"Hatchback",
	"Station wagon",
	"Pickup",
	"Van",
	"Minibus",
	"Coupe",
	"Convertible"
];
var DRIVES = [
	"FWD",
	"RWD",
	"4WD",
	"AWD"
];
var TITLE_STATUSES = [
	"Clean",
	"Pending transfer",
	"Foreign title",
	"Rebuilt",
	"Salvage"
];
var CONDITION_GRADES = [
	"Grade 5",
	"Grade 4.5",
	"Grade 4",
	"Grade 3.5",
	"Grade 3",
	"Excellent",
	"Good",
	"Fair",
	"Poor"
];
function Section({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3 sm:grid-cols-2",
			children
		})]
	});
}
/** Shared by the Add vehicle and Edit vehicle dialogs so both stay identical. */
function VehicleFormFields({ vehicle, stages, mediaSlot, allowVideoUrl = false }) {
	const initial = (value) => vehicle ? value ?? "" : "";
	const [costs, setCosts] = (0, import_react.useState)({
		cif: initial(vehicle?.cif_purchase_price),
		duty: initial(vehicle?.kra_import_duty),
		port: initial(vehicle?.port_clearance_fees),
		transport: initial(vehicle?.flatbed_transport)
	});
	const [sellingPrice, setSellingPrice] = (0, import_react.useState)(initial(vehicle?.selling_price));
	const [wholesalePrice, setWholesalePrice] = (0, import_react.useState)(initial(vehicle?.broker_wholesale_price));
	const totalCost = Number(costs.cif) + Number(costs.duty) + Number(costs.port) + Number(costs.transport);
	const margin = Number(sellingPrice) - totalCost;
	const showMargin = Number(sellingPrice) > 0 && totalCost > 0;
	const wholesaleExceedsRetail = Number(wholesalePrice) > 0 && Number(wholesalePrice) > Number(sellingPrice);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
			title: "Basic vehicle identification & specs",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Brand",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "brand",
						defaultValue: vehicle?.brand,
						required: true,
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Model",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "model",
						defaultValue: vehicle?.model,
						required: true,
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Year",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "year",
						type: "number",
						min: "1900",
						max: "2100",
						defaultValue: vehicle?.year,
						required: true,
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Mileage (km)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "mileageKm",
						defaultValue: vehicle ? String(vehicle.mileage_km) : "0",
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Engine (cc)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "engineCc",
						defaultValue: vehicle?.engine_cc ? String(vehicle.engine_cc) : ""
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Transmission",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionSelect, {
						name: "transmission",
						options: TRANSMISSIONS,
						defaultValue: vehicle?.transmission ?? "Automatic",
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Fuel",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionSelect, {
						name: "fuel",
						options: FUELS,
						defaultValue: vehicle?.fuel ?? "Petrol",
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Body type",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionSelect, {
						name: "bodyType",
						options: BODY_TYPES,
						defaultValue: vehicle?.body_type
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Drive",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionSelect, {
						name: "drive",
						options: DRIVES,
						defaultValue: vehicle?.drive
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Color",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "color",
						defaultValue: vehicle?.color ?? "",
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "Chassis number",
					wide: true,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Registration number",
						wide: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "registrationNumber",
							maxLength: 40,
							defaultValue: vehicle?.registration_number ?? "",
							className: inputClass$1
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "chassisNumber",
						defaultValue: vehicle?.chassis_number ?? "",
						className: inputClass$1
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
			title: "Stage & yard location",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Inventory stage",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						name: "stageId",
						defaultValue: vehicle?.stage_id ?? stages[0]?.id,
						required: true,
						className: inputClass$1,
						children: stages.map((stage) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: stage.id,
							children: stage.name
						}, stage.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Parking bay / row",
					hint: "Where it is parked in the yard, e.g. Row B - Spot 4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "bayLocation",
						maxLength: 60,
						defaultValue: vehicle?.bay_location ?? "",
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "ETA date",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "etaDate",
						type: "date",
						defaultValue: vehicle?.eta_date ?? "",
						className: inputClass$1
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
			title: "Financial & pricing data",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground sm:col-span-2",
					children: "Costs can be left blank while the car is still in transit and filled in once they are known."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "CIF purchase price (KSh)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "cifPurchasePrice",
						value: costs.cif,
						onValueChange: (cif) => setCosts((c) => ({
							...c,
							cif
						}))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "KRA import duty (KSh)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "kraImportDuty",
						value: costs.duty,
						onValueChange: (duty) => setCosts((c) => ({
							...c,
							duty
						}))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Port clearance fees (KSh)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "portClearanceFees",
						value: costs.port,
						onValueChange: (port) => setCosts((c) => ({
							...c,
							port
						}))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Local transport (KSh)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "flatbedTransport",
						value: costs.transport,
						onValueChange: (transport) => setCosts((c) => ({
							...c,
							transport
						}))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-muted p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-muted-foreground",
						children: "Total true cost"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl font-bold text-primary",
						children: formatKsh(totalCost)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Selling price (KSh)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
							name: "sellingPrice",
							value: sellingPrice,
							onValueChange: setSellingPrice,
							required: true
						})
					}), showMargin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `text-xs font-medium ${margin < 0 ? "text-destructive" : "text-muted-foreground"}`,
						children: [
							margin < 0 ? "Loss" : "Margin",
							" vs. true cost:",
							" ",
							formatKsh(Math.abs(margin)),
							" (",
							(margin / Number(sellingPrice) * 100).toFixed(1),
							"%)"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Broker wholesale price (KSh)",
					hint: "Brokers only see this car once a wholesale price is set.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "brokerWholesalePrice",
						value: wholesalePrice,
						onValueChange: setWholesalePrice
					})
				}),
				wholesaleExceedsRetail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive sm:col-span-2",
					children: "Wholesale price cannot exceed the retail listing price."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Broker commission rate (%)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "brokerCommissionRatePercent",
						type: "number",
						min: "0",
						max: "100",
						step: "0.01",
						defaultValue: initial(vehicle?.broker_commission_rate_percent),
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Booking deposit (KSh)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						name: "bookingDepositKsh",
						defaultValue: vehicle ? String(vehicle.booking_deposit_ksh) : "100000",
						required: true
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
			title: "Legal, title & source documentation",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PurchaseSourceField, {
					defaultValue: vehicle?.source_country,
					required: !vehicle,
					className: "sm:col-span-2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Source seller / auction",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "sourceSeller",
						defaultValue: vehicle?.source_seller ?? "",
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Title status",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionSelect, {
						name: "titleStatus",
						options: TITLE_STATUSES,
						defaultValue: vehicle?.title_status
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Logbook number",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "logbookNumber",
						defaultValue: vehicle?.logbook_number ?? "",
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Logbook Copy (PDF / JPG / PNG)",
					hint: vehicle?.logbook_file_url ? "A copy is on file. Choose a new file to replace it." : "Private to this yard; maximum 10 MB.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "logbookFile",
						type: "file",
						accept: "application/pdf,image/jpeg,image/png",
						className: inputClass$1
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Import entry number",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "importEntryNumber",
						defaultValue: vehicle?.import_entry_number ?? "",
						className: inputClass$1
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
			title: "Condition & media",
			children: [
				(allowVideoUrl || vehicle?.video_url) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "External video link",
					hint: "Paste a YouTube, TikTok, or Drive link to show on the public showroom.",
					wide: true,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "videoUrl",
						type: "url",
						maxLength: 500,
						defaultValue: vehicle?.video_url ?? "",
						readOnly: !allowVideoUrl,
						placeholder: "https://...",
						className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
					}), !allowVideoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs font-normal text-muted-foreground",
						children: "Editing video links requires Pro Yard or Enterprise."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Condition grade",
					wide: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionSelect, {
						name: "conditionGrade",
						options: CONDITION_GRADES,
						defaultValue: vehicle?.condition_grade
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Accident history",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						name: "accidentHistory",
						defaultValue: vehicle?.accident_history ?? "",
						className: "min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Service history",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						name: "serviceHistory",
						defaultValue: vehicle?.service_history ?? "",
						className: "min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Inspection notes",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						name: "inspectionNotes",
						defaultValue: vehicle?.inspection_notes ?? "",
						className: "min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Listing description",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						name: "description",
						maxLength: 2e3,
						defaultValue: vehicle?.description ?? "",
						className: "min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:col-span-2",
					children: mediaSlot
				})
			]
		})
	] });
}
/** Reads every field rendered by VehicleFormFields into the server payload shape. */
var text = (form, key) => String(form.get(key) ?? "").trim() || null;
var whole = (form, key) => Number(String(form.get(key) ?? "").replace(/,/g, "")) || 0;
function readVehicleForm(form) {
	return {
		brand: String(form.get("brand") ?? ""),
		model: String(form.get("model") ?? ""),
		year: Number(form.get("year")),
		mileageKm: whole(form, "mileageKm"),
		engineCc: whole(form, "engineCc") || null,
		transmission: String(form.get("transmission") ?? ""),
		fuel: String(form.get("fuel") ?? ""),
		color: text(form, "color"),
		bodyType: text(form, "bodyType"),
		drive: text(form, "drive"),
		chassisNumber: text(form, "chassisNumber"),
		registrationNumber: text(form, "registrationNumber"),
		stageId: String(form.get("stageId") ?? ""),
		bayLocation: text(form, "bayLocation"),
		etaDate: text(form, "etaDate"),
		videoUrl: text(form, "videoUrl"),
		sellingPrice: whole(form, "sellingPrice"),
		bookingDepositKsh: whole(form, "bookingDepositKsh"),
		brokerWholesalePrice: whole(form, "brokerWholesalePrice"),
		brokerCommissionRatePercent: Number(form.get("brokerCommissionRatePercent")) || 0,
		cifPurchasePrice: whole(form, "cifPurchasePrice"),
		kraImportDuty: whole(form, "kraImportDuty"),
		portClearanceFees: whole(form, "portClearanceFees"),
		flatbedTransport: whole(form, "flatbedTransport"),
		sourceCountry: text(form, "sourceCountry"),
		sourceSeller: text(form, "sourceSeller"),
		titleStatus: text(form, "titleStatus"),
		logbookNumber: text(form, "logbookNumber"),
		importEntryNumber: text(form, "importEntryNumber"),
		conditionGrade: text(form, "conditionGrade"),
		accidentHistory: text(form, "accidentHistory"),
		serviceHistory: text(form, "serviceHistory"),
		inspectionNotes: text(form, "inspectionNotes"),
		description: text(form, "description")
	};
}
function StatusPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${DEAL_STATUS_STYLE[status]}`,
		children: DEAL_STATUS_LABEL[status]
	});
}
/** Broker leads and salesperson deals awaiting an owner or manager decision. */
function DealsQueue({ deals, onChanged }) {
	const review = useServerFn(reviewVehicleDeal);
	const [busyId, setBusyId] = (0, import_react.useState)(null);
	const [rejecting, setRejecting] = (0, import_react.useState)(null);
	const [reason, setReason] = (0, import_react.useState)("");
	const [completingLead, setCompletingLead] = (0, import_react.useState)(null);
	const [completionPrice, setCompletionPrice] = (0, import_react.useState)("");
	const open = deals.filter((deal) => isOpenDeal(deal.status));
	const decided = deals.filter((deal) => !isOpenDeal(deal.status)).slice(0, 15);
	async function act(deal, action, rejectReason = null, agreedPrice) {
		setBusyId(deal.id);
		try {
			await review({ data: {
				dealId: deal.id,
				action,
				reason: rejectReason,
				...agreedPrice === void 0 ? {} : { agreedPrice }
			} });
			toast.success(action === "approve" ? "Deal approved and sale recorded." : action === "verify_deposit" ? "Deposit marked as verified." : "Deal rejected.");
			setRejecting(null);
			setCompletingLead(null);
			setReason("");
			setCompletionPrice("");
			onChanged();
		} catch (error) {
			console.error("Could not review deal", error);
			toast.error(error instanceof Error ? error.message : "Could not update the deal.");
		} finally {
			setBusyId(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Incoming Leads & Pending Deals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Broker leads and salesperson deals appear here together. Update their status or record a completed sale."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-4 lg:grid-cols-2",
					children: [open.map((deal) => {
						const list = Number(deal.list_price);
						const agreed = Number(deal.agreed_price);
						const discount = list - agreed;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "space-y-3 rounded-2xl border bg-card p-4 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "font-semibold",
										children: [
											deal.year,
											" ",
											deal.brand,
											" ",
											deal.model
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Submitted by",
											" ",
											deal.source === "broker" ? `Broker ${deal.broker_name ?? ""}`.trim() : `Salesperson ${deal.salesperson_name ?? ""}`.trim(),
											" ",
											"· ",
											new Date(deal.created_at).toLocaleDateString("en-KE")
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { status: deal.status })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
									className: "grid grid-cols-2 gap-x-4 gap-y-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-xs text-muted-foreground",
												children: "Client"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "font-medium",
												children: deal.client_name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "text-xs",
												children: deal.client_phone
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-xs text-muted-foreground",
											children: "Payment"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "font-medium",
											children: deal.payment_method ? PAYMENT_METHOD_LABEL[deal.payment_method] : "To be agreed"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-xs text-muted-foreground",
											children: "Agreed price"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "font-semibold text-primary",
											children: deal.agreed_price ? formatKsh(agreed) : "Not agreed yet"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-xs text-muted-foreground",
												children: "Listed price"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: formatKsh(list) }),
											deal.agreed_price && discount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
												className: "text-xs font-semibold text-amber-600 dark:text-amber-400",
												children: [
													formatKsh(discount),
													" discount (",
													(discount / list * 100).toFixed(1),
													"%)"
												]
											}),
											deal.agreed_price && discount < 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
												className: "text-xs text-muted-foreground",
												children: [formatKsh(-discount), " above list"]
											})
										] }),
										deal.source === "salesperson" && deal.broker_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-xs text-muted-foreground",
											children: "Broker"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: deal.broker_name })] })
									]
								}),
								!deal.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400",
									children: [
										"Pre-order: this car is still “",
										deal.stage_name,
										"” and has not reached the yard."
									]
								}),
								deal.note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: ["Note: ", deal.note]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busyId === deal.id,
											onClick: () => {
												if (deal.source === "broker" && !deal.agreed_price) {
													setCompletingLead(deal);
													setCompletionPrice(deal.list_price);
												} else act(deal, "approve");
											},
											className: "h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
											children: busyId === deal.id ? "Working…" : deal.source === "broker" ? "Convert into Completed Sale" : "Approve & record sale"
										}),
										deal.status === "PENDING" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busyId === deal.id,
											onClick: () => void act(deal, "verify_deposit"),
											className: "h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50",
											children: "Verify deposit"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busyId === deal.id,
											onClick: () => setRejecting(deal),
											className: "h-9 rounded-lg border px-3 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50",
											children: "Reject"
										})
									]
								})
							]
						}, deal.id);
					}), open.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground",
						children: "No deals are waiting for approval."
					})]
				})
			] }),
			decided.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border bg-card p-5 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Recently decided"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-2 py-2 font-semibold",
									children: "Vehicle"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-2 py-2 font-semibold",
									children: "Salesperson"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-2 py-2 font-semibold",
									children: "Agreed price"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-2 py-2 font-semibold",
									children: "Result"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y",
							children: decided.map((deal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-2 py-3 font-medium",
									children: [
										deal.year,
										" ",
										deal.brand,
										" ",
										deal.model
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-3",
									children: deal.salesperson_name ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-3",
									children: formatKsh(Number(deal.agreed_price))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-2 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { status: deal.status }), deal.rejection_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-xs text-muted-foreground",
										children: deal.rejection_reason
									})]
								})
							] }, deal.id))
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: rejecting !== null,
				onOpenChange: (next) => {
					if (!next) {
						setRejecting(null);
						setReason("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Reject this deal?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: rejecting ? `${rejecting.year} ${rejecting.brand} ${rejecting.model} for ${rejecting.client_name}. The salesperson will see your reason.` : "" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["Reason (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: reason,
							onChange: (event) => setReason(event.target.value),
							maxLength: 300,
							placeholder: "e.g. Discount too deep, deposit not received",
							className: "min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busyId !== null,
						onClick: () => rejecting && void act(rejecting, "reject", reason.trim() || null),
						className: "h-10 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50",
						children: busyId ? "Rejecting…" : "Reject deal"
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: completingLead !== null,
				onOpenChange: (next) => {
					if (!next) {
						setCompletingLead(null);
						setCompletionPrice("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Convert broker lead into a completed sale" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: completingLead ? `${completingLead.year} ${completingLead.brand} ${completingLead.model} for ${completingLead.client_name}. Confirm the final sale price.` : "" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => {
						event.preventDefault();
						if (completingLead) act(completingLead, "approve", null, Number(completionPrice));
					},
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm font-medium",
						children: ["Final sale price (KSh)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: "1",
							step: "1",
							required: true,
							value: completionPrice,
							onChange: (event) => setCompletionPrice(event.target.value),
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busyId !== null || !completionPrice,
						className: "h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: busyId ? "Recording sale…" : "Record completed sale"
					})]
				})] })
			})
		]
	});
}
var VEHICLE_IMAGE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
var IMAGE_URL_PREFIX = "/api/vehicle-images/";
var UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isVehicleImageContentType(value) {
	return VEHICLE_IMAGE_TYPES.includes(value);
}
function vehicleImageIdFromUrl(url) {
	if (!url.startsWith(IMAGE_URL_PREFIX)) return null;
	const id = url.slice(20);
	return UUID_PATTERN.test(id) ? id : null;
}
async function uploadYardLogo(file) {
	const body = new FormData();
	body.set("file", file);
	const response = await fetch("/api/yard-logo", {
		method: "POST",
		body,
		credentials: "same-origin"
	});
	const payload = await response.json().catch(() => null);
	if (!response.ok || !payload?.url) throw new Error(payload?.error ?? "Could not upload the yard logo.");
	return payload.url;
}
async function uploadVehicleImages(files) {
	if (files.length === 0) return [];
	const body = new FormData();
	for (const file of files) body.append("files", file);
	const response = await fetch("/api/vehicle-images", {
		method: "POST",
		body,
		credentials: "same-origin"
	});
	const payload = await response.json().catch(() => null);
	if (!response.ok || !payload?.urls) throw new Error(payload?.error ?? "Could not upload vehicle images.");
	return payload.urls;
}
var inputClass = "h-10 w-full rounded-lg border bg-background px-3 text-sm font-normal";
function errorMessage(error, fallback) {
	return error instanceof Error ? error.message : fallback;
}
function StageToggles({ isPublic, isAvailable, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-x-5 gap-y-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "checkbox",
				checked: isPublic,
				onChange: (event) => onChange({
					isPublic: event.target.checked,
					isAvailable
				})
			}), "Show cars on the public marketplace"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "checkbox",
				checked: isAvailable,
				onChange: (event) => onChange({
					isPublic,
					isAvailable: event.target.checked
				})
			}), "Cars here are in the yard (ready to buy)"]
		})]
	});
}
function StageRow({ stage, index, total, allStages, onChanged }) {
	const saveStage = useServerFn(updateYardStage);
	const moveStage = useServerFn(moveYardStage);
	const removeStage = useServerFn(deleteYardStage);
	const [name, setName] = (0, import_react.useState)(stage.name);
	const [isPublic, setIsPublic] = (0, import_react.useState)(stage.is_public);
	const [isAvailable, setIsAvailable] = (0, import_react.useState)(stage.is_available);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const others = allStages.filter((other) => other.id !== stage.id);
	const [moveTo, setMoveTo] = (0, import_react.useState)(others[0]?.id ?? "");
	const dirty = name.trim() !== stage.name || isPublic !== stage.is_public || isAvailable !== stage.is_available;
	async function run(action, success) {
		setBusy(true);
		try {
			await action();
			toast.success(success);
			onChanged();
		} catch (error) {
			console.error("Stage update failed", error);
			toast.error(errorMessage(error, "Could not update the stage."));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "space-y-3 rounded-xl border bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-6 text-center text-sm font-semibold text-muted-foreground",
						children: index + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: name,
						onChange: (event) => setName(event.target.value),
						maxLength: 60,
						"aria-label": "Stage name",
						className: `${inputClass} min-w-48 flex-1`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy || index === 0,
						onClick: () => void run(() => moveStage({ data: {
							stageId: stage.id,
							direction: "up"
						} }), "Stage moved up."),
						"aria-label": `Move ${stage.name} up`,
						className: "rounded-lg border p-2 hover:bg-muted disabled:opacity-40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy || index === total - 1,
						onClick: () => void run(() => moveStage({ data: {
							stageId: stage.id,
							direction: "down"
						} }), "Stage moved down."),
						"aria-label": `Move ${stage.name} down`,
						className: "rounded-lg border p-2 hover:bg-muted disabled:opacity-40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageToggles, {
				isPublic,
				isAvailable,
				onChange: (next) => {
					setIsPublic(next.isPublic);
					setIsAvailable(next.isAvailable);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy || !dirty || !name.trim(),
					onClick: () => void run(() => saveStage({ data: {
						stageId: stage.id,
						name,
						isPublic,
						isAvailable
					} }), "Stage saved."),
					className: "h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
					children: "Save"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy || others.length === 0,
					onClick: () => setDeleting(true),
					className: "h-9 rounded-lg border px-4 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50",
					children: "Delete"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: deleting,
				onOpenChange: setDeleting,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
						"Delete “",
						stage.name,
						"”?"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Every vehicle in this stage moves to the stage you pick below." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["Move vehicles to", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: moveTo,
							onChange: (event) => setMoveTo(event.target.value),
							className: inputClass,
							children: others.map((other) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: other.id,
								children: other.name
							}, other.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy || !moveTo,
						onClick: () => void run(async () => {
							await removeStage({ data: {
								stageId: stage.id,
								moveCarsToStageId: moveTo
							} });
							setDeleting(false);
						}, "Stage deleted."),
						className: "h-10 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50",
						children: busy ? "Deleting…" : "Delete stage"
					})
				] })
			})
		]
	});
}
function YardSettings({ stages, depositSettings, customDomain, customDomainAllowed, logoUrl, brandColor, documentAuditLogs, onChanged }) {
	const addStage = useServerFn(createYardStage);
	const saveDepositSettings = useServerFn(updateCustomerDepositSettings);
	const saveCustomDomain = useServerFn(updateYardCustomDomain);
	const saveBranding = useServerFn(updateYardBranding);
	const [name, setName] = (0, import_react.useState)("");
	const [isPublic, setIsPublic] = (0, import_react.useState)(true);
	const [isAvailable, setIsAvailable] = (0, import_react.useState)(false);
	const [adding, setAdding] = (0, import_react.useState)(false);
	const [depositEnabled, setDepositEnabled] = (0, import_react.useState)(depositSettings.deposit_enabled);
	const [depositAmount, setDepositAmount] = (0, import_react.useState)(depositSettings.deposit_amount_kes?.toString() ?? "");
	const [paymentMethod, setPaymentMethod] = (0, import_react.useState)(depositSettings.payment_method);
	const [paymentNumber, setPaymentNumber] = (0, import_react.useState)(depositSettings.payment_number);
	const [paymentAccount, setPaymentAccount] = (0, import_react.useState)(depositSettings.payment_account ?? "");
	const [paymentAccountName, setPaymentAccountName] = (0, import_react.useState)(depositSettings.payment_account_name);
	const [whatsappPhone, setWhatsappPhone] = (0, import_react.useState)(depositSettings.whatsapp_phone);
	const [savingDepositSettings, setSavingDepositSettings] = (0, import_react.useState)(false);
	const [domain, setDomain] = (0, import_react.useState)(customDomain ?? "");
	const [savingDomain, setSavingDomain] = (0, import_react.useState)(false);
	const [logo, setLogo] = (0, import_react.useState)(logoUrl ?? "");
	const [color, setColor] = (0, import_react.useState)(brandColor);
	const [savingBranding, setSavingBranding] = (0, import_react.useState)(false);
	const [uploadingLogo, setUploadingLogo] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDepositEnabled(depositSettings.deposit_enabled);
		setDepositAmount(depositSettings.deposit_amount_kes?.toString() ?? "");
		setPaymentMethod(depositSettings.payment_method);
		setPaymentNumber(depositSettings.payment_number);
		setPaymentAccount(depositSettings.payment_account ?? "");
		setPaymentAccountName(depositSettings.payment_account_name);
		setWhatsappPhone(depositSettings.whatsapp_phone);
	}, [
		depositSettings.deposit_enabled,
		depositSettings.deposit_amount_kes,
		depositSettings.payment_method,
		depositSettings.payment_number,
		depositSettings.payment_account,
		depositSettings.payment_account_name,
		depositSettings.whatsapp_phone
	]);
	(0, import_react.useEffect)(() => {
		setDomain(customDomain ?? "");
	}, [customDomain]);
	(0, import_react.useEffect)(() => {
		setLogo(logoUrl ?? "");
		setColor(brandColor);
	}, [logoUrl, brandColor]);
	async function saveDepositForm(event) {
		event.preventDefault();
		setSavingDepositSettings(true);
		try {
			await saveDepositSettings({ data: {
				depositEnabled,
				depositAmountKsh: depositAmount ? Number(depositAmount) : null,
				paymentMethod,
				paymentNumber,
				paymentAccount: paymentAccount.trim() || null,
				paymentAccountName,
				whatsappPhone
			} });
			toast.success("Customer deposit payment details saved.");
			onChanged();
		} catch (error) {
			console.error("Could not save customer deposit settings", error);
			toast.error(errorMessage(error, "Could not save customer deposit details."));
		} finally {
			setSavingDepositSettings(false);
		}
	}
	async function submit(event) {
		event.preventDefault();
		setAdding(true);
		try {
			await addStage({ data: {
				name,
				isPublic,
				isAvailable
			} });
			toast.success("Stage added.");
			setName("");
			setIsPublic(true);
			setIsAvailable(false);
			onChanged();
		} catch (error) {
			console.error("Could not add stage", error);
			toast.error(errorMessage(error, "Could not add the stage."));
		} finally {
			setAdding(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Yard settings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Define the stages a vehicle moves through in your yard, in order. Managers can then move any vehicle between them in one click."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => {
					event.preventDefault();
					setSavingDomain(true);
					saveCustomDomain({ data: { customDomain: domain.trim() || null } }).then(() => {
						toast.success("Custom domain setting saved.");
						onChanged();
					}).catch((error) => {
						console.error("Could not save the yard custom domain", error);
						toast.error(errorMessage(error, "Could not save the custom domain."));
					}).finally(() => setSavingDomain(false));
				},
				className: "space-y-4 rounded-xl border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Custom domain"
						}), !customDomainAllowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800",
							children: "Enterprise Feature"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Connect your own domain to the public showroom. DNS verification is required before the domain becomes active."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm font-medium",
						children: ["Domain name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: domain,
							onChange: (event) => setDomain(event.target.value),
							disabled: !customDomainAllowed,
							maxLength: 253,
							placeholder: "www.youryard.co.ke",
							className: inputClass
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: !customDomainAllowed || savingDomain,
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50",
						children: savingDomain ? "Saving…" : "Save custom domain"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => {
					event.preventDefault();
					setSavingBranding(true);
					saveBranding({ data: {
						logoUrl: logo.trim() || null,
						brandColor: color
					} }).then(() => {
						toast.success("White-label branding saved.");
						onChanged();
					}).catch((error) => {
						console.error("Could not save yard branding", error);
						toast.error(errorMessage(error, "Could not save white-label branding."));
					}).finally(() => setSavingBranding(false));
				},
				className: "space-y-4 rounded-xl border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "White-label branding"
						}), !customDomainAllowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800",
							children: "Enterprise Feature"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Use your yard logo and brand color on your showroom and workspaces."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm font-medium",
						children: ["Logo URL (paste or upload)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: logo,
							onChange: (event) => setLogo(event.target.value),
							disabled: !customDomainAllowed,
							maxLength: 2048,
							placeholder: "https://example.com/logo.png",
							className: inputClass
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm font-medium",
						children: [
							"Upload logo image",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/jpeg,image/png,image/webp",
								disabled: !customDomainAllowed || uploadingLogo,
								onChange: (event) => {
									const file = event.target.files?.[0];
									if (!file) return;
									if (file.size > 10485760) {
										toast.error("Choose an image no larger than 10 MB.");
										event.target.value = "";
										return;
									}
									setUploadingLogo(true);
									uploadYardLogo(file).then((url) => {
										setLogo(url);
										toast.success("Logo uploaded. Save branding to apply it.");
									}).catch((error) => {
										console.error("Could not upload the yard logo", error);
										toast.error(errorMessage(error, "Could not upload the yard logo."));
									}).finally(() => {
										setUploadingLogo(false);
										event.target.value = "";
									});
								},
								className: "block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-semibold"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs font-normal text-muted-foreground",
								children: "JPEG, PNG, or WebP up to 10 MB."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-3 text-sm font-medium",
						children: [
							"Brand color",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "color",
								value: color,
								onChange: (event) => setColor(event.target.value),
								disabled: !customDomainAllowed,
								"aria-label": "Brand color",
								className: "h-10 w-14 cursor-pointer rounded border bg-background p-1 disabled:cursor-not-allowed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-xs text-muted-foreground",
								children: color
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: !customDomainAllowed || savingBranding || uploadingLogo,
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50",
						children: savingBranding ? "Saving…" : "Save branding"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => void saveDepositForm(event),
				className: "space-y-4 rounded-xl border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "WhatsApp Contact & Customer Deposit Payment Details"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "These details are shown to buyers reserving vehicles that are in your yard."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm font-medium",
						children: [
							"Yard WhatsApp contact number",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "tel",
								value: whatsappPhone,
								onChange: (event) => setWhatsappPhone(event.target.value),
								maxLength: 24,
								placeholder: "07XXXXXXXX or 2547XXXXXXXX",
								className: inputClass
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs font-normal text-muted-foreground",
								children: "Buyers without a broker referral will use this number to contact your yard."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: depositEnabled,
							onChange: (event) => setDepositEnabled(event.target.checked)
						}), "Accept customer deposits through the public showroom"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Deposit amount (KSh)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: "1",
									step: "1",
									required: depositEnabled,
									value: depositAmount,
									onChange: (event) => setDepositAmount(event.target.value),
									className: inputClass
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["M-Pesa payment method", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: paymentMethod,
									onChange: (event) => setPaymentMethod(event.target.value),
									className: inputClass,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "paybill",
											children: "Paybill"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "till",
											children: "Buy Goods (Till)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "pochi",
											children: "Pochi la Biashara"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "phone",
											children: "Send Money (Phone)"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: [paymentMethod === "paybill" ? "Paybill number" : paymentMethod === "till" ? "Till number" : paymentMethod === "pochi" ? "Pochi number" : "Phone number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: paymentNumber,
									onChange: (event) => setPaymentNumber(event.target.value),
									required: depositEnabled,
									maxLength: 40,
									className: inputClass
								})]
							}),
							paymentMethod === "paybill" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Paybill account number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: paymentAccount,
									onChange: (event) => setPaymentAccount(event.target.value),
									required: depositEnabled,
									maxLength: 100,
									className: inputClass
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium sm:col-span-2",
								children: ["Official M-Pesa registered name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: paymentAccountName,
									onChange: (event) => setPaymentAccountName(event.target.value),
									required: depositEnabled,
									maxLength: 120,
									className: inputClass
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: savingDepositSettings,
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: savingDepositSettings ? "Saving…" : "Save deposit details"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-3",
				children: stages.map((stage, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageRow, {
					stage,
					index,
					total: stages.length,
					allStages: stages,
					onChanged
				}, `${stage.id}-${stage.name}-${stage.is_public}-${stage.is_available}`))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg font-semibold",
					children: "Logbook Download Audit Log"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Owner and manager downloads recorded after OTP verification."
				})] }), documentAuditLogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-dashed p-4 text-sm text-muted-foreground",
					children: "No logbook downloads have been recorded."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto rounded-xl border",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[640px] text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-muted/60",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-3 font-semibold",
									children: "Vehicle"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-3 font-semibold",
									children: "Downloaded by"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-3 font-semibold",
									children: "Role"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-3 font-semibold",
									children: "Action"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-3 font-semibold",
									children: "Date and time"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y",
							children: documentAuditLogs.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: entry.vehicle_name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-medium",
										children: entry.downloaded_by_name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground",
										children: entry.downloaded_by_email
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: entry.downloaded_by_role === "OWNER" ? "Owner" : entry.downloaded_by_role === "YARD_MANAGER" ? "Manager" : "Buyer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: entry.action_type === "verification_copy" ? "NTSA verification copy" : entry.action_type === "buyer_release" ? "Buyer logbook release" : "Original logbook download"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: new Intl.DateTimeFormat("en-KE", {
										dateStyle: "medium",
										timeStyle: "short",
										timeZone: "Africa/Nairobi"
									}).format(new Date(entry.created_at))
								})
							] }, entry.id))
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => void submit(event),
				className: "space-y-3 rounded-xl border border-dashed bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Add a stage"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: name,
						onChange: (event) => setName(event.target.value),
						required: true,
						maxLength: 60,
						placeholder: "e.g. Awaiting inspection",
						"aria-label": "New stage name",
						className: inputClass
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageToggles, {
						isPublic,
						isAvailable,
						onChange: (next) => {
							setIsPublic(next.isPublic);
							setIsAvailable(next.isAvailable);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: adding || !name.trim(),
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: adding ? "Adding…" : "Add stage"
					})
				]
			})
		]
	});
}
function CustomerDepositQueue({ reservations, onChanged }) {
	const review = useServerFn(reviewCustomerDepositReservation);
	const [busyId, setBusyId] = (0, import_react.useState)(null);
	const pending = reservations.filter((reservation) => reservation.status === "pending_verification");
	const recentlyReviewed = reservations.filter((reservation) => reservation.status !== "pending_verification").slice(0, 15);
	async function act(reservation, action) {
		if (action === "verify" && !window.confirm(`Confirm the M-Pesa payment for ${reservation.client_name} and mark this vehicle Reserved?`)) return;
		setBusyId(reservation.id);
		try {
			await review({ data: {
				reservationId: reservation.id,
				action
			} });
			toast.success(action === "verify" ? "Deposit verified and vehicle marked Reserved." : "Deposit confirmation rejected.");
			onChanged();
		} catch (error) {
			console.error("Could not review customer deposit", error);
			toast.error(error instanceof Error ? error.message : "Could not update the deposit confirmation.");
		} finally {
			setBusyId(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Customer deposit confirmations"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Verify the payment in your M-Pesa statement before reserving a vehicle."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-4 lg:grid-cols-2",
				children: [pending.map((reservation) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "space-y-3 rounded-2xl border bg-card p-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-semibold",
							children: [
								reservation.year,
								" ",
								reservation.brand,
								" ",
								reservation.model
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Submitted",
								" ",
								new Date(reservation.created_at).toLocaleString("en-KE")
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "grid grid-cols-2 gap-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs text-muted-foreground",
										children: "Buyer"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-medium",
										children: reservation.client_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: reservation.client_phone })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Amount sent"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "font-semibold",
									children: formatKsh(Number(reservation.amount_sent_kes))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "M-Pesa transaction code"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "font-mono font-semibold",
									children: reservation.transaction_code
								})] }),
								reservation.referral_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Referred by"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: reservation.referral_name })] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busyId === reservation.id,
								onClick: () => void act(reservation, "verify"),
								className: "h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
								children: busyId === reservation.id ? "Working…" : "Verify & mark Reserved"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busyId === reservation.id,
								onClick: () => void act(reservation, "reject"),
								className: "h-9 rounded-lg border px-3 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50",
								children: "Reject proof"
							})]
						})
					]
				}, reservation.id)), pending.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground",
					children: "No customer deposit confirmations need review."
				})]
			})
		] }), recentlyReviewed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border bg-card p-5 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Recently reviewed"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-2 font-semibold",
								children: "Vehicle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-2 font-semibold",
								children: "Buyer"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-2 font-semibold",
								children: "M-Pesa code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-2 font-semibold",
								children: "Status"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y",
						children: recentlyReviewed.map((reservation) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-2 py-3 font-medium",
								children: [
									reservation.year,
									" ",
									reservation.brand,
									" ",
									reservation.model
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3",
								children: reservation.client_name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3 font-mono",
								children: reservation.transaction_code
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3 capitalize",
								children: reservation.status
							})
						] }, reservation.id))
					})]
				})
			})]
		})]
	});
}
var $$splitComponentImporter = () => import("./dealer-kYEEl955.mjs");
function selectedLogbookFile(form) {
	const file = form.get("logbookFile");
	if (!(file instanceof File) || !file.name || file.size === 0) return null;
	if (!isLogbookContentType(file.type) || file.size > 10485760) throw new Error("Logbooks must be PDF, JPG, or PNG files no larger than 10 MB.");
	return file;
}
var Route = createFileRoute("/dealer")({
	validateSearch: object({ billing: string().optional() }),
	head: () => ({ meta: [{ title: "Owner Workspace | VroomLink" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
function DealerWorkspace({ expectedRole, dealerId, initialSection }) {
	const [currentRole, setCurrentRole] = (0, import_react.useState)(null);
	const [section, setSection] = (0, import_react.useState)(initialSection ?? (expectedRole === "OWNER" ? "overview" : "inventory"));
	const [costingOpen, setCostingOpen] = (0, import_react.useState)(false);
	const [costingVehicle, setCostingVehicle] = (0, import_react.useState)(null);
	const [liveDashboard, setLiveDashboard] = (0, import_react.useState)(null);
	const [loadingDashboard, setLoadingDashboard] = (0, import_react.useState)(false);
	const [lockedYardName, setLockedYardName] = (0, import_react.useState)(null);
	const [lockedYardSlug, setLockedYardSlug] = (0, import_react.useState)(null);
	const [lockedSubscriptionStatus, setLockedSubscriptionStatus] = (0, import_react.useState)(null);
	const [lockedShutdownReason, setLockedShutdownReason] = (0, import_react.useState)(null);
	const loadDashboard = useServerFn(getDealerDashboard);
	const loadPortalAccess = useServerFn(resolveAuthenticatedPortalAccess);
	const setWorkerActive = useServerFn(setDealerWorkerActive);
	const addWorker = useServerFn(createDealerWorker);
	const saveWorkerPhone = useServerFn(updateDealerWorkerPhone);
	const resetPassword = useServerFn(resetWorkerPassword);
	const [creatingWorker, setCreatingWorker] = (0, import_react.useState)(false);
	const [updatingWorkerId, setUpdatingWorkerId] = (0, import_react.useState)(null);
	const openDealCount = liveDashboard?.deals.filter((deal) => deal.status === "PENDING" || deal.status === "DEPOSIT_VERIFIED").length ?? 0;
	const pendingDepositCount = liveDashboard?.depositReservations.filter((reservation) => reservation.status === "pending_verification").length ?? 0;
	const roleLabel = {
		OWNER: "Yard owner",
		YARD_MANAGER: "Yard manager"
	}[expectedRole];
	const loadOwnerDashboard = (0, import_react.useCallback)(async (showToast = true) => {
		setLoadingDashboard(true);
		try {
			const lockedYard = (await loadPortalAccess()).yards.find((yard) => yard.role === expectedRole && yard.subscriptionLocked && (!dealerId || yard.dealerId === dealerId));
			if (lockedYard) {
				setLockedYardName(lockedYard.yardName);
				setLockedYardSlug(lockedYard.slug);
				setLockedSubscriptionStatus(lockedYard.subscriptionStatus);
				setLockedShutdownReason(lockedYard.shutdownReason);
				setLiveDashboard(null);
				setCurrentRole(null);
				return;
			}
			setLockedYardName(null);
			setLockedYardSlug(null);
			setLockedSubscriptionStatus(null);
			setLockedShutdownReason(null);
			const dashboard = await loadDashboard({ data: {
				workspaceRole: expectedRole,
				dealerId
			} });
			setLiveDashboard(dashboard);
			setCurrentRole(dashboard.currentRole);
			if (dashboard.currentRole !== expectedRole) {
				setLiveDashboard(null);
				setCurrentRole(null);
				throw new Error(`Sign in with an active ${roleLabel.toLowerCase()} account to open this page.`);
			}
			if (showToast) toast.success("Live dealer records loaded.");
		} catch (error) {
			setLiveDashboard(null);
			setCurrentRole(null);
			setLockedYardName(null);
			setLockedYardSlug(null);
			setLockedSubscriptionStatus(null);
			setLockedShutdownReason(null);
			console.error("Could not load dealer owner data", error);
			toast.error(error instanceof Error ? error.message : "Could not load records. Sign in as an authorized dealer worker.");
		} finally {
			setLoadingDashboard(false);
		}
	}, [
		dealerId,
		expectedRole,
		loadDashboard,
		loadPortalAccess,
		roleLabel
	]);
	(0, import_react.useEffect)(() => {
		loadOwnerDashboard(false);
	}, [loadOwnerDashboard]);
	(0, import_react.useEffect)(() => {
		if (currentRole !== expectedRole) return;
		const refreshVisibleDashboard = () => {
			if (document.visibilityState === "visible") loadOwnerDashboard(false);
		};
		const interval = window.setInterval(refreshVisibleDashboard, 3e4);
		document.addEventListener("visibilitychange", refreshVisibleDashboard);
		return () => {
			window.clearInterval(interval);
			document.removeEventListener("visibilitychange", refreshVisibleDashboard);
		};
	}, [
		currentRole,
		expectedRole,
		loadOwnerDashboard
	]);
	async function createLiveWorker(event) {
		event.preventDefault();
		const formElement = event.currentTarget;
		if (!liveDashboard || currentRole !== "OWNER") {
			toast.error("Load the yard as an owner before adding staff.");
			return;
		}
		const form = new FormData(formElement);
		setCreatingWorker(true);
		try {
			const name = String(form.get("workerName")).trim();
			const email = String(form.get("workerEmail")).trim();
			const workspaceRole = String(form.get("workspaceRole"));
			const phone = String(form.get("workerPhone") ?? "").trim();
			if (workspaceRole !== "BROKER" && workspaceRole !== "SALESPERSON" && workspaceRole !== "YARD_MANAGER") throw new Error("Choose a valid staff role.");
			const result = await addWorker({ data: {
				dealerId: liveDashboard.dealerId,
				fullName: name,
				email,
				workspaceRole,
				phone,
				temporaryPassword: String(form.get("temporaryPassword") ?? "") || null
			} });
			setLiveDashboard((current) => current ? {
				...current,
				staff: [...current.staff, {
					id: result.workerId,
					full_name: name,
					email,
					phone,
					workspace_role: workspaceRole,
					is_active: true,
					commission_rate_percent: "0",
					login_status: result.loginCreated ? "TEMPORARY_PASSWORD" : "NOT_SIGNED_IN"
				}]
			} : current);
			formElement.reset();
			toast.success(result.loginCreated ? `${workspaceRole === "BROKER" ? "Broker" : workspaceRole === "YARD_MANAGER" ? "Yard manager" : "Salesperson"} added. Share the temporary password privately; they must change it on first sign-in.` : `${workspaceRole === "BROKER" ? "Broker" : workspaceRole === "YARD_MANAGER" ? "Yard manager" : "Salesperson"} added. They can sign in with Google using this email.`);
		} catch (error) {
			console.error("Could not add dealer staff", error);
			toast.error(error instanceof Error ? error.message : "Could not add staff.");
		} finally {
			setCreatingWorker(false);
		}
	}
	async function resetStaffPassword(workerId, temporaryPassword) {
		if (!liveDashboard) return;
		await resetPassword({ data: {
			dealerId: liveDashboard.dealerId,
			workerId,
			temporaryPassword
		} });
		setLiveDashboard((current) => current ? {
			...current,
			staff: current.staff.map((worker) => worker.id === workerId ? {
				...worker,
				login_status: "TEMPORARY_PASSWORD"
			} : worker)
		} : current);
		toast.success("Password reset. Share the temporary password privately; they must change it on next sign-in.");
	}
	async function updateLiveWorkerAccess(workerId, isActive) {
		if (!liveDashboard) {
			toast.error("Load the authenticated yard staff list before changing worker access.");
			return;
		}
		setUpdatingWorkerId(workerId);
		try {
			await setWorkerActive({ data: {
				dealerId: liveDashboard.dealerId,
				workerId,
				isActive
			} });
			setLiveDashboard((current) => current ? {
				...current,
				staff: current.staff.map((worker) => worker.id === workerId ? {
					...worker,
					is_active: isActive
				} : worker)
			} : current);
			toast.success(isActive ? "Worker access reactivated." : "Worker access suspended.");
		} catch (error) {
			console.error("Could not update dealer worker access", error);
			toast.error(error instanceof Error ? error.message : "Could not update worker access. Owner access is required.");
		} finally {
			setUpdatingWorkerId(null);
		}
	}
	async function updateLiveWorkerPhone(workerId, phone) {
		if (!liveDashboard) return;
		try {
			await saveWorkerPhone({ data: {
				dealerId: liveDashboard.dealerId,
				workerId,
				phone
			} });
			setLiveDashboard((current) => current ? {
				...current,
				staff: current.staff.map((worker) => worker.id === workerId ? {
					...worker,
					phone
				} : worker)
			} : current);
			toast.success("Staff WhatsApp number saved.");
		} catch (error) {
			console.error("Could not save staff WhatsApp number", error);
			toast.error(error instanceof Error ? error.message : "Could not save phone number.");
		}
	}
	if (lockedYardName) {
		if (lockedSubscriptionStatus === "suspended" && lockedShutdownReason !== "subscription_expired") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardMaintenanceScreen, { yardName: lockedYardName });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscriptionExpiredScreen, {
			owner: expectedRole === "OWNER",
			yardName: lockedYardName,
			...lockedYardSlug ? { yardSlug: lockedYardSlug } : {}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PortalShell, {
		yardSlug: liveDashboard?.yardSlug,
		title: expectedRole === "OWNER" ? "Owner Workspace" : "Yard Manager Workspace",
		description: expectedRole === "OWNER" ? "Manage staff, yard inventory, sales, and all yard activity." : "Add and update vehicle listings, approve deals, record sales, and share this yard's marketplace.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold",
					children: currentRole ? `Authenticated workspace · ${expectedRole}` : loadingDashboard ? "Loading your assigned yard workspace…" : "Load your assigned yard workspace"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Workspace permissions come from your linked, active worker account."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void loadOwnerDashboard(),
					disabled: loadingDashboard,
					className: "h-10 rounded-lg border bg-background px-4 text-sm font-semibold disabled:opacity-50",
					children: loadingDashboard ? "Loading…" : liveDashboard ? "Refresh workspace" : "Load workspace"
				}),
				expectedRole === "YARD_MANAGER" && liveDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardQrCodeButton, {
					yardName: liveDashboard.yardName,
					slug: liveDashboard.yardSlug
				})
			]
		}), currentRole === expectedRole && liveDashboard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5 flex gap-2 overflow-x-auto border-b pt-2",
				children: [
					expectedRole === "OWNER" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSection("overview"),
							className: `vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "overview" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
							children: "Owner Overview"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSection("staff"),
							className: `vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "staff" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
							children: "Manage Staff"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSection("settings"),
							className: `vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "settings" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
							children: "Yard Settings"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSection("billing"),
							className: `vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "billing" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
							children: "Billing"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSection("inventory"),
						className: `vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "inventory" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
						children: "Vehicle Inventory"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSection("deals"),
						className: `vroom-tab whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${section === "deals" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
						children: ["Incoming Leads & Pending Deals", openDealCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[11px] text-primary-foreground",
							children: openDealCount
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSection("deposits"),
						className: `vroom-tab whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${section === "deposits" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
						children: ["Customer Deposits", pendingDepositCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] text-white",
							children: pendingDepositCount
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSection("sales"),
						className: `vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "sales" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`,
						children: "Completed Sales"
					})
				]
			}),
			expectedRole === "OWNER" && section === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerOverview, {
				liveCars: liveDashboard?.cars ?? null,
				ownerSummary: liveDashboard?.ownerSummary ?? null,
				stages: liveDashboard?.stages ?? []
			}) : expectedRole === "OWNER" && section === "staff" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffTable, {
				liveStaff: liveDashboard?.staff ?? null,
				planTier: liveDashboard?.planTier ?? "growth",
				loading: loadingDashboard,
				canManageStaff: currentRole === "OWNER",
				creatingWorker,
				updatingWorkerId,
				onCreateWorker: (event) => void createLiveWorker(event),
				onLoadLiveData: () => void loadOwnerDashboard(),
				onSetWorkerActive: (id, isActive) => void updateLiveWorkerAccess(id, isActive),
				onUpdateWorkerPhone: updateLiveWorkerPhone,
				onResetPassword: resetStaffPassword
			}) : expectedRole === "OWNER" && section === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardSettings, {
				stages: liveDashboard.stages,
				depositSettings: liveDashboard.depositSettings,
				customDomain: liveDashboard.customDomain,
				customDomainAllowed: liveDashboard.allowCustomDomain,
				logoUrl: liveDashboard.logoUrl,
				brandColor: liveDashboard.brandColor,
				documentAuditLogs: liveDashboard.documentAuditLogs,
				onChanged: () => void loadOwnerDashboard()
			}) : expectedRole === "OWNER" && section === "billing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingPanel, {}) : section === "inventory" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InventoryManagement, {
				dashboard: liveDashboard,
				onAddVehicle: (vehicle) => {
					setCostingVehicle(vehicle ?? null);
					setCostingOpen(true);
				},
				onSaved: () => void loadOwnerDashboard()
			}) : section === "deals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealsQueue, {
				deals: liveDashboard.deals,
				onChanged: () => void loadOwnerDashboard()
			}) : section === "deposits" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerDepositQueue, {
				reservations: liveDashboard.depositReservations,
				onChanged: () => void loadOwnerDashboard()
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SalesManagement, {
				dashboard: liveDashboard,
				onSaved: () => void loadOwnerDashboard()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CostingDialog, {
				stages: liveDashboard.stages,
				yardId: liveDashboard.dealerId,
				allowVideoUrl: liveDashboard.allowVideoUrl,
				initialVehicle: costingVehicle,
				open: costingOpen,
				onOpenChange: (open) => {
					setCostingOpen(open);
					if (!open) setCostingVehicle(null);
				},
				onSaved: () => void loadOwnerDashboard()
			}, costingOpen ? costingVehicle?.id ?? "new" : "closed")
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-dashed bg-card p-8 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-lg font-semibold",
				children: [roleLabel, " access required"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: [
					"Sign in with an email matching an active ",
					roleLabel.toLowerCase(),
					" ",
					"account for a car yard, then load this workspace."
				]
			})]
		})]
	});
}
async function createWatermarkedLogbook(blob, yardName) {
	const watermark = `COPY FOR NTSA VERIFICATION ONLY — ${yardName} — NOT VALID FOR TRANSFER`;
	const stampCanvas = document.createElement("canvas");
	stampCanvas.width = 2200;
	stampCanvas.height = 320;
	const stampContext = stampCanvas.getContext("2d");
	if (!stampContext) throw new Error("Could not create the watermark.");
	stampContext.translate(stampCanvas.width / 2, stampCanvas.height / 2);
	stampContext.rotate(-Math.PI / 10);
	stampContext.font = "bold 76px Arial, sans-serif";
	stampContext.textAlign = "center";
	stampContext.textBaseline = "middle";
	stampContext.lineWidth = 12;
	stampContext.strokeStyle = "rgba(255,255,255,0.9)";
	stampContext.strokeText(watermark, 0, 0, stampCanvas.width - 80);
	stampContext.fillStyle = "rgba(150,20,20,0.78)";
	stampContext.fillText(watermark, 0, 0, stampCanvas.width - 80);
	const stamp = await new Promise((resolve, reject) => {
		stampCanvas.toBlob((result) => {
			if (result) resolve(result);
			else reject(/* @__PURE__ */ new Error("Could not render the watermark."));
		}, "image/png");
	});
	if (blob.type === "application/pdf") {
		const { PDFDocument } = await import("../_libs/pdf-lib.mjs").then((n) => n.t);
		const pdf = await PDFDocument.load(await blob.arrayBuffer());
		const image = await pdf.embedPng(await stamp.arrayBuffer());
		for (const page of pdf.getPages()) {
			const { width, height } = page.getSize();
			const stampWidth = width * 1.2;
			const stampHeight = stampWidth * (stampCanvas.height / stampCanvas.width);
			page.drawImage(image, {
				x: (width - stampWidth) / 2,
				y: (height - stampHeight) / 2,
				width: stampWidth,
				height: stampHeight
			});
		}
		return new Blob([await pdf.save()], { type: "application/pdf" });
	}
	const source = await createImageBitmap(blob);
	const canvas = document.createElement("canvas");
	canvas.width = source.width;
	canvas.height = source.height;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Could not create the watermarked image.");
	context.drawImage(source, 0, 0);
	const fontSize = Math.max(20, Math.min(source.width / 25, 72));
	context.translate(source.width / 2, source.height / 2);
	context.rotate(-Math.PI / 10);
	context.font = `bold ${fontSize}px Arial, sans-serif`;
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.lineWidth = Math.max(3, fontSize / 7);
	context.strokeStyle = "rgba(255,255,255,0.9)";
	context.strokeText(watermark, 0, 0, source.width * 1.2);
	context.fillStyle = "rgba(150,20,20,0.78)";
	context.fillText(watermark, 0, 0, source.width * 1.2);
	source.close();
	return new Promise((resolve, reject) => {
		canvas.toBlob((result) => {
			if (result) resolve(result);
			else reject(/* @__PURE__ */ new Error("Could not render the watermarked image."));
		}, blob.type);
	});
}
function InventoryManagement({ dashboard, onAddVehicle, onSaved }) {
	const moveStage = useServerFn(moveVehicleStage);
	const removeVehicle = useServerFn(deleteDealerVehicle);
	const [editingVehicle, setEditingVehicle] = (0, import_react.useState)(null);
	const [deletingVehicle, setDeletingVehicle] = (0, import_react.useState)(null);
	const [busyCarId, setBusyCarId] = (0, import_react.useState)(null);
	const [brandFilter, setBrandFilter] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [groupBy, setGroupBy] = (0, import_react.useState)("stage");
	const [otpVehicle, setOtpVehicle] = (0, import_react.useState)(null);
	const [otpCode, setOtpCode] = (0, import_react.useState)("");
	const [otpBusy, setOtpBusy] = (0, import_react.useState)(false);
	const [otpActionType, setOtpActionType] = (0, import_react.useState)("original_download");
	const needle = query.trim().toLowerCase();
	const searched = dashboard.cars.filter((vehicle) => !needle || [
		vehicle.brand,
		vehicle.model,
		vehicle.year,
		vehicle.chassis_number,
		vehicle.bay_location
	].some((value) => String(value ?? "").toLowerCase().includes(needle)));
	const brands = brandCounts(searched.map((vehicle) => vehicle.brand));
	const activeBrand = brands.some((brand) => brand.key === brandFilter) ? brandFilter : null;
	const visible = activeBrand ? searched.filter((vehicle) => brandKey(vehicle.brand) === activeBrand) : searched;
	const stageName = (stageId) => dashboard.stages.find((stage) => stage.id === stageId)?.name ?? "";
	const columns = groupBy === "stage" ? dashboard.stages.map((stage) => ({
		key: stage.id,
		title: stage.name,
		vehicles: visible.filter((vehicle) => vehicle.stage_id === stage.id)
	})) : brandCounts(visible.map((vehicle) => vehicle.brand)).map((brand) => ({
		key: brand.key,
		title: brand.label,
		vehicles: visible.filter((vehicle) => brandKey(vehicle.brand) === brand.key)
	}));
	const vehicleLimit = PLAN_LIMITS[dashboard.planTier].maxActiveVehicles;
	const vehicleLimitReached = vehicleLimit !== null && dashboard.activeVehicleCount >= vehicleLimit;
	async function changeStage(carId, stageId) {
		setBusyCarId(carId);
		try {
			await moveStage({ data: {
				carId,
				stageId
			} });
			const stage = dashboard.stages.find((item) => item.id === stageId);
			toast.success(`Moved to ${stage?.name ?? "the new stage"}.`);
			onSaved();
		} catch (error) {
			console.error("Could not move vehicle", error);
			toast.error(error instanceof Error ? error.message : "Could not move the vehicle.");
		} finally {
			setBusyCarId(null);
		}
	}
	async function confirmDelete(vehicle) {
		setBusyCarId(vehicle.id);
		try {
			await removeVehicle({ data: { carId: vehicle.id } });
			toast.success("Vehicle deleted.");
			setDeletingVehicle(null);
			onSaved();
		} catch (error) {
			console.error("Could not delete vehicle", error);
			toast.error(error instanceof Error ? error.message : "Could not delete the vehicle.");
		} finally {
			setBusyCarId(null);
		}
	}
	async function requestLogbookOtp(vehicle, actionType) {
		setOtpBusy(true);
		try {
			const response = await fetch(`/api/vehicles/${vehicle.id}/logbook/request-otp`, {
				method: "POST",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ actionType })
			});
			const payload = await response.json().catch(() => null);
			if (!response.ok) throw new Error(payload?.error ?? "Could not request an OTP.");
			setOtpCode("");
			setOtpActionType(actionType);
			setOtpVehicle(vehicle);
			toast.success(payload?.message ?? "The owner OTP was emailed.");
		} catch (error) {
			console.error("Could not request logbook verification", error);
			toast.error(error instanceof Error ? error.message : "Could not request an OTP.");
		} finally {
			setOtpBusy(false);
		}
	}
	async function verifyLogbookOtp(event) {
		event.preventDefault();
		if (!otpVehicle) return;
		setOtpBusy(true);
		try {
			const response = await fetch(`/api/vehicles/${otpVehicle.id}/logbook/verify-otp`, {
				method: "POST",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ code: otpCode })
			});
			if (!response.ok) {
				const payload = await response.json().catch(() => null);
				throw new Error(payload?.error ?? "Could not verify the OTP.");
			}
			const sourceBlob = await response.blob();
			const blob = otpActionType === "verification_copy" ? await createWatermarkedLogbook(sourceBlob, dashboard.yardName) : sourceBlob;
			const extension = blob.type === "application/pdf" ? "pdf" : blob.type === "image/jpeg" ? "jpg" : "png";
			const objectUrl = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = objectUrl;
			link.download = `vehicle-logbook-${otpVehicle.id}.${extension}`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1e3);
			setOtpVehicle(null);
			setOtpCode("");
			toast.success(otpActionType === "verification_copy" ? "Watermarked verification copy downloaded." : "Original logbook downloaded.");
			onSaved();
		} catch (error) {
			console.error("Could not verify or download the logbook", error);
			toast.error(error instanceof Error ? error.message : "Could not verify or download the logbook.");
		} finally {
			setOtpBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Vehicle inventory"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Add vehicles, update their details, and move them between stages."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-end gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onAddVehicle(),
						disabled: vehicleLimitReached,
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50",
						children: "Add vehicle"
					}),
					vehicleLimit !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							dashboard.activeVehicleCount,
							" / ",
							vehicleLimit,
							" Active Vehicles Used"
						]
					}),
					vehicleLimitReached && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/#tiers",
						className: "text-xs font-semibold text-primary underline",
						children: "Upgrade to Pro for unlimited inventory"
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "search",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Search by model, chassis, year or bay…",
					"aria-label": "Search vehicles",
					className: "h-10 min-w-60 flex-1 rounded-lg border bg-background px-3 text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "group",
					"aria-label": "Group vehicles by",
					className: "inline-flex shrink-0 rounded-lg border bg-background p-0.5 text-sm font-semibold",
					children: ["stage", "brand"].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": groupBy === mode,
						onClick: () => setGroupBy(mode),
						className: `rounded-md px-3 py-1.5 ${groupBy === mode ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`,
						children: mode === "stage" ? "By stage" : "By brand"
					}, mode))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "group",
				"aria-label": "Filter by brand",
				className: "flex flex-wrap gap-2",
				children: [{
					key: null,
					label: "All",
					count: searched.length
				}, ...brands].map((brand) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-pressed": activeBrand === brand.key,
					onClick: () => setBrandFilter(brand.key),
					className: `rounded-full border px-3 py-1 text-sm font-medium ${activeBrand === brand.key ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"}`,
					children: [
						brand.label,
						" (",
						brand.count,
						")"
					]
				}, brand.key ?? "all"))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 md:grid-cols-2 xl:grid-cols-4",
			children: [columns.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "min-w-0 rounded-2xl border bg-muted/50 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between gap-2 px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: column.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground",
						children: column.vehicles.length
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [column.vehicles.map((vehicle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "vroom-card p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									groupBy === "brand" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mb-1.5 inline-block rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground",
										children: stageName(vehicle.stage_id)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "text-sm font-semibold",
										children: [
											vehicle.year,
											" ",
											vehicle.brand,
											" ",
											vehicle.model
										]
									}),
									vehicle.is_reserved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400",
										children: "Reserved"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm font-bold tabular-nums text-primary",
										children: formatKsh(Number(vehicle.selling_price))
									}),
									vehicle.bay_location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: ["Bay: ", vehicle.bay_location]
									}),
									vehicle.source_country && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: ["From: ", vehicle.source_country]
									}),
									vehicle.chassis_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: ["Chassis: ", vehicle.chassis_number]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex shrink-0 flex-col gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditingVehicle(vehicle),
										className: "rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted",
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onAddVehicle({
											...vehicle,
											chassis_number: null,
											logbook_number: null,
											bay_location: null
										}),
										className: "rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5",
										children: "Duplicate Unit"
									})]
								})]
							}),
							vehicle.logbook_file_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: otpBusy,
									onClick: () => void requestLogbookOtp(vehicle, "original_download"),
									className: "h-9 w-full rounded-lg border px-3 text-xs font-semibold hover:bg-muted disabled:opacity-50",
									children: otpBusy && otpActionType === "original_download" ? "Sending OTP…" : "Download Original Logbook (OTP)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: otpBusy,
									onClick: () => void requestLogbookOtp(vehicle, "verification_copy"),
									className: "h-9 w-full rounded-lg border border-primary/40 px-3 text-xs font-semibold text-primary hover:bg-primary/5 disabled:opacity-50",
									children: otpBusy && otpActionType === "verification_copy" ? "Sending OTP…" : "Download Watermarked Verification Copy"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": `Move ${vehicle.brand} ${vehicle.model} to another stage`,
									value: vehicle.stage_id,
									disabled: busyCarId === vehicle.id,
									onChange: (event) => void changeStage(vehicle.id, event.target.value),
									className: "h-8 min-w-0 flex-1 rounded-lg border bg-background px-2 text-xs disabled:opacity-50",
									children: dashboard.stages.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: option.id,
										children: option.id === vehicle.stage_id ? option.name : `Move to ${option.name}`
									}, option.id))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busyCarId === vehicle.id,
									onClick: () => setDeletingVehicle(vehicle),
									className: "h-8 shrink-0 rounded-lg border px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50",
									children: "Delete"
								})]
							})
						]
					}, vehicle.id)), column.vehicles.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-dashed bg-card/60 px-3 py-6 text-center text-xs text-muted-foreground",
						children: groupBy === "stage" ? "No vehicles at this stage" : "No vehicles"
					})]
				})]
			}, column.key)), columns.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground",
				children: "No vehicles match your search."
			})]
		}),
		" ",
		editingVehicle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditVehicleDialog, {
			vehicle: editingVehicle,
			yardId: dashboard.dealerId,
			stages: dashboard.stages,
			allowVideoUrl: dashboard.allowVideoUrl,
			onOpenChange: (open) => {
				if (!open) setEditingVehicle(null);
			},
			onSaved: () => {
				setEditingVehicle(null);
				onSaved();
			}
		}, editingVehicle.id),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: otpVehicle !== null,
			onOpenChange: (open) => {
				if (!open) {
					setOtpVehicle(null);
					setOtpCode("");
				}
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "sm:max-w-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Enter 6-Digit Owner OTP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					"The yard owner received a one-time code for",
					" ",
					otpVehicle ? `${otpVehicle.year} ${otpVehicle.brand} ${otpVehicle.model}` : "this vehicle",
					". It expires in 10 minutes."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void verifyLogbookOtp(event),
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						inputMode: "numeric",
						autoComplete: "one-time-code",
						pattern: "[0-9]{6}",
						minLength: 6,
						maxLength: 6,
						required: true,
						"aria-label": "6-digit owner OTP",
						value: otpCode,
						onChange: (event) => setOtpCode(event.currentTarget.value.replace(/\D/g, "").slice(0, 6)),
						className: "h-12 w-full rounded-lg border bg-background text-center text-xl tracking-[0.5em]"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: otpBusy || otpCode.length !== 6,
						className: "h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: otpBusy ? "Verifying…" : otpActionType === "verification_copy" ? "Verify and download watermarked copy" : "Verify and download original"
					})]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: deletingVehicle !== null,
			onOpenChange: (open) => {
				if (!open) setDeletingVehicle(null);
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this vehicle?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
				deletingVehicle ? `${deletingVehicle.year} ${deletingVehicle.brand} ${deletingVehicle.model} will be removed from your inventory and the public marketplace.` : "",
				" ",
				"Completed sales and commissions already recorded are kept."
			] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep vehicle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: (event) => {
					event.preventDefault();
					if (deletingVehicle) confirmDelete(deletingVehicle);
				},
				className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
				children: "Delete vehicle"
			})] })] })
		})
	] });
}
function EditVehicleDialog({ vehicle, yardId, stages, allowVideoUrl, onOpenChange, onSaved }) {
	const saveCar = useServerFn(updateDealerCar);
	const deleteImageUploads = useServerFn(deleteVehicleImageUploads);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [images, setImages] = (0, import_react.useState)(vehicle.images);
	const [imageFiles, setImageFiles] = (0, import_react.useState)([]);
	async function submit(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		let uploadedImages = [];
		let uploadedLogbookUrl = null;
		setBusy(true);
		try {
			if (!stages.some((stage) => stage.id === form.get("stageId"))) throw new Error("Choose a valid inventory stage.");
			uploadedImages = await uploadVehicleImages(imageFiles);
			const logbookFile = selectedLogbookFile(form);
			if (logbookFile) uploadedLogbookUrl = await uploadLogbookFile(logbookFile, yardId);
			const nextImages = [...images, ...uploadedImages];
			await saveCar({ data: {
				...readVehicleForm(form),
				dealerId: yardId,
				carId: vehicle.id,
				images: nextImages,
				logbookFileUrl: uploadedLogbookUrl ?? vehicle.logbook_file_url ?? null
			} });
			uploadedImages = [];
			uploadedLogbookUrl = null;
			const removedImageIds = vehicle.images.filter((image) => !images.includes(image)).map(vehicleImageIdFromUrl).filter((id) => id !== null);
			if (removedImageIds.length > 0) try {
				await deleteImageUploads({ data: { imageIds: removedImageIds } });
			} catch (error) {
				console.error("Could not clean up removed vehicle images", error);
				toast.error("Vehicle saved, but removed image files could not be cleaned up.");
			}
			toast.success("Vehicle details updated.");
			onSaved();
		} catch (error) {
			const orphanedIds = uploadedImages.map(vehicleImageIdFromUrl).filter((id) => id !== null);
			if (orphanedIds.length > 0) try {
				await deleteImageUploads({ data: { imageIds: orphanedIds } });
			} catch (cleanupError) {
				console.error("Could not clean up vehicle image uploads", cleanupError);
			}
			if (uploadedLogbookUrl) try {
				await deleteUnlinkedLogbookFile(uploadedLogbookUrl);
			} catch (cleanupError) {
				console.error("Could not clean up the logbook upload", cleanupError);
				toast.error("The vehicle was not saved, and the uploaded logbook may need cleanup.");
			}
			console.error("Could not update vehicle details", error);
			toast.error(error instanceof Error ? error.message : "Could not update vehicle.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] overflow-y-auto sm:max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Edit vehicle details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					"Update the listing details for ",
					vehicle.year,
					" ",
					vehicle.brand,
					" ",
					vehicle.model,
					"."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VehicleFormFields, {
						vehicle,
						stages,
						allowVideoUrl,
						mediaSlot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-sm font-medium",
							children: [
								"Vehicle photos",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
									children: images.map((image, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative aspect-[4/3] overflow-hidden rounded-md border",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: image,
											alt: `Vehicle photo ${index + 1}`,
											className: "h-full w-full object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Remove photo ${index + 1}`,
											onClick: () => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index)),
											className: "absolute right-1 top-1 rounded bg-background/90 px-2 py-1 text-xs",
											children: "Remove"
										})]
									}, `${image}-${index}`))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp",
									multiple: true,
									onChange: (event) => {
										const selected = Array.from(event.currentTarget.files ?? []);
										const invalidFile = selected.find((file) => !isVehicleImageContentType(file.type) || file.size > 10485760);
										if (invalidFile) toast.error(`${invalidFile.name} must be JPEG, PNG, or WebP and no larger than 10 MB.`);
										else if (images.length + imageFiles.length + selected.length > 12) toast.error("Add up to 12 vehicle images.");
										else setImageFiles((current) => [...current, ...selected]);
										event.currentTarget.value = "";
									},
									className: "block w-full rounded-lg border bg-background px-3 py-2 font-normal"
								}),
								imageFiles.map((file, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: file.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setImageFiles((current) => current.filter((_, fileIndex) => fileIndex !== index)),
										children: "Remove"
									})]
								}, `${file.name}-${file.lastModified}`))
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: busy ? "Saving…" : "Save changes"
					})]
				}),
				" "
			]
		})
	});
}
function SalesManagement({ dashboard, onSaved }) {
	const saveSale = useServerFn(recordCompletedVehicleSale);
	const payCommission = useServerFn(markSalespersonCommissionPaid);
	const payBrokerCommission = useServerFn(markBrokerCommissionPaid);
	const setBrokerLeadStatus = useServerFn(updateBrokerLeadStatus);
	const [payingSaleId, setPayingSaleId] = (0, import_react.useState)(null);
	const [payingBrokerSaleId, setPayingBrokerSaleId] = (0, import_react.useState)(null);
	const [releaseSale, setReleaseSale] = (0, import_react.useState)(null);
	const [releaseUrl, setReleaseUrl] = (0, import_react.useState)(null);
	const [releaseBusy, setReleaseBusy] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [includePreOrder, setIncludePreOrder] = (0, import_react.useState)(false);
	const [payoutFilter, setPayoutFilter] = (0, import_react.useState)("all");
	const [selectedCarId, setSelectedCarId] = (0, import_react.useState)("");
	const stageById = new Map(dashboard.stages.map((stage) => [stage.id, stage]));
	const readyCars = dashboard.cars.filter((car) => stageById.get(car.stage_id)?.is_available);
	const earlyCars = dashboard.cars.filter((car) => !stageById.get(car.stage_id)?.is_available);
	const availableCars = includePreOrder ? [...readyCars, ...earlyCars] : readyCars;
	const effectiveCarId = availableCars.some((car) => car.id === selectedCarId) ? selectedCarId : availableCars[0]?.id ?? "";
	const selectedEarlyCar = earlyCars.find((car) => car.id === effectiveCarId);
	const activeBrokers = dashboard.staff.filter((worker) => worker.workspace_role === "BROKER" && worker.is_active);
	const visibleSales = dashboard.sales.filter((sale) => payoutFilter === "all" || Number(sale.commission_amount ?? 0) > 0 && !sale.broker_commission_paid_at || Number(sale.salesperson_commission_amount ?? 0) > 0 && !sale.salesperson_commission_paid_at);
	async function markPaid(saleId) {
		setPayingSaleId(saleId);
		try {
			await payCommission({ data: { saleId } });
			toast.success("Salesperson commission marked as paid.");
			onSaved();
		} catch (error) {
			console.error("Could not mark commission paid", error);
			toast.error(error instanceof Error ? error.message : "Could not mark the commission as paid.");
		} finally {
			setPayingSaleId(null);
		}
	}
	async function markBrokerPaid(saleId) {
		setPayingBrokerSaleId(saleId);
		try {
			await payBrokerCommission({ data: { saleId } });
			toast.success("Broker commission marked as paid.");
			onSaved();
		} catch (error) {
			console.error("Could not mark broker commission paid", error);
			toast.error(error instanceof Error ? error.message : "Could not mark the broker commission as paid.");
		} finally {
			setPayingBrokerSaleId(null);
		}
	}
	async function changeBrokerLeadStatus(leadId, status) {
		try {
			await setBrokerLeadStatus({ data: {
				leadId,
				status
			} });
			toast.success("Broker lead progress updated.");
			onSaved();
		} catch (error) {
			console.error("Could not update broker lead", error);
			toast.error(error instanceof Error ? error.message : "Could not update broker lead progress.");
		}
	}
	async function changeLogbookTransferStatus(saleId, status) {
		try {
			const response = await fetch(`/api/sales/${saleId}/logbook-transfer`, {
				method: "PATCH",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ status })
			});
			const payload = await response.json().catch(() => null);
			if (!response.ok) throw new Error(payload?.error ?? "Could not update transfer status.");
			toast.success("Logbook transfer status updated.");
			onSaved();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not update transfer status.");
			onSaved();
		}
	}
	async function createBuyerRelease(event) {
		event.preventDefault();
		if (!releaseSale) return;
		setReleaseBusy(true);
		try {
			const form = new FormData(event.currentTarget);
			const response = await fetch(`/api/sales/${releaseSale.id}/logbook-release`, {
				method: "POST",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					buyerName: form.get("buyerName"),
					buyerEmail: form.get("buyerEmail"),
					buyerPhone: form.get("buyerPhone")
				})
			});
			const payload = await response.json().catch(() => null);
			if (!response.ok || !payload?.handoverUrl) throw new Error(payload?.error ?? "Could not create buyer handover link.");
			setReleaseUrl(payload.handoverUrl);
			toast.success(payload.message ?? "Buyer OTP sent.");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not create buyer handover link.");
		} finally {
			setReleaseBusy(false);
		}
	}
	async function submitSale(event) {
		event.preventDefault();
		const formElement = event.currentTarget;
		const form = new FormData(formElement);
		setBusy(true);
		try {
			const result = await saveSale({ data: {
				carId: String(form.get("carId")),
				brokerWorkerId: String(form.get("brokerWorkerId") ?? "") || null,
				salespersonWorkerId: String(form.get("salespersonWorkerId") ?? "") || null,
				allowPreOrder: Boolean(selectedEarlyCar),
				finalSalePrice: Number(form.get("finalSalePrice"))
			} });
			toast.success(form.get("brokerWorkerId") ? `Completed sale recorded. Broker commission: ${formatKsh(result.commissionAmountKsh)}.` : "Completed sale recorded.");
			formElement.reset();
			setIncludePreOrder(false);
			setSelectedCarId("");
			onSaved();
		} catch (error) {
			console.error("Could not record completed vehicle sale", error);
			toast.error(error instanceof Error ? error.message : "Could not record completed vehicle sale.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			dashboard.brokerLeads.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border bg-card p-5 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Broker customer leads"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-3 md:grid-cols-2",
					children: dashboard.brokerLeads.map((lead) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-xl border p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: lead.customer_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										lead.customer_phone,
										" · ",
										lead.broker_name
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `rounded-full px-2.5 py-1 text-xs font-semibold ${BROKER_LEAD_STATUS_STYLE[lead.status]}`,
									children: BROKER_LEAD_STATUS_LABEL[lead.status]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm",
								children: [
									lead.year,
									" ",
									lead.brand,
									" ",
									lead.model
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "mt-3 block text-xs font-medium text-muted-foreground",
								children: ["Lead progress", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: lead.status,
									onChange: (event) => void changeBrokerLeadStatus(lead.id, event.target.value),
									className: "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm text-foreground",
									children: BROKER_LEAD_STATUSES.map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: status,
										children: BROKER_LEAD_STATUS_LABEL[status]
									}, status))
								})]
							})
						]
					}, lead.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => void submitSale(event),
				className: "max-w-3xl rounded-2xl border bg-card p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Record a completed sale"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "The database snapshots the vehicle's configured commission rate and calculates commission from the final sale price."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 grid gap-4 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1.5 text-sm font-medium",
										children: ["Vehicle", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											name: "carId",
											required: true,
											value: effectiveCarId,
											onChange: (event) => setSelectedCarId(event.target.value),
											disabled: availableCars.length === 0,
											className: "h-10 w-full rounded-lg border bg-background px-3 font-normal disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
												label: "In the yard",
												children: readyCars.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: car.id,
													children: [
														car.year,
														" ",
														car.brand,
														" ",
														car.model
													]
												}, car.id))
											}), includePreOrder && earlyCars.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
												label: "Not yet in the yard (pre-order)",
												children: earlyCars.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: car.id,
													children: [
														car.year,
														" ",
														car.brand,
														" ",
														car.model,
														" —",
														" ",
														stageById.get(car.stage_id)?.name
													]
												}, car.id))
											})]
										})]
									}),
									earlyCars.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2 text-xs text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: includePreOrder,
												onChange: (event) => setIncludePreOrder(event.target.checked)
											}),
											"Also show cars not yet in the yard (",
											earlyCars.length,
											") for pre-order sales"
										]
									}),
									selectedEarlyCar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600 dark:text-amber-400",
										children: [
											"This car is still “",
											stageById.get(selectedEarlyCar.stage_id)?.name,
											"” and has not reached the yard. Recording it now is a pre-order sale."
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Final sale price (KSh)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "finalSalePrice",
									type: "number",
									min: "1",
									step: "1",
									required: true,
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Salesperson", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									name: "salespersonWorkerId",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Direct / walk-in (no salesperson)"
									}), dashboard.salespeople.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: person.id,
										children: [person.full_name, person.workspace_role === "SALESPERSON" ? "" : person.workspace_role === "YARD_MANAGER" ? " (manager)" : " (owner)"]
									}, person.id))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1.5 text-sm font-medium",
								children: ["Broker", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									name: "brokerWorkerId",
									className: "h-10 w-full rounded-lg border bg-background px-3 font-normal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "No broker attribution"
									}), activeBrokers.map((worker) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: worker.id,
										children: worker.full_name
									}, worker.id))]
								})]
							})
						]
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy || availableCars.length === 0,
						className: "mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: busy ? "Recording…" : "Record completed sale"
					}),
					availableCars.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: dashboard.cars.length === 0 ? "No unsold vehicles are available to record." : "No vehicles are in the yard yet. Tick the pre-order option above to record a sale on a car that has not arrived."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "vroom-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Completed sales"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "group",
						"aria-label": "Filter completed sales",
						className: "mt-3 flex flex-wrap gap-2",
						children: ["all", "pending"].map((filter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": payoutFilter === filter,
							onClick: () => setPayoutFilter(filter),
							className: `rounded-full border px-3 py-1.5 text-xs font-semibold ${payoutFilter === filter ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"}`,
							children: filter === "all" ? "All sales" : "Pending payouts"
						}, filter))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "vroom-table w-full text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Vehicle"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Sale price"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Salesperson"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Broker"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Broker commission"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Salesperson commission"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Date"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Logbook Transfer Status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-3 font-semibold",
										children: "Buyer handover"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y",
								children: [visibleSales.map((sale) => {
									const personCommission = Number(sale.salesperson_commission_amount ?? 0);
									const brokerCommission = Number(sale.commission_amount ?? 0);
									const soldDate = sale.sold_at ? new Date(sale.sold_at) : null;
									const soldDateLabel = soldDate && !Number.isNaN(soldDate.getTime()) ? soldDate.toLocaleDateString("en-KE") : "—";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-2 py-3 font-medium",
											children: [
												sale.year ?? "",
												" ",
												sale.brand ?? "Vehicle",
												" ",
												sale.model ?? ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3 tabular-nums",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tabular-nums",
												children: formatKsh(Number(sale.final_sale_price ?? 0))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: sale.salesperson_name || "Direct / walk-in"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: sale.broker_name || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: brokerCommission > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-semibold text-primary",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "tabular-nums",
														children: formatKsh(brokerCommission)
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-xs font-normal text-muted-foreground",
														children: [Number(sale.commission_rate_percent ?? 0), "%"]
													})]
												}), sale.broker_commission_paid_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400",
													children: "Paid"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: payingBrokerSaleId === sale.id,
													onClick: () => void markBrokerPaid(sale.id),
													className: "block rounded-lg border px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50",
													children: payingBrokerSaleId === sale.id ? "Saving…" : "Mark Paid"
												})]
											}) : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: personCommission > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-semibold text-primary",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "tabular-nums",
															children: formatKsh(personCommission)
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-xs text-muted-foreground",
														children: [Number(sale.salesperson_commission_rate_percent ?? 0), "%"]
													}),
													sale.salesperson_commission_paid_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400",
														children: "Paid"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: payingSaleId === sale.id,
														onClick: () => void markPaid(sale.id),
														className: "rounded-lg border px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50",
														children: payingSaleId === sale.id ? "Saving…" : "Mark Paid"
													})
												]
											}) : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: soldDateLabel
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": `Logbook transfer status for ${sale.year} ${sale.brand} ${sale.model}`,
												value: sale.logbook_transfer_status,
												onChange: (event) => void changeLogbookTransferStatus(sale.id, event.target.value),
												className: "h-8 max-w-56 rounded-full border border-primary/30 bg-primary/5 px-2 text-xs font-semibold text-primary",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "awaiting_clearance",
														children: "Awaiting Full Clearance"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "ready_for_tims",
														children: "Ready for NTSA Transfer"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "transferred",
														children: "Transferred on TIMS"
													})
												]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: sale.logbook_file_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setReleaseUrl(null);
													setReleaseSale(sale);
												},
												className: "whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:bg-muted",
												children: "Release Logbook to Buyer"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: "No logbook on file"
											})
										})
									] }, sale.id);
								}), visibleSales.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 9,
									className: "px-2 py-6 text-center text-muted-foreground",
									children: dashboard.sales.length === 0 ? "No completed sales have been recorded for this yard." : "No pending commission payouts."
								}) })]
							})]
						})
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
						open: releaseSale !== null,
						onOpenChange: (open) => {
							if (!open) {
								setReleaseSale(null);
								setReleaseUrl(null);
							}
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
							className: "sm:max-w-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Release Logbook to Buyer" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: releaseSale ? `${releaseSale.year} ${releaseSale.brand} ${releaseSale.model}` : "Enter the buyer's details to send a secure handover link." })] }), releaseUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm",
										children: "The secure link and six-digit OTP have been sent to the buyer. The link expires in 24 hours."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										"aria-label": "Buyer handover link",
										readOnly: true,
										value: releaseUrl,
										onFocus: (event) => event.currentTarget.select(),
										className: "h-10 w-full rounded-lg border bg-muted px-3 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: releaseUrl,
										target: "_blank",
										rel: "noreferrer",
										className: "inline-flex h-9 items-center rounded-lg border px-3 text-sm font-semibold hover:bg-muted",
										children: "Open handover page"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (event) => void createBuyerRelease(event),
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1.5 text-sm font-medium",
										children: ["Buyer Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "buyerName",
											required: true,
											maxLength: 120,
											className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1.5 text-sm font-medium",
										children: ["Buyer Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "buyerEmail",
											type: "email",
											required: true,
											maxLength: 254,
											defaultValue: releaseSale?.buyer_email ?? "",
											className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1.5 text-sm font-medium",
										children: ["Buyer Phone (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "buyerPhone",
											type: "tel",
											maxLength: 40,
											defaultValue: releaseSale?.buyer_phone ?? "",
											className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: releaseBusy,
										className: "h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
										children: releaseBusy ? "Sending buyer handover…" : "Generate link and send OTP"
									})
								]
							})]
						})
					})
				]
			})
		]
	});
}
function OwnerOverview({ liveCars, ownerSummary, stages }) {
	const inventoryValue = liveCars?.reduce((total, car) => total + Number(car.selling_price), 0) ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Yard listed inventory value",
					value: liveCars ? formatKsh(inventoryValue) : "—",
					detail: "Current asking prices for this yard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Total Capital Invested",
					value: ownerSummary ? formatKsh(Number(ownerSummary.total_capital_invested ?? 0)) : "—",
					detail: "True cost of unsold, active stock"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Completed Sales Net Profit",
					value: ownerSummary ? formatKsh(Number(ownerSummary.completed_sales_net_profit ?? 0)) : "—",
					detail: "Sale price less true cost and commissions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Vehicles in yard fleet",
					value: liveCars ? String(liveCars.length) : "—",
					detail: "Current unsold inventory"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border bg-card p-5 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Fleet pipeline"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: liveCars ? "Live vehicle counts by import stage" : "Load live data to view this yard's fleet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 space-y-3",
					children: stages.map((stage) => {
						const count = liveCars?.filter((car) => car.stage_id === stage.id).length ?? 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stage.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: liveCars ? count : "—"
							})]
						}, stage.id);
					})
				})
			]
		}) })]
	});
}
function CommissionRateCell({ workerId, rate, canEdit, onSaved }) {
	const saveRate = useServerFn(setWorkerCommissionRate);
	const [value, setValue] = (0, import_react.useState)(String(Number(rate)));
	const [saving, setSaving] = (0, import_react.useState)(false);
	const dirty = Number(value) !== Number(rate);
	async function save() {
		setSaving(true);
		try {
			await saveRate({ data: {
				workerId,
				ratePercent: Number(value)
			} });
			toast.success("Commission rate saved. It applies to future sales.");
			onSaved();
		} catch (error) {
			console.error("Could not save commission rate", error);
			toast.error(error instanceof Error ? error.message : "Could not save the commission rate.");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "number",
				min: "0",
				max: "100",
				step: "0.01",
				value,
				disabled: !canEdit,
				onChange: (event) => setValue(event.target.value),
				"aria-label": "Salesperson commission rate (%)",
				className: "h-8 w-20 rounded-lg border bg-background px-2 text-sm disabled:opacity-50"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: "%"
			}),
			dirty && canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: saving || value === "" || Number(value) > 100,
				onClick: () => void save(),
				className: "rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-50",
				children: saving ? "Saving…" : "Save"
			})
		]
	});
}
function WorkerPhoneCell({ workerId, phone, disabled, onSave }) {
	const [value, setValue] = (0, import_react.useState)(phone);
	const [saving, setSaving] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		setSaving(true);
		try {
			await onSave(workerId, value.trim());
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (event) => void submit(event),
		className: "flex gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "tel",
			value,
			onChange: (event) => setValue(event.target.value),
			"aria-label": "Broker or salesperson WhatsApp number",
			title: value.trim() ? void 0 : "WhatsApp number not configured yet",
			maxLength: 24,
			disabled: disabled || saving,
			className: "h-9 min-w-32 rounded-lg border bg-background px-2 text-xs"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "submit",
			disabled: disabled || saving || value.trim() === phone,
			className: "rounded-lg border px-2 text-xs font-semibold disabled:opacity-50",
			children: saving ? "Saving…" : "Save"
		})]
	});
}
function StaffTable({ liveStaff, planTier, loading, canManageStaff, creatingWorker, updatingWorkerId, onCreateWorker, onLoadLiveData, onSetWorkerActive, onUpdateWorkerPhone, onResetPassword }) {
	const [resetTarget, setResetTarget] = (0, import_react.useState)(null);
	const [resetPassword, setResetPassword] = (0, import_react.useState)("");
	const [resetting, setResetting] = (0, import_react.useState)(false);
	const [newWorkerRole, setNewWorkerRole] = (0, import_react.useState)("YARD_MANAGER");
	const limits = PLAN_LIMITS[planTier];
	const activeRoleCounts = {
		YARD_MANAGER: liveStaff?.filter((staff) => staff.workspace_role === "YARD_MANAGER" && staff.is_active).length ?? 0,
		SALESPERSON: liveStaff?.filter((staff) => staff.workspace_role === "SALESPERSON" && staff.is_active).length ?? 0,
		BROKER: liveStaff?.filter((staff) => staff.workspace_role === "BROKER" && staff.is_active).length ?? 0
	};
	const roleLimits = {
		YARD_MANAGER: limits.maxManagers,
		SALESPERSON: limits.maxSalespeople,
		BROKER: limits.maxBrokers
	};
	const roleIsFull = (role) => roleLimits[role] !== null && activeRoleCounts[role] >= (roleLimits[role] ?? 0);
	const availableRoles = [
		"YARD_MANAGER",
		"SALESPERSON",
		"BROKER"
	].filter((role) => !roleIsFull(role));
	const selectedWorkerRole = roleIsFull(newWorkerRole) ? availableRoles[0] ?? newWorkerRole : newWorkerRole;
	const formatRoleCount = (role, limit) => `${activeRoleCounts[role]}/${limit ?? "Unlimited"}`;
	const staffRows = liveStaff ? liveStaff.map((staff) => ({
		id: staff.id,
		name: staff.full_name,
		email: staff.email,
		phone: staff.phone,
		role: staff.workspace_role,
		is_active: staff.is_active,
		loginStatus: staff.login_status,
		commissionRate: staff.commission_rate_percent
	})) : [];
	async function submitReset(event) {
		event.preventDefault();
		if (!resetTarget) return;
		setResetting(true);
		try {
			await onResetPassword(resetTarget.id, resetPassword);
			setResetTarget(null);
			setResetPassword("");
		} catch (error) {
			console.error("Could not reset the staff password", error);
			toast.error(error instanceof Error ? error.message : "Could not reset the password.");
		} finally {
			setResetting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "vroom-card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Manage Staff"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: liveStaff ? "The owner controls staff access and creates broker and salesperson accounts. Click a status to suspend or reactivate access." : "Load live staff records to manage this yard's worker access."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onLoadLiveData,
				disabled: loading,
				className: "mb-4 rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50",
				children: loading ? "Loading…" : liveStaff ? "Refresh live staff" : "Load live staff"
			}),
			liveStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-4 text-sm font-medium text-muted-foreground",
				children: [
					"Managers: ",
					formatRoleCount("YARD_MANAGER", limits.maxManagers),
					" • Salespeople: ",
					formatRoleCount("SALESPERSON", limits.maxSalespeople),
					" • Brokers: ",
					formatRoleCount("BROKER", limits.maxBrokers)
				]
			}),
			canManageStaff && liveStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: onCreateWorker,
				className: "mb-5 grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2 sm:items-end",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["Staff full name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "workerName",
							required: true,
							minLength: 2,
							maxLength: 160,
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["Staff sign-in email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "workerEmail",
							type: "email",
							required: true,
							maxLength: 254,
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["Role", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "workspaceRole",
							required: true,
							value: selectedWorkerRole,
							onChange: (event) => setNewWorkerRole(event.target.value),
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "YARD_MANAGER",
									disabled: roleIsFull("YARD_MANAGER"),
									children: [
										"Yard manager (",
										formatRoleCount("YARD_MANAGER", limits.maxManagers),
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "SALESPERSON",
									disabled: roleIsFull("SALESPERSON"),
									children: [
										"Salesperson (",
										formatRoleCount("SALESPERSON", limits.maxSalespeople),
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "BROKER",
									disabled: roleIsFull("BROKER"),
									children: [
										"Broker (",
										formatRoleCount("BROKER", limits.maxBrokers),
										")"
									]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["WhatsApp phone (brokers / salespeople)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "workerPhone",
							type: "tel",
							maxLength: 24,
							placeholder: "07XXXXXXXX or 2547XXXXXXXX",
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1.5 text-sm font-medium",
						children: ["Temporary password (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "temporaryPassword",
							type: "text",
							autoComplete: "off",
							minLength: 8,
							maxLength: 128,
							placeholder: "Leave blank to use Google sign-in",
							className: "h-10 w-full rounded-lg border bg-background px-3 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: creatingWorker || roleIsFull(selectedWorkerRole),
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: creatingWorker ? "Adding…" : "Add staff account"
					}),
					availableRoles.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive sm:col-span-2",
						children: "All staff roles are at their plan limits. Upgrade to add more staff."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "vroom-table w-full min-w-[880px] text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Role"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "WhatsApp phone"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Commission"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Sign-in"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Action"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y",
						children: [
							staffRows.map((staff) => {
								const inactive = !staff.is_active;
								const owner = staff.role === "OWNER";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4 font-medium",
										children: staff.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: staff.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: staff.role === "YARD_MANAGER" ? "Yard manager" : staff.role === "SALESPERSON" ? "Salesperson" : staff.role === "BROKER" ? "Broker" : "Owner"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: staff.role === "BROKER" || staff.role === "SALESPERSON" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkerPhoneCell, {
											workerId: staff.id,
											phone: staff.phone,
											disabled: !canManageStaff || inactive,
											onSave: onUpdateWorkerPhone
										}, `${staff.id}-${staff.phone}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "—"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: staff.role === "SALESPERSON" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommissionRateCell, {
											workerId: staff.id,
											rate: staff.commissionRate,
											canEdit: canManageStaff && !inactive,
											onSaved: onLoadLiveData
										}, `${staff.id}-${staff.commissionRate}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "—"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: !canManageStaff || owner || updatingWorkerId === staff.id,
											"aria-label": `${inactive ? "Reactivate" : "Suspend"} access for ${staff.name}`,
											title: owner ? "Owner access cannot be changed here" : inactive ? "Reactivate this worker's access" : "Suspend this worker's access",
											onClick: () => onSetWorkerActive(staff.id, inactive),
											className: `rounded-full px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-70 ${inactive ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`,
											children: updatingWorkerId === staff.id ? "Saving…" : inactive ? "Suspended" : "Active"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4 text-xs",
										children: staff.loginStatus === "TEMPORARY_PASSWORD" ? "Temporary password pending" : staff.loginStatus === "PASSWORD" ? "Password set" : staff.loginStatus === "GOOGLE" ? "Google" : staff.loginStatus === "GOOGLE_AND_PASSWORD" ? "Google + password" : "Not signed in yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-2",
											children: !owner && !inactive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: staff.loginStatus === "GOOGLE" || staff.loginStatus === "GOOGLE_AND_PASSWORD",
												title: staff.loginStatus === "GOOGLE" || staff.loginStatus === "GOOGLE_AND_PASSWORD" ? "Signs in with Google; no reset needed" : "Set a new temporary password",
												onClick: () => setResetTarget({
													id: staff.id,
													name: staff.name
												}),
												className: "rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40",
												children: "Reset password"
											})
										})
									})
								] }, staff.id);
							}),
							liveStaff?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 8,
								className: "px-3 py-6 text-center text-sm text-muted-foreground",
								children: "No workers are registered for this yard."
							}) }),
							liveStaff === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 8,
								className: "px-3 py-6 text-center text-sm text-muted-foreground",
								children: "Load live staff records to see available accounts."
							}) })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: resetTarget !== null,
				onOpenChange: (open) => {
					if (!open) {
						setResetTarget(null);
						setResetPassword("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Reset password for ", resetTarget?.name] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Passwords are stored encrypted, so they can't be viewed. Set a new temporary password and share it privately; they'll be asked to choose their own on next sign-in." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submitReset,
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						autoComplete: "off",
						required: true,
						minLength: 8,
						maxLength: 128,
						value: resetPassword,
						onChange: (event) => setResetPassword(event.target.value),
						placeholder: "New temporary password (8+ characters)",
						className: "h-10 w-full rounded-lg border bg-background px-3"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: resetting,
						className: "h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: resetting ? "Resetting…" : "Reset password"
					})]
				})] })
			})
		]
	});
}
function CostingDialog({ stages, yardId, allowVideoUrl, initialVehicle, open, onOpenChange, onSaved }) {
	const saveCar = useServerFn(createCarWithImportCosts);
	const deleteImageUploads = useServerFn(deleteVehicleImageUploads);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [images, setImages] = (0, import_react.useState)(initialVehicle?.images ?? []);
	const [imageFiles, setImageFiles] = (0, import_react.useState)([]);
	async function submit(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setBusy(true);
		let uploadedImages = [];
		let uploadedLogbookUrl = null;
		try {
			uploadedImages = await uploadVehicleImages([...await Promise.all((initialVehicle ? images : []).map(async (image, index) => {
				const response = await fetch(image, { credentials: "same-origin" });
				if (!response.ok) throw new Error("Could not copy a vehicle photo.");
				const blob = await response.blob();
				if (!isVehicleImageContentType(blob.type)) throw new Error("A vehicle photo has an unsupported image type.");
				const extension = blob.type === "image/jpeg" ? "jpg" : blob.type === "image/png" ? "png" : "webp";
				return new File([blob], `vehicle-photo-${index + 1}.${extension}`, { type: blob.type });
			})), ...imageFiles]);
			const logbookFile = selectedLogbookFile(form);
			if (logbookFile) uploadedLogbookUrl = await uploadLogbookFile(logbookFile, yardId);
			const result = await saveCar({ data: {
				...readVehicleForm(form),
				dealerId: yardId,
				images: uploadedImages,
				logbookFileUrl: uploadedLogbookUrl
			} });
			uploadedImages = [];
			uploadedLogbookUrl = null;
			setImageFiles([]);
			toast.success(`Vehicle saved. Total true cost: ${formatKsh(result.totalTrueCostKsh)}.`);
			onOpenChange(false);
			onSaved();
		} catch (error) {
			const orphanedIds = uploadedImages.map(vehicleImageIdFromUrl).filter((id) => id !== null);
			if (orphanedIds.length > 0) try {
				await deleteImageUploads({ data: { imageIds: orphanedIds } });
			} catch (cleanupError) {
				console.error("Could not clean up vehicle image uploads", cleanupError);
				toast.error("The vehicle could not be saved, and some uploaded images may need cleanup.");
			}
			if (uploadedLogbookUrl) try {
				await deleteUnlinkedLogbookFile(uploadedLogbookUrl);
			} catch (cleanupError) {
				console.error("Could not clean up the logbook upload", cleanupError);
				toast.error("The vehicle could not be saved, and the uploaded logbook may need cleanup.");
			}
			console.error("Could not save vehicle sourcing and import costs", error);
			toast.error(error instanceof Error ? error.message : "Could not save vehicle. Sign in as an authorized dealer manager.");
		} finally {
			setBusy(false);
		}
	}
	function addImageFiles(files) {
		if (!files?.length) return;
		const selected = Array.from(files);
		const invalidFile = selected.find((file) => !isVehicleImageContentType(file.type) || file.size > 10485760);
		if (invalidFile) {
			toast.error(`${invalidFile.name} must be a JPEG, PNG, or WebP image no larger than 10 MB.`);
			return;
		}
		if (images.length + imageFiles.length + selected.length > 12) {
			toast.error("Add up to 12 vehicle images.");
			return;
		}
		setImageFiles((current) => [...current, ...selected]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] overflow-y-auto sm:max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Vehicle Sourcing & Costing" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Add up to 12 vehicle images. Costs total automatically, and the vehicle is saved to your assigned yard." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VehicleFormFields, {
						...initialVehicle ? { vehicle: initialVehicle } : {},
						stages,
						allowVideoUrl,
						mediaSlot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1 text-sm font-medium",
								children: [
									"Vehicle images",
									images.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
										children: images.map((image, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative aspect-[4/3] overflow-hidden rounded-md border",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: image,
												alt: `Vehicle photo ${index + 1}`,
												className: "h-full w-full object-cover"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Remove photo ${index + 1}`,
												onClick: () => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index)),
												className: "absolute right-1 top-1 rounded bg-background/90 px-2 py-1 text-xs",
												children: "Remove"
											})]
										}, `${image}-${index}`))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/jpeg,image/png,image/webp",
										multiple: true,
										onChange: (event) => {
											addImageFiles(event.currentTarget.files);
											event.currentTarget.value = "";
										},
										className: "block w-full rounded-lg border bg-background px-3 py-2 font-normal file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs font-normal text-muted-foreground",
										children: "JPEG, PNG, or WebP · up to 10 MB each · maximum 12 images"
									})
								]
							}), imageFiles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2",
								children: imageFiles.map((file, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "min-w-0 truncate",
										children: file.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setImageFiles((current) => current.filter((_, fileIndex) => fileIndex !== index)),
										className: "shrink-0 text-xs font-semibold text-destructive",
										"aria-label": `Remove ${file.name}`,
										children: "Remove"
									})]
								}, `${file.name}-${file.lastModified}-${index}`))
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: busy ? "Saving…" : "Save vehicle and costs"
					})]
				}),
				" "
			]
		})
	});
}
//#endregion
export { uploadVehicleImages as _, AlertDialogDescription as a, AlertDialogTitle as c, DealsQueue as d, Route as f, readVehicleForm as g, isVehicleImageContentType as h, AlertDialogContent as i, CustomerDepositQueue as l, YardSettings as m, AlertDialogAction as n, AlertDialogFooter as o, VehicleFormFields as p, AlertDialogCancel as r, AlertDialogHeader as s, AlertDialog as t, DealerWorkspace as u, vehicleImageIdFromUrl as v };
