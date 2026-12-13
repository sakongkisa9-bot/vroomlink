import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, CreditCard, MessageCircle, X } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { BuyerRatingPrompt } from "@/components/BuyerRatingPrompt";
import {
  createBookingDeposit,
  saveBuyerPushToken,
  recordPublicBrokerReferralActivity,
  submitCustomerDepositProof,
} from "@/lib/catalog.functions";
import type { PublicVehicle, PublicYard } from "@/lib/catalog.types";
import { formatKsh, formatKenyaWhatsAppNumber } from "@/lib/format";
import { enablePushNotifications } from "@/lib/push-notifications";

export function EnterpriseVehicleDetailModal({
  vehicle,
  yard,
  referral,
  brokerPhone,
  onRegister,
  onClose,
}: {
  vehicle: PublicVehicle;
  yard: PublicYard;
  referral?: string;
  brokerPhone?: string | null;
  onRegister: () => void;
  onClose: () => void;
}) {
  const submitViewing = useServerFn(createBookingDeposit);
  const saveBuyerPush = useServerFn(saveBuyerPushToken);
  const submitDeposit = useServerFn(submitCustomerDepositProof);
  const recordReferral = useServerFn(recordPublicBrokerReferralActivity);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [mode, setMode] = useState<"actions" | "viewing" | "deposit">("actions");
  const [busy, setBusy] = useState(false);
  const [viewingSubmitted, setViewingSubmitted] = useState(false);
  const [depositSubmitted, setDepositSubmitted] = useState(false);
  const [depositBuyerName, setDepositBuyerName] = useState("");
  const [pushEnabled, setPushEnabled] = useState(false);
  const images = vehicle.images.length ? vehicle.images : ["/cars/prado.jpg"];
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const whatsappNumber =
    formatKenyaWhatsAppNumber(brokerPhone) ??
    formatKenyaWhatsAppNumber(yard.whatsapp_phone);
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hi, I'm interested in the ${title} (${formatKsh(vehicle.price_ksh)}) at ${yard.name}.${referral ? ` Ref: ${referral}` : ""}`,
      )}`
    : null;
  const canAcceptDeposit =
    Boolean(yard.deposit_enabled) && Boolean(yard.payment_number?.trim());

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  function movePhoto(delta: number) {
    setPhotoIndex(
      (current) => (current + delta + images.length) % images.length,
    );
  }

  async function chatOnWhatsApp() {
    if (!whatsappUrl) return;
    const chatWindow = window.open("about:blank", "_blank");
    if (!chatWindow) {
      toast.error("Allow pop-ups to open WhatsApp.");
      return;
    }
    chatWindow.opener = null;
    if (referral && z.string().uuid().safeParse(referral).success) {
      try {
        await recordReferral({
          data: {
            yardSlug: yard.slug,
            brokerId: referral,
            vehicleId: vehicle.id,
            activityType: "whatsapp",
          },
        });
      } catch (error) {
        console.error("Could not record broker WhatsApp referral", error);
      }
    }
    chatWindow.location.href = whatsappUrl;
  }

  async function bookViewing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customerPhone = String(form.get("phone"));
    setBusy(true);
    try {
      if (pushEnabled) {
        try {
          await enablePushNotifications(yard.slug, async (_yardId, token) => {
            await saveBuyerPush({
              data: { phone: customerPhone, token },
            });
          });
        } catch (error) {
          toast.error(
            error instanceof Error
              ? `${error.message} Your viewing request will still be submitted.`
              : "Push alerts were not enabled. Your viewing request will still be submitted.",
          );
        }
      }
      await submitViewing({
        data: {
          vehicleId: vehicle.id,
          customerName: String(form.get("name")),
          customerPhone,
          customerEmail:
            String(form.get("email") ?? "").trim() || undefined,
          preferredDate: String(form.get("date") || "") || undefined,
          note: String(form.get("note") || "") || undefined,
          ref:
            referral && z.string().uuid().safeParse(referral).success
              ? referral
              : undefined,
        },
      });
      setViewingSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your viewing request.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function payDeposit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const buyerName = String(form.get("depositName"));
    setBusy(true);
    try {
      await submitDeposit({
        data: {
          vehicleId: vehicle.id,
          customerName: buyerName,
          customerPhone: String(form.get("depositPhone")),
          amountSentKsh: Number(form.get("amountSent")),
          transactionCode: String(form.get("transactionCode")),
          ref:
            referral && z.string().uuid().safeParse(referral).success
              ? referral
              : undefined,
        },
      });
      setDepositBuyerName(buyerName);
      setDepositSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your deposit confirmation.",
      );
    } finally {
      setBusy(false);
    }
  }

  const specs: [string, string][] = [
    ["Year", String(vehicle.year)],
    ["Mileage", `${vehicle.mileage_km.toLocaleString()} km`],
    [
      "Engine",
      vehicle.engine_cc ? `${vehicle.engine_cc.toLocaleString()} cc` : "—",
    ],
    ["Transmission", vehicle.transmission],
    ["Fuel", vehicle.fuel],
    ["Drive", vehicle.drive ?? "—"],
    ["Color", vehicle.color ?? "—"],
  ];
  const inspectionDetails = [
    ["Condition grade", vehicle.condition_grade],
    ["Accident history", vehicle.accident_history],
    ["Service history", vehicle.service_history],
    ["Inspection notes", vehicle.inspection_notes],
    ["Description", vehicle.description],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()));

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${title} details`}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[94vh] w-[calc(100vw-1.5rem)] max-w-2xl mx-auto overflow-hidden box-border overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
        style={
          {
            "--brand-primary": yard.brand_color ?? "#14b8a6",
          } as CSSProperties
        }
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close vehicle details"
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 shadow"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="grid min-w-0 max-w-full lg:grid-cols-[1.25fr_.75fr]">
          <div className="min-w-0 max-w-full bg-slate-950 p-4 sm:p-6">
            <div
              className="w-full flex items-center justify-center relative min-w-0 max-w-full aspect-[16/10] overflow-hidden rounded-2xl"
              onTouchStart={(event) =>
                setTouchStart(event.touches[0]?.clientX ?? null)
              }
              onTouchEnd={(event) => {
                if (touchStart === null) return;
                const distance =
                  (event.changedTouches[0]?.clientX ?? touchStart) -
                  touchStart;
                if (Math.abs(distance) > 45)
                  movePhoto(distance > 0 ? -1 : 1);
                setTouchStart(null);
              }}
            >
              <img
                src={images[photoIndex]}
                alt={title}
                className="h-full w-full max-h-[55vh] object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => movePhoto(-1)}
                    aria-label="Previous photo"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/90 p-2 shadow"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePhoto(1)}
                    aria-label="Next photo"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/90 p-2 shadow"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            <div className="mt-3 flex min-w-0 max-w-full gap-2 overflow-x-auto pb-1">
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setPhotoIndex(index)}
                  className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${photoIndex === index ? "border-[var(--brand-primary)]" : "border-transparent opacity-70"}`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div className="min-w-0 max-w-full p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              Vehicle details
            </p>
            <h2 className="mt-2 min-w-0 max-w-full break-words font-display text-3xl font-bold">
              {title}
            </h2>
            <p className="mt-3 text-3xl font-bold text-[var(--brand-primary)]">
              {formatKsh(vehicle.price_ksh)}
            </p>
            <dl className="mt-6 grid min-w-0 max-w-full grid-cols-2 gap-3">
              {specs.map(([label, value]) => (
                <div key={label} className="min-w-0 max-w-full rounded-xl bg-slate-50 p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {inspectionDetails.length > 0 && (
              <details className="mt-5 min-w-0 max-w-full rounded-xl border border-slate-200 bg-white">
                <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-slate-800">
                  See Inspection &amp; History Details
                </summary>
                <dl className="grid min-w-0 max-w-full gap-3 border-t border-slate-200 p-4">
                  {inspectionDetails.map(([label, value]) => (
                    <div key={label} className="min-w-0 max-w-full">
                      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {label}
                      </dt>
                      <dd className="mt-1 break-words text-sm leading-6 text-slate-700">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            {mode === "actions" && (
              <div className="mt-6 min-w-0 max-w-full space-y-3">
                {whatsappUrl && (
                  <button
                    type="button"
                    onClick={() => void chatOnWhatsApp()}
                    className="enterprise-primary-shimmer flex h-12 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 text-center font-semibold text-white"
                    style={
                      { "--enterprise-button-bg": "#25D366" } as CSSProperties
                    }
                  >
                    <MessageCircle className="h-5 w-5" />
                    Talk to Us on WhatsApp
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMode("viewing")}
                  className="enterprise-primary-shimmer h-12 w-full min-w-0 max-w-full rounded-xl bg-[var(--brand-primary)] px-3 text-center font-semibold text-slate-950"
                >
                  Book a Viewing
                </button>
                <button
                  type="button"
                  disabled={!canAcceptDeposit}
                  onClick={() => setMode("deposit")}
                  className="enterprise-primary-shimmer flex h-12 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-center font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  style={
                    { "--enterprise-button-bg": "#ffffff" } as CSSProperties
                  }
                >
                  <CreditCard className="h-5 w-5" />
                  Pay Booking Deposit (M-Pesa)
                </button>
              </div>
            )}
            {mode === "viewing" && !viewingSubmitted && (
              <form
                onSubmit={(event) => void bookViewing(event)}
                className="mt-6 space-y-3"
              >
                <input name="name" required placeholder="Your name" className="h-11 w-full rounded-lg border px-3" />
                <input name="phone" required placeholder="Phone number" className="h-11 w-full rounded-lg border px-3" />
                <input name="email" type="email" placeholder="Email for viewing updates (optional)" className="h-11 w-full rounded-lg border px-3" />
                <input name="date" type="date" className="h-11 w-full rounded-lg border px-3" />
                <textarea name="note" placeholder="Preferred time or note" rows={3} className="w-full rounded-lg border p-3" />
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={pushEnabled} onChange={(event) => setPushEnabled(event.target.checked)} />
                  Send viewing updates to this browser
                </label>
                <button disabled={busy} className="enterprise-primary-shimmer h-11 w-full rounded-xl bg-[var(--brand-primary)] font-semibold text-slate-950 disabled:opacity-50">
                  {busy ? "Sending…" : "Request Viewing"}
                </button>
                <button type="button" onClick={() => setMode("actions")} className="w-full text-sm font-semibold text-slate-500">Back</button>
                <button type="button" onClick={onRegister} className="h-11 w-full rounded-xl border border-slate-300 text-sm font-semibold text-slate-700">
                  Register as a Buyer
                </button>
              </form>
            )}
            {mode === "viewing" && viewingSubmitted && (
              <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                Your viewing request has been sent.
              </div>
            )}
            {mode === "deposit" && !depositSubmitted && (
              <form
                onSubmit={(event) => void payDeposit(event)}
                className="mt-6 space-y-3"
              >
                <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  Pay {formatKsh(vehicle.booking_deposit_ksh)} to M-Pesa{" "}
                  {yard.payment_number}.
                </p>
                <input name="depositName" required placeholder="Your name" className="h-11 w-full rounded-lg border px-3" />
                <input name="depositPhone" required placeholder="M-Pesa phone" className="h-11 w-full rounded-lg border px-3" />
                <input name="amountSent" required type="number" min="1" defaultValue={vehicle.booking_deposit_ksh} className="h-11 w-full rounded-lg border px-3" />
                <input name="transactionCode" required placeholder="M-Pesa transaction code" className="h-11 w-full rounded-lg border px-3" />
                <button disabled={busy} className="enterprise-primary-shimmer h-11 w-full rounded-xl bg-[var(--brand-primary)] font-semibold text-slate-950 disabled:opacity-50">
                  {busy ? "Submitting…" : "Submit M-Pesa Confirmation"}
                </button>
                <button type="button" onClick={() => setMode("actions")} className="w-full text-sm font-semibold text-slate-500">Back</button>
              </form>
            )}
            {mode === "deposit" && depositSubmitted && (
              <div className="mt-6 space-y-4">
                <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                  Your deposit confirmation has been submitted.
                </p>
                <BuyerRatingPrompt
                  yardSlug={yard.slug}
                  buyerName={depositBuyerName}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
