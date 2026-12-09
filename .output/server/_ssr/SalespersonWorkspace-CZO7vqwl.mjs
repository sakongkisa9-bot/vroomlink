import { o as __toESM } from "../_runtime.mjs";
import { D as require_jsx_runtime, O as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { E as getSalespersonDashboard, K as submitVehicleDeal, P as resolveAuthenticatedPortalAccess, _ as createWalkInLead, a as DialogContent, c as DialogHeader, et as updateWalkInLeadStatus, i as Dialog, it as useServerFn, l as DialogTitle, o as DialogDescription } from "./railway-admin.functions-DLW_YA0Y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as formatKsh } from "./format-CZHx-9Vt.mjs";
import { n as PortalShell, t as MetricCard } from "./PortalShell-p-NxmVOT.mjs";
import { a as DEAL_STATUS_LABEL, d as YardMaintenanceScreen, f as isOpenDeal, l as PAYMENT_METHOD_LABEL, o as DEAL_STATUS_STYLE, s as LEAD_STATUS_LABEL, u as SubscriptionExpiredScreen } from "./deals-vwFmhrBV.mjs";
import { i as inputClass, n as MoneyInput, t as Field } from "./VehicleFormControls-BmwvGuN7.mjs";
import { t as YardQrCodeButton } from "./YardQrCodeButton-Bs1IMWI8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SalespersonWorkspace-CZO7vqwl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var carLabel = (car) => `${car.year} ${car.brand} ${car.model}`;
function DealDialog({ draft, dashboard, onClose, onSubmitted }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: draft !== null,
		onOpenChange: (open) => {
			if (!open) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			className: "max-h-[90vh] overflow-y-auto sm:max-w-xl",
			children: draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealForm, {
				draft,
				dashboard,
				onSubmitted
			})
		})
	});
}
function DealForm({ draft, dashboard, onSubmitted }) {
	const submitDeal = useServerFn(submitVehicleDeal);
	const held = new Set(dashboard.heldCarIds);
	const ready = dashboard.cars.filter((car) => car.is_available);
	const early = dashboard.cars.filter((car) => !car.is_available);
	const firstFree = [...ready, ...early].find((car) => !held.has(car.id))?.id ?? "";
	const [carId, setCarId] = (0, import_react.useState)(draft.carId && !held.has(draft.carId) ? draft.carId : firstFree);
	const selected = dashboard.cars.find((car) => car.id === carId);
	const [price, setPrice] = (0, import_react.useState)(selected ? String(Number(selected.selling_price)) : "");
	const [busy, setBusy] = (0, import_react.useState)(false);
	function chooseCar(next) {
		setCarId(next);
		const car = dashboard.cars.find((item) => item.id === next);
		if (car) setPrice(String(Number(car.selling_price)));
	}
	async function submit(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setBusy(true);
		try {
			await submitDeal({ data: {
				carId,
				clientName: String(form.get("clientName") ?? ""),
				clientPhone: String(form.get("clientPhone") ?? ""),
				agreedPrice: Number(price),
				paymentMethod: String(form.get("paymentMethod")),
				brokerWorkerId: String(form.get("brokerWorkerId") ?? "") || null,
				note: String(form.get("note") ?? "").trim() || null,
				leadId: draft.leadId ?? null
			} });
			toast.success("Deal submitted. The car is on hold until a manager reviews it.");
			onSubmitted();
		} catch (error) {
			console.error("Could not submit deal", error);
			toast.error(error instanceof Error ? error.message : "Could not submit the deal.");
		} finally {
			setBusy(false);
		}
	}
	const option = (car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
		value: car.id,
		disabled: held.has(car.id),
		children: [
			carLabel(car),
			held.has(car.id) ? " — on hold" : "",
			!car.is_available ? ` — ${car.stage_name}` : ""
		]
	}, car.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Submit Deal / Request Hold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Your manager verifies the payment and finalizes the sale. The car is put on hold for this client until then." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (event) => void submit(event),
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 sm:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Vehicle",
					wide: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: carId,
						required: true,
						onChange: (event) => chooseCar(event.target.value),
						className: inputClass,
						children: [ready.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
							label: "In the yard",
							children: ready.map(option)
						}), early.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
							label: "Pre-order (not yet in the yard)",
							children: early.map(option)
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Client name",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "clientName",
						required: true,
						maxLength: 160,
						defaultValue: draft.clientName ?? "",
						className: inputClass
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Client phone",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "clientPhone",
						type: "tel",
						required: true,
						minLength: 7,
						maxLength: 24,
						placeholder: "+254…",
						defaultValue: draft.clientPhone ?? "",
						className: inputClass
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Agreed price (KSh)",
					hint: selected ? `Listed at ${formatKsh(Number(selected.selling_price))}` : void 0,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						value: price,
						onValueChange: setPrice,
						required: true,
						placeholder: "0"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Payment method",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						name: "paymentMethod",
						required: true,
						className: inputClass,
						children: Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value,
							children: label
						}, value))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Broker (if applicable)",
					wide: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						name: "brokerWorkerId",
						className: inputClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "No broker"
						}), dashboard.brokers.map((broker) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: broker.id,
							children: broker.full_name
						}, broker.id))]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Note for the manager (optional)",
					wide: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						name: "note",
						maxLength: 500,
						placeholder: "e.g. Deposit sent via M-Pesa, balance on Friday",
						className: "min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "submit",
			disabled: busy || !carId || !price,
			className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50",
			children: busy ? "Submitting…" : "Submit Deal / Request Hold"
		})]
	})] });
}
function LeadsAndDeals({ dashboard, onNewDeal, onChanged }) {
	const addLead = useServerFn(createWalkInLead);
	const setLeadStatus = useServerFn(updateWalkInLeadStatus);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [leadForm, setLeadForm] = (0, import_react.useState)(0);
	async function submitLead(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setSaving(true);
		try {
			await addLead({ data: {
				clientName: String(form.get("clientName") ?? ""),
				clientPhone: String(form.get("clientPhone") ?? "").trim() || null,
				carId: String(form.get("carId") ?? "") || null,
				note: String(form.get("note") ?? "").trim() || null
			} });
			toast.success("Lead saved.");
			setLeadForm((current) => current + 1);
			onChanged();
		} catch (error) {
			console.error("Could not save lead", error);
			toast.error(error instanceof Error ? error.message : "Could not save the lead.");
		} finally {
			setSaving(false);
		}
	}
	async function changeStatus(leadId, status) {
		try {
			await setLeadStatus({ data: {
				leadId,
				status
			} });
			onChanged();
		} catch (error) {
			console.error("Could not update lead", error);
			toast.error(error instanceof Error ? error.message : "Could not update the lead.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border bg-card p-5 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "My deals"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Deals you submitted for manager approval."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onNewDeal({}),
					className: "h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground",
					children: "Submit a deal"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b text-xs uppercase tracking-wide text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Vehicle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Client"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Agreed price"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Payment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Submitted"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y",
						children: [dashboard.deals.map((deal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3 font-medium",
								children: carLabel(deal)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-2 py-3",
								children: [deal.client_name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted-foreground",
									children: deal.client_phone
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3",
								children: formatKsh(Number(deal.agreed_price))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3",
								children: PAYMENT_METHOD_LABEL[deal.payment_method]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-2 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${DEAL_STATUS_STYLE[deal.status]}`,
									children: DEAL_STATUS_LABEL[deal.status]
								}), deal.rejection_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-muted-foreground",
									children: deal.rejection_reason
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3",
								children: new Date(deal.created_at).toLocaleDateString("en-KE")
							})
						] }, deal.id)), dashboard.deals.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "px-2 py-6 text-center text-muted-foreground",
							children: "You have not submitted any deals yet."
						}) })]
					})]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border bg-card p-5 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Walk-in leads"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Buyers you are following up. Turn a lead into a deal when they agree on a price."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void submitLead(event),
					className: "mt-4 grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Client name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "clientName",
								required: true,
								maxLength: 160,
								className: inputClass
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Phone (optional)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "clientPhone",
								type: "tel",
								minLength: 7,
								maxLength: 24,
								className: inputClass
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Interested in (optional)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								name: "carId",
								className: inputClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Not decided"
								}), dashboard.cars.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: car.id,
									children: carLabel(car)
								}, car.id))]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Note (optional)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "note",
								maxLength: 500,
								className: inputClass
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: saving,
							className: "h-10 rounded-lg border bg-background px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50 sm:col-span-2 sm:w-fit",
							children: saving ? "Saving…" : "Add lead"
						})
					]
				}, leadForm),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-3 lg:grid-cols-2",
					children: [dashboard.leads.map((lead) => {
						const interested = lead.brand ? carLabel({
							year: lead.year ?? 0,
							brand: lead.brand,
							model: lead.model ?? ""
						}) : null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "space-y-2 rounded-xl border p-4 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: lead.client_name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [lead.client_phone ?? "No phone", interested ? ` · ${interested}` : ""]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": `Status for ${lead.client_name}`,
										value: lead.status,
										onChange: (event) => void changeStatus(lead.id, event.target.value),
										className: "h-8 rounded-lg border bg-background px-2 text-xs",
										children: Object.entries(LEAD_STATUS_LABEL).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value,
											children: label
										}, value))
									})]
								}),
								lead.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground",
									children: lead.note
								}),
								lead.status !== "CONVERTED" && lead.status !== "LOST" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onNewDeal({
										leadId: lead.id,
										clientName: lead.client_name,
										...lead.car_id ? { carId: lead.car_id } : {},
										...lead.client_phone ? { clientPhone: lead.client_phone } : {}
									}),
									className: "rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted",
									children: "Make a deal"
								})
							]
						}, lead.id);
					}), dashboard.leads.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "col-span-full rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground",
						children: "No walk-in leads yet."
					})]
				})
			]
		})]
	});
}
function shareOnWhatsApp(car, yardName, yardSlug) {
	const origin = window.location.origin;
	const specs = [
		car.mileage_km > 0 ? `${car.mileage_km.toLocaleString("en-KE")} km` : null,
		car.transmission,
		car.fuel,
		car.engine_cc ? `${car.engine_cc.toLocaleString("en-KE")} cc` : null,
		car.color
	].filter(Boolean);
	const message = [
		`${car.year} ${car.brand} ${car.model}`,
		formatKsh(Number(car.selling_price)),
		specs.join(" · "),
		"",
		`View this car: ${origin}/cars/${car.id}?yard=${encodeURIComponent(yardSlug)}`,
		`More from ${yardName}: ${origin}/y/${encodeURIComponent(yardSlug)}`
	].join("\n");
	window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}
function StockCard({ car, held, onSubmitDeal, onShare }) {
	const specs = [
		car.mileage_km > 0 ? `${car.mileage_km.toLocaleString("en-KE")} km` : null,
		car.transmission,
		car.fuel,
		car.engine_cc ? `${car.engine_cc.toLocaleString("en-KE")} cc` : null,
		car.body_type,
		car.drive
	].filter((value) => Boolean(value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "vroom-card flex flex-col overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[4/3] bg-muted",
			children: [car.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: car.image,
				alt: `${car.year} ${car.brand} ${car.model}`,
				loading: "lazy",
				className: "h-full w-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-full items-center justify-center text-xs text-muted-foreground",
				children: "No photo"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute left-3 top-3 flex flex-wrap gap-1.5",
				children: [!car.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-ocean px-2.5 py-1 text-xs font-semibold text-ocean-foreground shadow-sm",
					children: car.stage_name
				}), held && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm",
					children: "On hold"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col gap-2 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold",
					children: [
						car.year,
						" ",
						car.brand,
						" ",
						car.model
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-bold tabular-nums text-primary",
					children: formatKsh(Number(car.selling_price))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: specs.join(" · ")
				}),
				car.is_available ? car.bay_location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-medium",
					children: ["Bay: ", car.bay_location]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: car.eta_date ? `Expected ${new Date(car.eta_date).toLocaleDateString("en-KE")}` : "Arrival date not set"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto flex flex-wrap gap-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: held,
						onClick: onSubmitDeal,
						className: "h-9 flex-1 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-50",
						children: held ? "Deal pending" : "Submit deal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onShare,
						className: "h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted",
						children: "Share on WhatsApp"
					})]
				})
			]
		})]
	});
}
function AvailableStock({ dashboard, onSubmitDeal }) {
	const [showEarly, setShowEarly] = (0, import_react.useState)(false);
	const held = new Set(dashboard.heldCarIds);
	const ready = dashboard.cars.filter((car) => car.is_available);
	const early = dashboard.cars.filter((car) => !car.is_available);
	const shown = showEarly ? [...ready, ...early] : ready;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Available stock"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					ready.length,
					" ",
					ready.length === 1 ? "car" : "cars",
					" in the yard right now."
				]
			})] }), early.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-2 text-sm font-medium",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: showEarly,
						onChange: (event) => setShowEarly(event.target.checked)
					}),
					"Pre-order / In transit (",
					early.length,
					")"
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
			children: [shown.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockCard, {
				car,
				held: held.has(car.id),
				onSubmitDeal: () => onSubmitDeal(car.id),
				onShare: () => shareOnWhatsApp(car, dashboard.yardName, dashboard.yardSlug)
			}, car.id)), shown.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground",
				children: early.length > 0 ? "No cars are in the yard yet. Tick Pre-order / In transit to see cars on their way." : "There are no cars available to sell right now."
			})]
		})]
	});
}
function MySales({ dashboard }) {
	const { summary } = dashboard;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "grid gap-4 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "My units sold",
					value: String(summary.unitsSold),
					detail: "Cars you closed that managers approved"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Total commission earned (KSh)",
					value: formatKsh(summary.commissionEarnedKsh),
					detail: `Your rate: ${dashboard.commissionRatePercent}% of the sale price`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					label: "Pending payout (KSh)",
					value: formatKsh(summary.pendingPayoutKsh),
					detail: "Earned but not yet paid out"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "vroom-card p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "My completed sales"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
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
								children: "Broker"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "My commission"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Payout"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-2 py-3 font-semibold",
								children: "Date"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y",
						children: [dashboard.sales.map((sale) => {
							const commission = Number(sale.salesperson_commission_amount);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-2 py-3 font-medium",
									children: [
										sale.year,
										" ",
										sale.brand,
										" ",
										sale.model
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-3 tabular-nums",
									children: formatKsh(Number(sale.final_sale_price))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-3",
									children: sale.broker_name ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-2 py-3 font-semibold tabular-nums text-primary",
									children: [formatKsh(commission), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-xs font-normal text-muted-foreground",
										children: [Number(sale.salesperson_commission_rate_percent), "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-3",
									children: commission === 0 ? "—" : sale.salesperson_commission_paid_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400",
										children: "Paid"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400",
										children: "Pending"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-3",
									children: new Date(sale.sold_at).toLocaleDateString("en-KE")
								})
							] }, sale.id);
						}), dashboard.sales.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "px-2 py-6 text-center text-muted-foreground",
							children: "You have no completed sales yet. Deals you submit appear here once a manager approves them."
						}) })]
					})]
				})
			})]
		})]
	});
}
function SalespersonWorkspace({ yardId, autoLoad = true } = {}) {
	const loadDashboard = useServerFn(getSalespersonDashboard);
	const loadPortalAccess = useServerFn(resolveAuthenticatedPortalAccess);
	const [dashboard, setDashboard] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [lockedYardName, setLockedYardName] = (0, import_react.useState)(null);
	const [lockedYardSlug, setLockedYardSlug] = (0, import_react.useState)(null);
	const [lockedSubscriptionStatus, setLockedSubscriptionStatus] = (0, import_react.useState)(null);
	const [lockedShutdownReason, setLockedShutdownReason] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("stock");
	const [draft, setDraft] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async (showSuccess = false) => {
		setLoading(true);
		try {
			const lockedYard = (await loadPortalAccess()).yards.find((yard) => yard.role === "SALESPERSON" && yard.subscriptionLocked && (!yardId || yard.dealerId === yardId));
			if (lockedYard) {
				setLockedYardName(lockedYard.yardName);
				setLockedYardSlug(lockedYard.slug);
				setLockedSubscriptionStatus(lockedYard.subscriptionStatus);
				setLockedShutdownReason(lockedYard.shutdownReason);
				setDashboard(null);
				return;
			}
			setLockedYardName(null);
			setLockedYardSlug(null);
			setLockedSubscriptionStatus(null);
			setLockedShutdownReason(null);
			setDashboard(await loadDashboard({ data: { yardId } }));
			if (showSuccess) toast.success("Live dealer records loaded.");
		} catch (error) {
			setDashboard(null);
			setLockedYardName(null);
			setLockedYardSlug(null);
			setLockedSubscriptionStatus(null);
			setLockedShutdownReason(null);
			console.error("Could not load salesperson workspace", error);
			toast.error(error instanceof Error ? error.message : "Could not load records. Sign in as an active salesperson.");
		} finally {
			setLoading(false);
		}
	}, [
		loadDashboard,
		loadPortalAccess,
		yardId
	]);
	(0, import_react.useEffect)(() => {
		if (autoLoad) load();
	}, [autoLoad, load]);
	const tabs = [
		{
			id: "stock",
			label: "Available Stock"
		},
		{
			id: "deals",
			label: "My Leads & Deals",
			badge: dashboard?.deals.filter((deal) => isOpenDeal(deal.status)).length ?? 0
		},
		{
			id: "sales",
			label: "Completed Sales"
		}
	];
	if (lockedYardName) {
		if (lockedSubscriptionStatus === "suspended" && lockedShutdownReason !== "subscription_expired") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardMaintenanceScreen, { yardName: lockedYardName });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscriptionExpiredScreen, {
			owner: false,
			yardName: lockedYardName,
			...lockedYardSlug ? { yardSlug: lockedYardSlug } : {}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PortalShell, {
		yardSlug: dashboard?.yardSlug,
		title: "Salesperson Workspace",
		description: "Browse stock, share cars with buyers, submit deals for manager approval and track your commission.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold",
				children: dashboard ? `Authenticated workspace · ${dashboard.fullName}` : "Load your assigned yard workspace"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Workspace permissions come from your linked, active worker account."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void load(true),
					disabled: loading,
					className: "h-10 rounded-lg border bg-background px-4 text-sm font-semibold disabled:opacity-50",
					children: loading ? "Loading…" : dashboard ? "Refresh workspace" : "Load workspace"
				}), dashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YardQrCodeButton, {
					yardName: dashboard.yardName,
					slug: dashboard.yardSlug
				})]
			})]
		}), dashboard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-5 flex gap-2 overflow-x-auto border-b pt-2",
				children: tabs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setTab(item.id),
					className: `whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === item.id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`,
					children: [item.label, item.badge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[11px] text-primary-foreground",
						children: item.badge
					}) : null]
				}, item.id))
			}),
			tab === "stock" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvailableStock, {
				dashboard,
				onSubmitDeal: (carId) => setDraft({ carId })
			}) : tab === "deals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadsAndDeals, {
				dashboard,
				onNewDeal: setDraft,
				onChanged: () => void load()
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MySales, { dashboard }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealDialog, {
				draft,
				dashboard,
				onClose: () => setDraft(null),
				onSubmitted: () => {
					setDraft(null);
					setTab("deals");
					load();
				}
			})
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-dashed bg-card p-8 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Salesperson access required"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "Sign in with an email matching an active salesperson account for a car yard, then load this workspace."
			})]
		})]
	});
}
//#endregion
export { SalespersonWorkspace as t };
