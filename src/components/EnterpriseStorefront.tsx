import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { useRouteContext } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ChevronDown,
  Instagram,
  MapPin,
  MessageCircle,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { YardLogo } from "@/components/YardLogo";
import { PortalAuthControl } from "@/components/PortalAuthControl";
import { EnterpriseVehicleDetailModal } from "@/components/EnterpriseVehicleDetailModal";
import { authClient } from "@/integrations/auth-client";
import { resolveAuthenticatedPortalAccess } from "@/lib/railway-admin.functions";
import type { PublicVehicle, PublicYard } from "@/lib/catalog.types";
import { formatKsh, formatKenyaWhatsAppNumber } from "@/lib/format";

type EnterpriseStorefrontProps = {
  yard: PublicYard;
  vehicles: PublicVehicle[];
  referral?: string;
  brokerPhone?: string | null;
  onRegister: () => void;
  onGarage: () => void;
};

type FilterSelectProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <label className="space-y-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium normal-case tracking-normal text-slate-900 outline-none transition focus:border-[var(--brand-primary)]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function vehicleWhatsAppUrl(
  phone: string | null | undefined,
  yardName: string,
  vehicle: PublicVehicle,
) {
  const formatted = formatKenyaWhatsAppNumber(phone);
  if (!formatted) return null;
  const message = `Hello ${yardName}, I am interested in the ${vehicle.year} ${vehicle.make} ${vehicle.model}.`;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}

