import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { CSSProperties } from "react";
import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { z } from "zod";
import { ArrowLeft, Copy, MessageCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { YardLogo } from "@/components/YardLogo";
import {
  getPublicYardMarketplace,
  createBookingDeposit,
  getPublicBrokerPhone,
  recordPublicBrokerReferralActivity,
  registerPublicYardBuyer,
  submitCustomerDepositProof,
  saveBuyerPushToken,
} from "@/lib/catalog.functions";
import type { PublicVehicle, PublicYard } from "@/lib/catalog.types";
import { formatKsh, formatKenyaWhatsAppNumber } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { YardQrCodeButton } from "@/components/YardQrCodeButton";
import { VehiclePhotoGallery } from "@/components/VehiclePhotoGallery";
import { VehicleWalkaroundVideo } from "@/components/VehicleWalkaroundVideo";
import { EnterpriseStorefront } from "@/components/EnterpriseStorefront";
import { BuyerGarageDialog } from "@/components/BuyerGarageDialog";
import { enablePushNotifications } from "@/lib/push-notifications";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const searchSchema = z.object({
  q: z.string().optional(),
  make: z.string().optional(),
  min: z.coerce.number().optional(),
  max: z.coerce.number().optional(),
  loc: z.enum(["yard", "transit"]).optional(),
  ref: z.string().optional(),
  register: z.enum(["buyer"]).optional(),
});

export const Route = createFileRoute("/y/$slug/")({
  validateSearch: searchSchema,
  loader: async ({ params }) => {
    const marketplace = await getPublicYardMarketplace({
      data: { slug: params.slug },
    });
    if (!marketplace.yard) throw notFound();
    return marketplace;
  },
  head: ({ loaderData }) => {
    const yard = loaderData?.yard;
    if (yard?.plan_tier === "enterprise") {
      const title = `${yard.name} — Cars for Sale in ${yard.location || "Kenya"}`;
      const description =
        yard.hero_tagline ||
        yard.about_story ||
        "Browse verified vehicles in stock.";
      return {
        meta: [
          { title },
          { name: "description", content: description },
          { property: "og:title", content: title },
          { property: "og:description", content: description },
        ],
      };
    }
    return {
      meta: loaderData
        ? [
            { title: `${yard?.name ?? "Yard"} | Public Showroom` },
            {
              name: "description",
              content: `Browse vehicles at ${yard?.name ?? "this yard"}.`,
            },
          ]
        : [{ title: "Public showroom unavailable" }],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-[#091113] px-5 py-20 text-center text-slate-200">
      <p className="text-lg font-semibold">
        This public showroom is unavailable.
      </p>
      <Link to="/" className="mt-4 inline-block text-teal-300 underline">
        Return home
      </Link>
    </div>
  ),
  component: PublicYardShowroom,
});

function PublicYardShowroom() {
  const { slug } = Route.useParams();
  const { yard, vehicles } = Route.useLoaderData();
  const search = Route.useSearch();
  const loadBrokerPhone = useServerFn(getPublicBrokerPhone);
  const recordReferralActivity = useServerFn(
    recordPublicBrokerReferralActivity,
  );
  const [selected, setSelected] = useState<PublicVehicle | null>(null);
  const [buyerRegistrationOpen, setBuyerRegistrationOpen] = useState(false);
  const [buyerGarageOpen, setBuyerGarageOpen] = useState(false);
  const [persistedReferral, setPersistedReferral] = useState<string>();
  const [brokerPhone, setBrokerPhone] = useState<string | null>(null);
  const [brokerPhoneLoading, setBrokerPhoneLoading] = useState(false);
  const [query, setQuery] = useState(search.q ?? "");
  const [minPrice, setMinPrice] = useState(search.min?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(search.max?.toString() ?? "");
  const [makeFilter, setMakeFilter] = useState(search.make ?? "All");
  const [locationFilter, setLocationFilter] = useState(search.loc);
  const deferredQuery = useDeferredValue(query);
  const deferredMinPrice = useDeferredValue(minPrice);
  const deferredMaxPrice = useDeferredValue(maxPrice);
  const referral = search.ref ?? persistedReferral;

  useEffect(() => {
    const referralKey = `vroomlink:referral:${slug}`;
    const savedReferral = window.sessionStorage.getItem(referralKey);
    const nextReferral = search.ref || savedReferral || undefined;
    if (search.ref) {
      window.sessionStorage.setItem(referralKey, search.ref);
    }
    setPersistedReferral(nextReferral);
  }, [search.ref, slug]);

  useEffect(() => {
    if (!referral || !z.string().uuid().safeParse(referral).success) {
      setBrokerPhone(null);
      setBrokerPhoneLoading(false);
      return;
    }
    setBrokerPhone(null);
    setBrokerPhoneLoading(true);
    let active = true;
    void loadBrokerPhone({ data: { yardSlug: slug, brokerId: referral } })
      .then((phone) => {
        if (active) setBrokerPhone(phone);
      })
      .catch((error: unknown) => {
        console.error("Could not load broker WhatsApp contact", error);
        toast.error("Could not load the broker's WhatsApp contact.");
      })
      .finally(() => {
        if (active) setBrokerPhoneLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadBrokerPhone, referral, slug]);

  useEffect(() => {
    if (!referral || !z.string().uuid().safeParse(referral).success) return;
    const visitKey = `vroomlink:referral-visit:${slug}:${referral}`;
    if (window.sessionStorage.getItem(visitKey)) return;
    window.sessionStorage.setItem(visitKey, "1");
    void recordReferralActivity({
      data: { yardSlug: slug, brokerId: referral, activityType: "visit" },
    }).catch((error: unknown) => {
      console.error("Could not record broker referral visit", error);
      toast.error("Could not record this broker referral visit.");
    });
  }, [recordReferralActivity, referral, slug]);

  useEffect(() => {
    setQuery(search.q ?? "");
    setMinPrice(search.min?.toString() ?? "");
    setMaxPrice(search.max?.toString() ?? "");
    setMakeFilter(search.make ?? "All");
    setLocationFilter(search.loc);
  }, [search.q, search.min, search.max, search.make, search.loc]);

  useEffect(() => {
    if (search.register === "buyer") setBuyerRegistrationOpen(true);
  }, [search.register]);

  const makes = useMemo(
    () => [
      "All",
      ...Array.from(new Set(vehicles.map((vehicle) => vehicle.make))).sort(),
    ],
    [vehicles],
  );
  const results = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    const minimumValue = Number(deferredMinPrice);
    const maximumValue = Number(deferredMaxPrice);
    const minimum =
      deferredMinPrice !== "" && Number.isFinite(minimumValue)
        ? minimumValue
        : undefined;
    const maximum =
      deferredMaxPrice !== "" && Number.isFinite(maximumValue)
        ? maximumValue
        : undefined;
    return vehicles.filter((vehicle) => {
      if (normalizedQuery) {
        const haystack =
          `${vehicle.year} ${vehicle.make} ${vehicle.model}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      if (makeFilter !== "All" && vehicle.make !== makeFilter) return false;
      if (minimum !== undefined && vehicle.price_ksh < minimum) return false;
      if (maximum !== undefined && vehicle.price_ksh > maximum) return false;
      if (locationFilter === "yard" && !vehicle.is_available) return false;
      if (locationFilter === "transit" && vehicle.is_available) return false;
      return true;
    });
  }, [
    deferredMaxPrice,
    deferredMinPrice,
    deferredQuery,
    locationFilter,
    makeFilter,
    vehicles,
  ]);
  const selectVehicle = useCallback((vehicle: PublicVehicle) => {
    setSelected(vehicle);
  }, []);

  if (!yard) return null;

  if (yard.plan_tier === "enterprise") {
    return (
      <>
        <EnterpriseStorefront
          yard={yard}
          vehicles={vehicles}
          referral={referral}
          brokerPhone={brokerPhone}
          onRegister={() => setBuyerRegistrationOpen(true)}
          onGarage={() => setBuyerGarageOpen(true)}
        />
        <BuyerRegistrationDialog
          yardSlug={slug}
          vehicles={vehicles}
          open={buyerRegistrationOpen}
          onOpenChange={setBuyerRegistrationOpen}
        />
        <BuyerGarageDialog
          yardSlug={slug}
          open={buyerGarageOpen}
          onOpenChange={setBuyerGarageOpen}
        />
      </>
    );
  }

  return (
    <div
      className="white-label-theme min-h-screen bg-[#091113] text-slate-100"
      style={
        { "--brand-primary": yard.brand_color ?? "#14b8a6" } as CSSProperties
      }
    >
      <SiteHeader
        preferredYardSlug={slug}
        whiteLabelYard={
          yard.plan_tier === "enterprise"
            ? {
                slug,
                name: yard.name,
                logoUrl: yard.logo_url ?? null,
              }
            : undefined
        }
      />
      <header className="border-b border-white/10 bg-[#091113]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <YardLogo
              logoUrl={yard.logo_url}
              name={yard.name}
              className="h-12 w-12 text-lg"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                Public Showroom
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {yard.name}
              </h1>
              <p className="mt-1 text-sm text-slate-400">{yard.location}</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setBuyerGarageOpen(true)}
              className="h-10 rounded-lg border border-white/20 px-4 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              My Requests / Garage
            </button>
            <button
              type="button"
              onClick={() => setBuyerRegistrationOpen(true)}
              className="h-10 rounded-lg border border-teal-300/60 px-4 text-sm font-semibold text-teal-200 hover:bg-teal-300/10"
            >
              Register as a Buyer
            </button>
            <YardQrCodeButton yardName={yard.name} slug={slug} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="border-y border-white/10 py-5">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <label className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search make, model, or year"
                className="h-11 w-full border border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-400"
              />
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Min KSh"
                className="h-11 w-28 border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
              />
              <input
                type="number"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Max KSh"
                className="h-11 w-28 border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {makes.map((make) => (
              <button
                key={make}
                type="button"
                onClick={() => setMakeFilter(make)}
                className={`shrink-0 px-3 py-2 text-sm font-semibold ${makeFilter === make ? "bg-teal-300 text-[#092d32]" : "border border-white/10 text-slate-300 hover:border-teal-300/50"}`}
              >
                {make}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            {[undefined, "yard", "transit"].map((value) => (
              <button
                key={value ?? "all"}
                type="button"
                onClick={() =>
                  setLocationFilter(value as "yard" | "transit" | undefined)
                }
                className={`px-3 py-2 text-xs font-bold ${locationFilter === value ? "bg-white text-[#091113]" : "border border-white/10 text-slate-400"}`}
              >
                {value === "yard"
                  ? "In Yard Now"
                  : value === "transit"
                    ? "In Transit / Pre-Order"
                    : "All Vehicles"}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-6 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">Available vehicles</h2>
          <p className="text-sm text-slate-400">{results.length} matches</p>
        </div>

        {results.length === 0 ? (
          <div className="mt-5 border border-dashed border-white/10 py-16 text-center text-slate-400">
            No vehicles match these filters.
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((vehicle) => (
              <ShowroomVehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onSelect={selectVehicle}
              />
            ))}
          </div>
        )}
      </main>

      {selected && (
        <ShowroomVehicleDialog
          vehicle={selected}
          yard={yard}
          referral={referral}
          brokerPhone={brokerPhone}
          brokerPhoneLoading={brokerPhoneLoading}
          onRegister={() => setBuyerRegistrationOpen(true)}
          onOpenChange={(open) => !open && setSelected(null)}
        />
      )}
      <BuyerRegistrationDialog
        yardSlug={slug}
        vehicles={vehicles}
        open={buyerRegistrationOpen}
        onOpenChange={setBuyerRegistrationOpen}
      />
      <BuyerGarageDialog
        yardSlug={slug}
        open={buyerGarageOpen}
        onOpenChange={setBuyerGarageOpen}
      />
      <footer className="border-t border-white/10 bg-[#091113] px-5 py-8 text-center">
        <p className="text-sm text-slate-400">
          Register once to keep your buyer status, viewing requests, and
          deposits together.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setBuyerRegistrationOpen(true)}
            className="h-10 rounded-lg bg-teal-300 px-5 text-sm font-bold text-[#092d32]"
          >
            Register as a Buyer
          </button>
          <button
            type="button"
            onClick={() => setBuyerGarageOpen(true)}
            className="h-10 rounded-lg border border-white/20 px-5 text-sm font-semibold"
          >
            My Requests / Garage
          </button>
        </div>
      </footer>
    </div>
  );
}

function BuyerRegistrationDialog({
  yardSlug,
  vehicles,
  open,
  onOpenChange,
}: {
  yardSlug: string;
  vehicles: PublicVehicle[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const registerBuyer = useServerFn(registerPublicYardBuyer);
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      await registerBuyer({
        data: {
          yardSlug,
          fullName: String(form.get("fullName")),
          phone: String(form.get("phone")),
          email: String(form.get("email") ?? "").trim() || undefined,
          nationalIdOrPassport: String(form.get("nationalIdOrPassport")),
          kraPin: String(form.get("kraPin") ?? "").trim() || undefined,
          interestedVehicleId:
            String(form.get("interestedVehicleId") ?? "") || undefined,
          budgetKsh:
            Number(form.get("budgetKsh")) > 0
              ? Number(form.get("budgetKsh"))
              : undefined,
          paymentMethod: String(form.get("paymentMethod")) as
            | "cash"
            | "bank_finance"
            | "installment",
          notes: String(form.get("notes") ?? "").trim() || undefined,
        },
      });
      toast.success(
        "Buyer registration submitted. The yard will review it shortly.",
      );
      event.currentTarget.reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit buyer registration.",
      );
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto bg-[#10201d] text-slate-100">
        <DialogHeader>
          <DialogTitle>Register as a Buyer</DialogTitle>
          <DialogDescription className="text-slate-400">
            Submit your details for yard staff approval.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => void submit(event)}
          className="grid gap-4 sm:grid-cols-2"
        >
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Full Name
            <input
              name="fullName"
              required
              minLength={2}
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Phone / WhatsApp Number
            <input
              name="phone"
              required
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Email (optional)
            <input
              name="email"
              type="email"
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            National ID / Passport No.
            <input
              name="nationalIdOrPassport"
              required
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            KRA PIN (optional)
            <input
              name="kraPin"
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Vehicle of Interest
            <select
              name="interestedVehicleId"
              className="h-10 w-full rounded-lg border border-white/10 bg-[#10201d] px-3"
            >
              <option value="">No vehicle selected</option>
              {vehicles
                .filter((vehicle) => vehicle.is_available)
                .map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </option>
                ))}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Buying Mode
            <select
              name="paymentMethod"
              required
              className="h-10 w-full rounded-lg border border-white/10 bg-[#10201d] px-3"
            >
              <option value="cash">Cash</option>
              <option value="bank_finance">Bank / SACCO Finance</option>
              <option value="installment">Installment</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Budget (KSh)
            <input
              name="budgetKsh"
              type="number"
              min="1"
              step="1"
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Notes
            <textarea
              name="notes"
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-lg bg-teal-300 px-4 text-sm font-semibold text-[#092d32] disabled:opacity-50 sm:col-span-2"
          >
            {submitting ? "Registering..." : "Submit Buyer Registration"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const ShowroomVehicleCard = memo(function ShowroomVehicleCard({
  vehicle,
  onSelect,
}: {
  vehicle: PublicVehicle;
  onSelect: (vehicle: PublicVehicle) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(vehicle)}
      className="group overflow-hidden text-left border border-teal-300/10 bg-[#10201d] shadow-[0_18px_50px_rgba(0,0,0,0.22)] transition hover:-translate-y-1 hover:border-teal-300/35 hover:shadow-[0_18px_50px_rgba(20,184,166,0.12)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
        <img
          src={vehicle.images[0] || "/cars/prado.jpg"}
          alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <StatusBadge
          status={vehicle.status}
          available={vehicle.is_available}
          className="absolute left-3 top-3"
        />
      </div>
      <div className="p-4">
        <p className="text-lg font-bold">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {vehicle.mileage_km.toLocaleString()} km · {vehicle.transmission} ·{" "}
          {vehicle.fuel}
          {vehicle.color ? ` · ${vehicle.color}` : ""}
        </p>
        <p className="mt-4 text-xl font-bold text-teal-300">
          {formatKsh(vehicle.price_ksh)}
        </p>
      </div>
    </button>
  );
});

function ShowroomVehicleDialog({
  vehicle,
  yard,
  referral,
  brokerPhone,
  brokerPhoneLoading,
  onRegister,
  onOpenChange,
}: {
  vehicle: PublicVehicle;
  yard: PublicYard;
  referral?: string | undefined;
  brokerPhone: string | null;
  brokerPhoneLoading: boolean;
  onRegister: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const submitBooking = useServerFn(createBookingDeposit);
  const saveBuyerPush = useServerFn(saveBuyerPushToken);
  const submitDepositProof = useServerFn(submitCustomerDepositProof);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositBusy, setDepositBusy] = useState(false);
  const [depositSubmitted, setDepositSubmitted] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const recordReferralActivity = useServerFn(
    recordPublicBrokerReferralActivity,
  );
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const whatsappNumber =
    formatKenyaWhatsAppNumber(brokerPhone) ??
    formatKenyaWhatsAppNumber(yard.whatsapp_phone);
  const whatsapp = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi, I'm interested in the ${title} (${formatKsh(vehicle.price_ksh)}) at ${yard.name}.${referral ? ` Ref: ${referral}` : ""}`)}`
    : null;
  const canAcceptDeposit =
    Boolean(yard.deposit_enabled) && Boolean(yard.payment_number?.trim());

  async function chatOnWhatsApp() {
    if (!whatsapp) return;
    const chatWindow = window.open("about:blank", "_blank");
    if (!chatWindow) {
      toast.error("Allow pop-ups to open WhatsApp.");
      return;
    }
    chatWindow.opener = null;
    if (referral && z.string().uuid().safeParse(referral).success) {
      try {
        await recordReferralActivity({
          data: {
            yardSlug: yard.slug,
            brokerId: referral,
            vehicleId: vehicle.id,
            activityType: "whatsapp",
          },
        });
      } catch (error) {
        console.error("Could not record broker WhatsApp referral", error);
        toast.error("Could not record this broker referral activity.");
      }
    }
    chatWindow.location.href = whatsapp;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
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
      await submitBooking({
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
      setSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your request.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitDeposit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setDepositBusy(true);
    try {
      await submitDepositProof({
        data: {
          vehicleId: vehicle.id,
          customerName: String(form.get("depositName")),
          customerPhone: String(form.get("depositPhone")),
          amountSentKsh: Number(form.get("amountSent")),
          transactionCode: String(form.get("transactionCode")),
          ref:
            referral && z.string().uuid().safeParse(referral).success
              ? referral
              : undefined,
        },
      });
      setDepositSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your deposit confirmation.",
      );
    } finally {
      setDepositBusy(false);
    }
  }

  async function copyPaymentValue(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied.`);
    } catch (error) {
      console.error(`Could not copy ${label}`, error);
      toast.error("Clipboard access is unavailable in this browser.");
    }
  }

  const paymentMethod = yard.payment_method ?? "paybill";
  const paymentMethodLabel = {
    paybill: "Paybill",
    till: "Buy Goods (Till)",
    pochi: "Pochi la Biashara",
    phone: "Send Money (Phone)",
  }[paymentMethod];

  return (
    <>
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto bg-[#10201d] p-0 text-slate-100 sm:rounded-lg">
          <DialogHeader className="sr-only">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Vehicle details and viewing request
            </DialogDescription>
          </DialogHeader>
          <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
            <VehiclePhotoGallery images={vehicle.images} title={title} />
            <div className="p-5 sm:p-6">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="mb-3 inline-flex items-center gap-1 text-xs text-slate-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <StatusBadge
                status={vehicle.status}
                available={vehicle.is_available}
              />
              <h2 className="mt-3 text-2xl font-bold">{title}</h2>
              <p className="mt-1 text-2xl font-bold text-teal-300">
                {formatKsh(vehicle.price_ksh)}
              </p>
              {vehicle.video_url && (
                <VehicleWalkaroundVideo videoUrl={vehicle.video_url} />
              )}
              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-white/10 py-4 text-sm">
                {[
                  ["Mileage", `${vehicle.mileage_km.toLocaleString()} km`],
                  [
                    "Engine",
                    vehicle.engine_cc ? `${vehicle.engine_cc} cc` : "—",
                  ],
                  ["Transmission", vehicle.transmission],
                  ["Fuel", vehicle.fuel],
                  ["Color", vehicle.color ?? "—"],
                  ["Drive", vehicle.drive ?? "—"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              {submitted ? (
                <div className="mt-5 border border-teal-300/20 bg-teal-300/10 p-4 text-sm text-teal-100">
                  Your viewing request was submitted. The yard will contact you
                  shortly.
                </div>
              ) : (
                <form onSubmit={submit} className="mt-5 space-y-3">
                  <input
                    name="name"
                    required
                    minLength={2}
                    placeholder="Client name"
                    className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                  />
                  <input
                    name="phone"
                    required
                    placeholder="Phone number"
                    className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                  />
                  <input
                    name="email"
                    type="email"
                    placeholder="Email for viewing updates (optional)"
                    className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                  />
                  <input
                    name="date"
                    type="date"
                    className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                  />
                  <textarea
                    name="note"
                    maxLength={500}
                    placeholder="Preferred date or note"
                    className="min-h-20 w-full border border-white/10 bg-white/[0.05] px-3 py-2 text-sm outline-none"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={pushEnabled}
                      onChange={(event) =>
                        setPushEnabled(event.target.checked)
                      }
                    />
                    Send viewing updates to this browser
                  </label>
                  {canAcceptDeposit && vehicle.is_available && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => void chatOnWhatsApp()}
                        disabled={!whatsapp || brokerPhoneLoading}
                        title={
                          brokerPhoneLoading
                            ? "Loading broker WhatsApp number…"
                            : whatsapp
                              ? undefined
                              : "WhatsApp number not configured yet"
                        }
                        className="flex h-11 items-center justify-center gap-2 bg-[#25D366] px-2 text-center text-sm font-bold text-[#092d32]"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" /> Chat on
                        WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDepositSubmitted(false);
                          setDepositOpen(true);
                        }}
                        className="h-11 bg-teal-300 px-2 text-sm font-bold text-[#092d32] hover:bg-teal-200"
                      >
                        Reserve / Pay Deposit
                      </button>
                    </div>
                  )}
                  {!(canAcceptDeposit && vehicle.is_available) && (
                    <button
                      type="button"
                      onClick={() => void chatOnWhatsApp()}
                      disabled={!whatsapp || brokerPhoneLoading}
                      title={
                        brokerPhoneLoading
                          ? "Loading broker WhatsApp number…"
                          : whatsapp
                            ? undefined
                            : "WhatsApp number not configured yet"
                      }
                      className="flex h-11 items-center justify-center gap-2 bg-[#25D366] font-bold text-[#092d32]"
                    >
                      <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={busy}
                    className="h-11 w-full border border-teal-300/40 font-bold text-teal-200 disabled:opacity-50"
                  >
                    {busy ? "Submitting…" : "Book Viewing / Request Callback"}
                  </button>
                  <button
                    type="button"
                    onClick={onRegister}
                    className="h-10 w-full rounded-lg border border-teal-300/60 text-sm font-semibold text-teal-200"
                  >
                    Register as a Buyer
                  </button>
                </form>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto bg-[#10201d] text-slate-100">
          <DialogHeader>
            <DialogTitle>Reserve {title}</DialogTitle>
            <DialogDescription className="text-slate-400">
              Send your deposit directly to {yard.name} using the M-Pesa details
              below.
            </DialogDescription>
          </DialogHeader>
          {depositSubmitted ? (
            <div className="border border-teal-300/20 bg-teal-300/10 p-4 text-sm text-teal-100">
              Your deposit confirmation is pending verification by the yard
              manager. The vehicle will be marked Reserved after they verify the
              payment.
            </div>
          ) : (
            <div className="space-y-5">
              <section className="space-y-3 border border-white/10 bg-white/[0.03] p-4">
                <div>
                  <h3 className="font-semibold">{paymentMethodLabel}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Deposit amount:{" "}
                    <strong className="text-white">
                      {yard.deposit_amount_kes
                        ? formatKsh(yard.deposit_amount_kes)
                        : "Confirm with the yard"}
                    </strong>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-400">
                    {paymentMethod === "paybill"
                      ? "Paybill number"
                      : paymentMethod === "till"
                        ? "Till number"
                        : paymentMethod === "pochi"
                          ? "Pochi number"
                          : "Phone number"}
                  </span>
                  <span className="flex items-center gap-2 font-semibold">
                    {yard.payment_number}
                    <button
                      type="button"
                      onClick={() =>
                        void copyPaymentValue(
                          yard.payment_number ?? "",
                          "Number",
                        )
                      }
                      aria-label="Copy M-Pesa number"
                      className="rounded border border-white/15 p-2 hover:bg-white/10"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </span>
                </div>
                {paymentMethod === "paybill" && (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-400">Account number</span>
                    <span className="flex items-center gap-2 font-semibold">
                      {yard.payment_account}
                      <button
                        type="button"
                        onClick={() =>
                          void copyPaymentValue(
                            yard.payment_account ?? "",
                            "Account number",
                          )
                        }
                        aria-label="Copy Paybill account number"
                        className="rounded border border-white/15 p-2 hover:bg-white/10"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </span>
                  </div>
                )}
                <p className="border-t border-white/10 pt-3 text-sm text-amber-200">
                  Before sending, verify the registered M-Pesa name is{" "}
                  <strong>{yard.payment_account_name}</strong>. Do not pay if
                  the name does not match.
                </p>
              </section>
              <form
                onSubmit={(event) => void submitDeposit(event)}
                className="space-y-3"
              >
                <h3 className="font-semibold">
                  Submit M-Pesa Deposit Confirmation
                </h3>
                <input
                  name="depositName"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Client name"
                  className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                />
                <input
                  name="depositPhone"
                  required
                  type="tel"
                  placeholder="Client phone (e.g. 0712345678)"
                  className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                />
                <input
                  name="amountSent"
                  required
                  type="number"
                  min="1"
                  step="1"
                  defaultValue={yard.deposit_amount_kes ?? ""}
                  placeholder="Amount sent (KSh)"
                  className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm outline-none"
                />
                <input
                  name="transactionCode"
                  required
                  minLength={6}
                  maxLength={16}
                  autoCapitalize="characters"
                  placeholder="M-Pesa transaction code"
                  className="h-10 w-full border border-white/10 bg-white/[0.05] px-3 text-sm uppercase outline-none"
                />
                <label className="flex items-start gap-2 text-xs text-slate-300">
                  <input type="checkbox" required className="mt-0.5" />I
                  verified the registered recipient name before sending.
                </label>
                <button
                  type="submit"
                  disabled={depositBusy}
                  className="h-11 w-full bg-teal-300 font-bold text-[#092d32] disabled:opacity-50"
                >
                  {depositBusy ? "Submitting…" : "Submit deposit confirmation"}
                </button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