export function EnterpriseStorefront({
  yard,
  vehicles,
  referral,
  brokerPhone,
  onRegister,
  onGarage,
}: EnterpriseStorefrontProps) {
  const { data: session } = authClient.useSession();
  const { customDomainYard } = useRouteContext({ from: "__root__" });
  const resolveAccess = useServerFn(resolveAuthenticatedPortalAccess);
  const [workspaceRole, setWorkspaceRole] = useState<
    "owner" | "manager" | "sales" | "broker" | null
  >(null);
  const [query, setQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [color, setColor] = useState("All");
  const [maxMileage, setMaxMileage] = useState("");
  const [bodyType, setBodyType] = useState("All");
  const [fuel, setFuel] = useState("All");
  const [drive, setDrive] = useState("All");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<PublicVehicle | null>(
    null,
  );

  useEffect(() => {
    if (!session) {
      setWorkspaceRole(null);
      return;
    }
    let active = true;
    resolveAccess()
      .then((access) => {
        if (!active) return;
        const yardAccess = access.yards.find(
          (item) => item.slug === yard.slug,
        );
        setWorkspaceRole(
          yardAccess
            ? {
                OWNER: "owner",
                YARD_MANAGER: "manager",
                SALESPERSON: "sales",
                BROKER: "broker",
              }[yardAccess.role]
            : null,
        );
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Could not resolve storefront workspace access", error);
        setWorkspaceRole(null);
      });
    return () => {
      active = false;
    };
  }, [resolveAccess, session, yard.slug]);

  useEffect(() => {
    const title = `${yard.name} — Cars for Sale in ${yard.location || "Kenya"}`;
    const description =
      yard.hero_tagline ||
      yard.about_story ||
      "Browse verified vehicles in stock.";
    document.title = title;

    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [yard.about_story, yard.hero_tagline, yard.location, yard.name]);

  const optionValues = (field: "color" | "body_type" | "fuel" | "drive") =>
    [
      "All",
      ...Array.from(
        new Set(
          vehicles
            .map((vehicle) => vehicle[field])
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort(),
    ];

  const colors = optionValues("color");
  const bodyTypes = optionValues("body_type");
  const fuels = optionValues("fuel");
  const drives = optionValues("drive");

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const minimum = Number(minPrice);
    const maximum = Number(maxPrice);
    const mileage = Number(maxMileage);
    return vehicles.filter((vehicle) => {
      if (
        normalizedQuery &&
        !`${vehicle.year} ${vehicle.make} ${vehicle.model}`
          .toLowerCase()
          .includes(normalizedQuery)
      )
        return false;
      if (minPrice !== "" && vehicle.price_ksh < minimum) return false;
      if (maxPrice !== "" && vehicle.price_ksh > maximum) return false;
      if (color !== "All" && vehicle.color !== color) return false;
      if (
        maxMileage !== "" &&
        Number.isFinite(mileage) &&
        vehicle.mileage_km > mileage
      )
        return false;
      if (bodyType !== "All" && vehicle.body_type !== bodyType) return false;
      if (fuel !== "All" && vehicle.fuel !== fuel) return false;
      if (drive !== "All" && vehicle.drive !== drive) return false;
      return true;
    });
  }, [
    bodyType,
    color,
    drive,
    fuel,
    maxMileage,
    maxPrice,
    minPrice,
    query,
    vehicles,
  ]);

  const brandStyle = {
    "--brand-primary": yard.brand_color ?? "#14b8a6",
  } as CSSProperties;
  const whatsappNumber = formatKenyaWhatsAppNumber(yard.whatsapp_phone);
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hello ${yard.name}, I would like to enquire about your vehicles.`,
      )}`
    : null;

  const filterControls = (
    <div className="grid gap-4">
      <label className="space-y-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        Search (Make / Model / Year)
        <span className="relative block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try Toyota Prado 2019"
            className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm normal-case tracking-normal text-slate-900 outline-none transition focus:border-[var(--brand-primary)]"
          />
        </span>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Min Price (KSh)
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm normal-case tracking-normal text-slate-900 outline-none transition focus:border-[var(--brand-primary)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Max Price (KSh)
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm normal-case tracking-normal text-slate-900 outline-none transition focus:border-[var(--brand-primary)]"
          />
        </label>
      </div>
      <FilterSelect
        label="Color"
        value={color}
        options={colors}
        onChange={setColor}
      />
      <label className="space-y-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        Max Mileage (km)
        <input
          type="number"
          min="0"
          value={maxMileage}
          onChange={(event) => setMaxMileage(event.target.value)}
          className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm normal-case tracking-normal text-slate-900 outline-none transition focus:border-[var(--brand-primary)]"
        />
      </label>
      <FilterSelect
        label="Body Type"
        value={bodyType}
        options={bodyTypes}
        onChange={setBodyType}
      />
      <FilterSelect
        label="Fuel"
        value={fuel}
        options={fuels}
        onChange={setFuel}
      />
      <FilterSelect
        label="Drive"
        value={drive}
        options={drives}
        onChange={setDrive}
      />
    </div>
  );

  return (
    <div
      className="enterprise-storefront min-h-screen bg-[#f7f8f6] text-slate-950"
      style={brandStyle}
    >
      <nav className="enterprise-enter sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex flex-wrap max-w-7xl items-center justify-between gap-2 px-5 py-4 sm:px-8">
          <a href="#top" className="flex items-center gap-3">
            <YardLogo
              logoUrl={yard.logo_url}
              name={yard.name}
              className="h-11 w-11"
            />
            <span className="font-display text-lg font-bold sm:text-xl">
              {yard.name}
            </span>
          </a>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onGarage}
              className="rounded-full border border-slate-300 px-2.5 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap font-semibold transition hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
            >
              My Garage
            </button>
            <button
              type="button"
              onClick={onRegister}
              className="rounded-full bg-[var(--brand-primary)] px-2.5 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap font-bold text-slate-950"
            >
              Register as a Buyer
            </button>
            <a
              href="#inventory"
              className="rounded-full border border-slate-300 px-2.5 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap font-semibold transition hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
            >
              Browse cars
            </a>
            {workspaceRole ? (
              <a
                href={
                  customDomainYard?.slug === yard.slug
                    ? `/${workspaceRole}`
                    : `/y/${encodeURIComponent(yard.slug)}/${workspaceRole}`
                }
                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-2.5 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap font-semibold text-white shadow-sm"
              >
                <UserRound className="h-4 w-4" />
                My Workspace
              </a>
            ) : (
              <PortalAuthControl
                whiteLabel
                signedOutLabel="Sign In / Sign Up"
                buttonClassName="bg-slate-950 text-white border-slate-950 hover:bg-slate-800 px-2.5 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap"
              />
            )}
          </div>
        </div>
      </nav>

      <header id="top" className="relative overflow-hidden bg-slate-950">
        {yard.hero_bg_url && (
          <img
            src={yard.hero_bg_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/55 to-slate-950/75" />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background: `radial-gradient(circle at 80% 20%, var(--brand-primary), transparent 42%)`,
          }}
        />
        <div className="relative mx-auto grid min-h-[560px] max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1.15fr_.85fr]">
          <div className="enterprise-enter">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
              {yard.name}
            </div>
            <h1 className="max-w-4xl font-display text-4xl font-bold leading-tight text-white sm:text-6xl">
              {yard.hero_tagline ??
                `Find your next car at ${yard.name}, with confidence.`}
            </h1>
            <p className="mt-6 flex items-center gap-2 text-lg text-slate-300">
              <MapPin className="h-5 w-5 text-[var(--brand-primary)]" />
              {yard.physical_address ?? yard.location}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#inventory"
                className="enterprise-primary-shimmer enterprise-lift rounded-full bg-[var(--brand-primary)] px-6 py-3 font-semibold text-slate-950"
              >
                Explore available cars
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="enterprise-lift rounded-full border border-white/30 px-6 py-3 font-semibold text-white"
                >
                  Talk to our team
                </a>
              )}
              <button
                type="button"
                onClick={onRegister}
                className="enterprise-lift rounded-full border border-white/30 px-6 py-3 font-semibold text-white"
              >
                Register as a Buyer
              </button>
            </div>
          </div>
          <div className="enterprise-enter enterprise-enter-delay rounded-[2rem] border border-white/15 bg-white/10 p-8 text-white backdrop-blur">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              Welcome to {yard.name}
            </p>
            <p className="mt-4 text-lg leading-8 text-slate-200">
              {yard.about_story ??
                "A trusted Kenyan dealership offering carefully selected vehicles, clear guidance, and responsive support."}
            </p>
          </div>
        </div>
      </header>

      <main>
        <section id="inventory" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              Available inventory
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Find the right vehicle
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white shadow-sm lg:hidden"
          >
            <SlidersHorizontal className="h-5 w-5" />
            Filter Your Search
          </button>

          <div className="mt-5 flex items-start gap-8">
            <aside className="hidden lg:block lg:w-72 lg:shrink-0">
              <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-5 font-display text-xl font-bold">
                  Filter vehicles
                </h3>
                {filterControls}
              </div>
            </aside>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-500">
                {results.length}{" "}
                {results.length === 1 ? "vehicle" : "vehicles"} found
              </p>
              <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {results.map((vehicle) => {
              const whatsapp = vehicleWhatsAppUrl(
                yard.whatsapp_phone,
                yard.name,
                vehicle,
              );
              return (
                <article
                  key={vehicle.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedVehicle(vehicle)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedVehicle(vehicle);
                    }
                  }}
                  className="enterprise-shimmer enterprise-lift cursor-pointer overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                >
                  {vehicle.images[0] ? (
                    <img
                      src={vehicle.images[0]}
                      alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-slate-100 text-sm font-semibold text-slate-500">
                      Image coming soon
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-bold">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {vehicle.status}
                      </span>
                    </div>
                    <p className="mt-3 text-xl font-bold text-[var(--brand-primary)]">
                      {formatKsh(vehicle.price_ksh)}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                      <span>{vehicle.mileage_km.toLocaleString()} km</span>
                      <span>{vehicle.transmission}</span>
                      <span>{vehicle.fuel}</span>
                      {vehicle.drive && <span>{vehicle.drive}</span>}
                    </div>
                    {whatsapp && (
                      <a
                        href={whatsapp}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="enterprise-primary-shimmer mt-5 flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] font-semibold text-slate-950 transition hover:brightness-110"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Ask about this car
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
              </div>
              {results.length === 0 && (
                <div className="mt-5 rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
                  No vehicles match those filters.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="bg-slate-100">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              Customer recommendations
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold">
              Trusted by Kenyan buyers
            </h2>
            <div className="enterprise-marquee mt-8 overflow-hidden">
              <div className="enterprise-marquee-track flex w-max gap-5">
                {[
                  ...(yard.testimonials_json ?? []),
                  ...(yard.testimonials_json ?? []),
                ].map((review, index) => (
                  <blockquote
                    key={`${review.name}-${index}`}
                    className="enterprise-testimonial enterprise-lift w-[320px] shrink-0 rounded-3xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        Verified Customer ✓
                      </span>
                      <span className="text-sm font-bold text-amber-500">
                        {review.rating ?? 5} ★
                      </span>
                    </div>
                    <p className="mt-4 text-lg leading-8 text-slate-700">
                      “{review.quote}”
                    </p>
                    <footer className="mt-5">
                      <p className="font-bold">{review.name}</p>
                      <p className="text-sm text-slate-500">{review.location}</p>
                    </footer>

                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
            Frequently asked questions
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold">
            Buying with {yard.name}
          </h2>
          <div className="mt-8 space-y-3">
            {(yard.faqs_json ?? []).map((faq, index) => (
              <details
                key={`${faq.question}-${index}`}
                className="enterprise-faq rounded-2xl border border-slate-200 bg-white px-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold">
                  {faq.question}
                  <ChevronDown className="h-5 w-5 shrink-0 transition" />
                </summary>
                <p className="pb-5 leading-7 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3 text-white">
              <YardLogo
                logoUrl={yard.logo_url}
                name={yard.name}
                className="h-12 w-12"
              />
              <p className="font-display text-xl font-bold">{yard.name}</p>
            </div>
            <p className="mt-4 leading-7">{yard.about_story}</p>
          </div>
          <div>
            <h3 className="font-display font-bold text-white">Visit & contact</h3>
            <p className="mt-4 flex items-start gap-2">
              <MapPin className="mt-1 h-4 w-4 shrink-0" />
              {yard.location}
            </p>
            {yard.whatsapp_phone && (
              <p className="mt-3">{yard.whatsapp_phone}</p>
            )}
            {yard.contact_email && (
              <a
                href={`mailto:${yard.contact_email}`}
                className="mt-3 block hover:text-white"
              >
                {yard.contact_email}
              </a>
            )}
          </div>
          <div>
            <h3 className="font-display font-bold text-white">
              Dealership terms & privacy
            </h3>
            <p className="mt-4 leading-7">
              {yard.dealership_terms ??
                "Vehicle availability, pricing, and finance terms are confirmed before purchase. Personal details are used only to respond to your enquiry and arrange your vehicle."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRegister}
                className="rounded-full bg-[var(--brand-primary)] px-5 py-2 text-sm font-bold text-slate-950"
              >
                Register as a Buyer
              </button>
              <button
                type="button"
                onClick={onGarage}
                className="rounded-full border border-slate-600 px-5 py-2 text-sm font-semibold text-white"
              >
                My Requests / Garage
              </button>
            </div>
          </div>
        </div>
      </footer>

      <div
        className={`fixed inset-0 z-[70] lg:hidden ${mobileFiltersOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!mobileFiltersOpen}
      >
        <button
          type="button"
          aria-label="Close vehicle filters"
          onClick={() => setMobileFiltersOpen(false)}
          className={`absolute inset-0 bg-slate-950/50 transition-opacity ${mobileFiltersOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[min(90vw,22rem)] overflow-y-auto bg-white p-5 shadow-2xl transition-transform ${mobileFiltersOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-xl font-bold">Filter vehicles</h3>
            <button
              type="button"
              aria-label="Close vehicle filters"
              onClick={() => setMobileFiltersOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {filterControls}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="mt-6 h-12 w-full rounded-xl bg-slate-950 text-sm font-bold text-white"
          >
            Show {results.length}{" "}
            {results.length === 1 ? "vehicle" : "vehicles"}
          </button>
        </aside>
      </div>

      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="enterprise-social flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl"
          >
            <MessageCircle className="h-6 w-6" />
          </a>
        )}
        {yard.instagram_url && (
          <a
            href={yard.instagram_url}
            target="_blank"
            rel="noreferrer"
            aria-label="Visit our Instagram"
            className="enterprise-social flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCAF45] text-white shadow-xl"
          >
            <Instagram className="h-6 w-6" />
          </a>
        )}
        {yard.tiktok_url && (
          <a
            href={yard.tiktok_url}
            target="_blank"
            rel="noreferrer"
            aria-label="Visit our TikTok"
            className="enterprise-social flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-xl"
          >
            <span className="text-xl font-bold">♪</span>
          </a>
        )}
      </div>
      {selectedVehicle && (
        <EnterpriseVehicleDetailModal
          vehicle={selectedVehicle}
          yard={yard}
          referral={referral}
          brokerPhone={brokerPhone}
          onRegister={onRegister}
          onClose={() => setSelectedVehicle(null)}
        />
      )}
    </div>
  );
}
