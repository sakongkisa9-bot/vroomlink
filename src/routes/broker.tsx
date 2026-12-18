import { createFileRoute } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Download, Eye } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { MetricCard, PortalShell } from "@/components/PortalShell";
import { SubscriptionExpiredScreen } from "@/components/SubscriptionExpiredScreen";
import { YardMaintenanceScreen } from "@/components/MaintenanceScreen";
import { formatKsh } from "@/lib/format";
import {
  getBrokerDashboard,
  resolveAuthenticatedPortalAccess,
  submitBrokerLead,
} from "@/lib/railway-admin.functions";
import { buildReferralUrl, buildWhatsAppPitch } from "@/lib/broker-share";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BROKER_LEAD_STATUS_LABEL,
  BROKER_LEAD_STATUS_STYLE,
} from "@/lib/deals";

export const Route = createFileRoute("/broker")({
  head: () => ({ meta: [{ title: "Broker Dashboard | VroomLink" }] }),
  component: () => <BrokerDashboard />,
});

export function BrokerDashboard({ initialYardId }: { initialYardId?: string }) {
  const loadDashboard = useServerFn(getBrokerDashboard);
  const loadPortalAccess = useServerFn(resolveAuthenticatedPortalAccess);
  const saveLead = useServerFn(submitBrokerLead);
  const [dashboard, setDashboard] = useState<Awaited<
    ReturnType<typeof getBrokerDashboard>
  > | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockedYardName, setLockedYardName] = useState<string | null>(null);
  const [lockedYardSlug, setLockedYardSlug] = useState<string | null>(null);
  const [lockedIsShutDown, setLockedIsShutDown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCarId, setSelectedCarId] = useState("");
  const [selectedYardId, setSelectedYardId] = useState(initialYardId ?? "");
  const [inventorySearch, setInventorySearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "available" | "reserved" | "transit" | "sold"
  >("available");
  const [makeFilter, setMakeFilter] = useState("All Makes");
  const [dismissedAlert, setDismissedAlert] = useState(false);
  const leadStatusesRef = useRef<Record<string, string>>({});
  const autoLoadedYardId = useRef<string | null>(null);
  const referralActivityRef = useRef<{
    yardId: string;
    ids: Set<string>;
  } | null>(null);
  const [photosVehicle, setPhotosVehicle] = useState<
    NonNullable<typeof dashboard>["cars"][number] | null
  >(null);

  const refreshDashboard = useCallback(
    async (showToast = true) => {
      setLoading(true);
      try {
        const access = await loadPortalAccess();
        const yardId = initialYardId || selectedYardId;
        const lockedYard = access.yards.find(
          (yard) =>
            yard.role === "BROKER" &&
            (yard.subscriptionLocked || yard.isShutDown) &&
            (!yardId || yard.dealerId === yardId),
        );
        if (lockedYard) {
          setLockedYardName(lockedYard.yardName);
          setLockedYardSlug(lockedYard.slug);
          setLockedIsShutDown(lockedYard.isShutDown);
          setDashboard(null);
          return;
        }
        setLockedYardName(null);
        setLockedYardSlug(null);
        setLockedIsShutDown(false);
        const result = await loadDashboard({
          data: { yardId: initialYardId || selectedYardId || undefined },
        });
        setSelectedYardId(result.dealerId);
        setDashboard(result);
        setSelectedCarId((current) =>
          result.cars.some(
            (car) =>
              car.id === current &&
              car.is_available &&
              !car.is_reserved &&
              !car.sold_at,
          )
            ? current
            : (result.cars.find(
                (car) => car.is_available && !car.is_reserved && !car.sold_at,
              )?.id ?? ""),
        );
        if (showToast) toast.success("Live broker records loaded.");
      } catch (error) {
        setDashboard(null);
        setLockedYardName(null);
        setLockedYardSlug(null);
        setLockedIsShutDown(false);
        console.error("Could not load broker dashboard", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load broker records. Sign in as an active broker.",
        );
      } finally {
        setLoading(false);
      }
    },
    [initialYardId, loadDashboard, loadPortalAccess, selectedYardId],
  );

  useEffect(() => {
    const yardId = initialYardId ?? "";
    if (autoLoadedYardId.current === yardId) return;
    autoLoadedYardId.current = yardId;
    void refreshDashboard(false);
  }, [initialYardId, refreshDashboard]);

  async function copyReferralLink(vehicleId: string) {
    if (!dashboard) return;
    const vehicle = dashboard.cars.find((car) => car.id === vehicleId);
    if (!vehicle) return;
    const url = buildReferralUrl(
      window.location.origin,
      { id: vehicle.id },
      dashboard.yardSlug,
      dashboard.brokerWorkerId,
    );
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Referral link copied.");
    } catch (error) {
      console.error("Could not copy broker referral link", error);
      toast.error("Clipboard access is unavailable in this browser.");
    }
  }

  async function copyWhatsAppPitch(vehicleId: string) {
    if (!dashboard) return;
    const vehicle = dashboard.cars.find((car) => car.id === vehicleId);
    if (!vehicle) return;
    const referralUrl = buildReferralUrl(
      window.location.origin,
      { id: vehicle.id },
      dashboard.yardSlug,
      dashboard.brokerWorkerId,
    );
    const pitch = buildWhatsAppPitch(
      {
        id: vehicle.id,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        selling_price: vehicle.selling_price,
        mileage_km: vehicle.mileage_km,
        transmission: vehicle.transmission,
        fuel: vehicle.fuel,
        stage_name: vehicle.stage_name,
        is_available: vehicle.is_available,
        eta_date: vehicle.eta_date,
      },
      dashboard.yardName,
      referralUrl,
    );
    try {
      await navigator.clipboard.writeText(pitch);
      toast.success("WhatsApp pitch copied.");
    } catch (error) {
      console.error("Could not copy WhatsApp pitch", error);
      toast.error("Clipboard access is unavailable in this browser.");
    }
  }

  async function downloadVehiclePhoto(imageUrl: string, index: number) {
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error("Could not download this vehicle photo.");
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `vehicle-photo-${index + 1}.${blob.type.split("/")[1] || "jpg"}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  async function downloadAllVehiclePhotos(images: string[]) {
    try {
      await Promise.all(
        images.map((image, index) => downloadVehiclePhoto(image, index)),
      );
      toast.success(`${images.length} vehicle photos downloaded.`);
    } catch (error) {
      console.error("Could not download all vehicle photos", error);
      toast.error(
        error instanceof Error ? error.message : "Could not download photos.",
      );
    }
  }

  useEffect(() => {
    if (!dashboard) return;
    const nextStatuses = Object.fromEntries(
      dashboard.leads.map((lead) => [lead.id, lead.status]),
    );
    for (const lead of dashboard.leads) {
      const previous = leadStatusesRef.current[lead.id];
      if (previous && previous !== lead.status) {
        toast.info(
          `${lead.customer_name} lead: ${BROKER_LEAD_STATUS_LABEL[lead.status] ?? lead.status}`,
        );
      }
    }
    leadStatusesRef.current = nextStatuses;
  }, [dashboard]);

  useEffect(() => {
    if (!dashboard) return;
    const currentIds = new Set(
      dashboard.referralActivity.map((activity) => activity.id),
    );
    if (referralActivityRef.current?.yardId === dashboard.dealerId) {
      for (const activity of dashboard.referralActivity) {
        if (!referralActivityRef.current.ids.has(activity.id)) {
          toast.info(
            `New referral ${activity.activity_type} from your link${activity.brand ? `: ${activity.year} ${activity.brand} ${activity.model}` : ""}.`,
          );
        }
      }
    }
    referralActivityRef.current = {
      yardId: dashboard.dealerId,
      ids: currentIds,
    };
  }, [dashboard]);

  useEffect(() => {
    if (!dashboard) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshDashboard(false);
    }, 30000);
    return () => window.clearInterval(interval);
  }, [dashboard, refreshDashboard]);

  const makes = useMemo(
    () => [
      "All Makes",
      ...Array.from(
        new Set((dashboard?.cars ?? []).map((car) => car.brand)),
      ).sort(),
    ],
    [dashboard],
  );

  const filteredCars = useMemo(() => {
    if (!dashboard) return [];
    const query = inventorySearch.trim().toLowerCase();
    return dashboard.cars.filter((vehicle) => {
      const matchesSearch =
        !query ||
        `${vehicle.year} ${vehicle.brand} ${vehicle.model}`
          .toLowerCase()
          .includes(query);
      const matchesMake =
        makeFilter === "All Makes" || vehicle.brand === makeFilter;
      const matchesAvailability =
        availabilityFilter === "available"
          ? vehicle.is_available && !vehicle.is_reserved && !vehicle.sold_at
          : availabilityFilter === "reserved"
            ? Boolean(vehicle.is_reserved) && !vehicle.sold_at
            : availabilityFilter === "transit"
              ? !vehicle.is_available && !vehicle.sold_at
              : Boolean(vehicle.sold_at);
      return matchesSearch && matchesMake && matchesAvailability;
    });
  }, [dashboard, inventorySearch, makeFilter, availabilityFilter]);

  const vehicleAlert = useMemo(() => {
    if (!dashboard || dismissedAlert) return null;
    const leadCarIds = new Set(dashboard.leads.map((lead) => lead.car_id));
    return (
      dashboard.cars.find(
        (vehicle) =>
          leadCarIds.has(vehicle.id) &&
          (vehicle.is_reserved || Boolean(vehicle.sold_at)),
      ) ?? null
    );
  }, [dashboard, dismissedAlert]);

  async function handleSubmitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dashboard || !selectedCarId) {
      toast.error("Select an available broker-enabled vehicle.");
      return;
    }
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSubmitting(true);
    try {
      await saveLead({
        data: {
          yardId: selectedYardId || dashboard.dealerId,
          carId: selectedCarId,
          customerName: String(form.get("customerName")),
          customerPhone: String(form.get("customerPhone")),
        },
      });
      formElement.reset();
      toast.success("Customer lead saved.");
      await refreshDashboard(false);
    } catch (error) {
      console.error("Could not submit broker lead", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save this customer lead.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (lockedYardName) {
    if (lockedIsShutDown)
      return <YardMaintenanceScreen yardName={lockedYardName} />;
    return (
      <SubscriptionExpiredScreen
        owner={false}
        yardName={lockedYardName}
        {...(lockedYardSlug ? { yardSlug: lockedYardSlug } : {})}
      />
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center justify-center px-4 py-10">
          <section className="max-w-md text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Broker access
            </p>
            <h1 className="mt-3 text-3xl font-bold">Broker Workspace</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {loading
                ? "Loading your assigned workspace…"
                : "Load your assigned workspace to see inventory, leads, and commissions."}
            </p>
            <button
              type="button"
              onClick={() => void refreshDashboard()}
              disabled={loading}
              className="mt-6 h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? "Loading workspace…" : "Load broker workspace"}
            </button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <PortalShell
      yardSlug={dashboard?.yardSlug}
      yardId={dashboard?.dealerId}
      enterprise={dashboard?.planTier === "enterprise"}
      yardName={dashboard?.yardName}
      logoUrl={dashboard?.logoUrl}
      brandColor={dashboard?.brandColor}
      navigation={
        dashboard?.planTier === "enterprise"
          ? [
              {
                label: "Overview",
                active: true,
                onClick: () =>
                  document
                    .getElementById("broker-overview")
                    ?.scrollIntoView({ behavior: "smooth" }),
              },
              {
                label: "Inventory",
                onClick: () =>
                  document
                    .getElementById("broker-inventory")
                    ?.scrollIntoView({ behavior: "smooth" }),
              },
              {
                label: "Leads",
                onClick: () =>
                  document
                    .getElementById("broker-leads")
                    ?.scrollIntoView({ behavior: "smooth" }),
              },
              {
                label: "Commissions",
                onClick: () =>
                  document
                    .getElementById("broker-commissions")
                    ?.scrollIntoView({ behavior: "smooth" }),
              },
            ]
          : undefined
      }
      title="Broker Workspace"
      description="Your private yard inventory, customer leads, and completed-sale commissions."
      activeSection="Overview"
      onRefresh={() => void refreshDashboard()}
      refreshing={loading}
    >
      {vehicleAlert && (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
          <p>
            <strong>Heads up:</strong> {vehicleAlert.year} {vehicleAlert.brand}{" "}
            {vehicleAlert.model} (which you have an active lead on) was marked{" "}
            <strong>
              {vehicleAlert.sold_at ? "Sold" : "Reserved / On Hold"}
            </strong>
            .
          </p>
          <button
            type="button"
            onClick={() => setDismissedAlert(true)}
            className="shrink-0 rounded px-2 py-1 text-xs font-semibold hover:bg-amber-500/10"
          >
            Dismiss
          </button>
        </div>
      )}
      {dashboard.yards.length > 1 && (
        <div className="mb-6 flex justify-end">
          <label className="mr-auto flex items-center gap-2 text-sm font-semibold">
            Yard
            <select
              value={selectedYardId}
              onChange={(event) => {
                setSelectedYardId(event.target.value);
                void (async () => {
                  setLoading(true);
                  try {
                    const result = await loadDashboard({
                      data: { yardId: event.target.value },
                    });
                    setDashboard(result);
                    setSelectedCarId(
                      result.cars.find(
                        (car) =>
                          car.is_available && !car.is_reserved && !car.sold_at,
                      )?.id ?? "",
                    );
                  } catch (error) {
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : "Could not switch yards.",
                    );
                  } finally {
                    setLoading(false);
                  }
                })();
              }}
              className="h-10 rounded-lg border bg-card px-3"
            >
              {dashboard.yards.map((yard) => (
                <option key={yard.id} value={yard.id}>
                  {yard.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <section id="broker-overview" className="grid gap-4 sm:grid-cols-2">
        <MetricCard
          label="Commissions Earned (KSh)"
          value={formatKsh(Number(dashboard.commissionEarnedKsh))}
          detail="Recorded only after a dealer completes a vehicle sale"
        />
        <MetricCard
          label="Active Leads"
          value={String(dashboard.activeLeadCount)}
          detail="Your new and contacted customer leads"
        />
        <MetricCard
          label="Referral Activity"
          value={String(dashboard.referralActivityCount)}
          detail="Recent visits and inquiries from your links"
        />
      </section>

      <section id="broker-inventory" className="vroom-card mt-8 p-5">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Private broker inventory</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Wholesale costs and commission rates are private yard records, not
            public catalog data.
          </p>
        </div>
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={inventorySearch}
              onChange={(event) => setInventorySearch(event.target.value)}
              placeholder="Search make, model, or year..."
              className="h-10 min-w-[220px] flex-1 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <select
              value={makeFilter}
              onChange={(event) => setMakeFilter(event.target.value)}
              className="h-10 rounded-lg border bg-background px-3 text-sm"
            >
              {makes.map((make) => (
                <option key={make} value={make}>
                  {make}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ["available", "Available (In Yard)"],
              ["reserved", "Reserved / On Hold"],
              ["transit", "In Transit / Pre-Order"],
              ["sold", "Recently Sold (7 days)"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  setAvailabilityFilter(
                    value as "available" | "reserved" | "transit" | "sold",
                  )
                }
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  availabilityFilter === value
                    ? "bg-primary text-primary-foreground"
                    : "border bg-background hover:bg-accent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="vroom-table w-full min-w-[720px] text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3 font-semibold">Vehicle</th>
                <th className="px-3 py-3 font-semibold">Retail listing</th>
                <th className="px-3 py-3 font-semibold">Wholesale cost</th>
                <th className="px-3 py-3 font-semibold">Commission rate</th>
                <th className="px-3 py-3 font-semibold">Photos</th>
                <th className="px-3 py-3 font-semibold">Referral</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredCars.map((vehicle) => {
                const sold = Boolean(vehicle.sold_at);
                const status = sold
                  ? "Sold"
                  : vehicle.is_reserved
                    ? "Reserved"
                    : vehicle.is_available
                      ? "In Yard — Ready"
                      : "Pre-Order / In Transit";
                return (
                  <tr
                    key={vehicle.id}
                    className={sold ? "bg-muted/40 text-muted-foreground" : ""}
                  >
                    <td className="px-3 py-4 font-medium">
                      <div className="flex items-center gap-3">
                        {vehicle.images[0] ? (
                          <img
                            src={vehicle.images[0]}
                            alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
                            className="h-14 w-20 shrink-0 rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground">
                            No photo
                          </div>
                        )}
                        <div>
                          {vehicle.year} {vehicle.brand} {vehicle.model}
                        </div>
                      </div>
                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                          sold
                            ? "bg-red-500/15 text-red-700 dark:text-red-400"
                            : vehicle.is_reserved
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                              : vehicle.is_available
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                : "bg-sky-500/15 text-sky-700 dark:text-sky-400"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <span className="tabular-nums">
                        {formatKsh(Number(vehicle.selling_price))}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <span className="tabular-nums">
                        {formatKsh(Number(vehicle.wholesale_price))}
                      </span>
                    </td>
                    <td className="px-3 py-4 font-semibold text-primary">
                      {Number(vehicle.broker_commission_rate_percent)}%
                    </td>
                    <td className="px-3 py-4">
                      <button
                        type="button"
                        disabled={!vehicle.images.length}
                        onClick={() => setPhotosVehicle(vehicle)}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Eye className="h-4 w-4" />
                        View &amp; Download Photos
                      </button>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-nowrap gap-2">
                        <button
                          type="button"
                          disabled={sold || vehicle.is_reserved}
                          onClick={() => void copyReferralLink(vehicle.id)}
                          className="whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Generate Referral Link
                        </button>
                        <button
                          type="button"
                          disabled={sold || vehicle.is_reserved}
                          onClick={() => void copyWhatsAppPitch(vehicle.id)}
                          className="whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold text-primary transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Copy WhatsApp Pitch
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredCars.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-8 text-center text-muted-foreground"
                  >
                    No active vehicles with broker terms are available in your
                    yard.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div id="broker-leads" className="mt-8 grid gap-6 xl:grid-cols-2">
        <form
          onSubmit={(event) => void handleSubmitLead(event)}
          className="rounded-2xl border bg-card p-5 shadow-sm"
        >
          <h2 className="text-xl font-semibold">Submit Customer Lead</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Customer contact details are visible only to you and the yard&apos;s
            manager/owner.
          </p>
          <div className="mt-5 space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">
              Customer name
              <input
                name="customerName"
                required
                maxLength={160}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Phone number
              <input
                name="customerPhone"
                required
                maxLength={24}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Vehicle of interest
              <select
                required
                value={selectedCarId}
                onChange={(event) => setSelectedCarId(event.target.value)}
                disabled={!dashboard?.cars.length}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              >
                {dashboard?.cars
                  .filter(
                    (vehicle) =>
                      vehicle.is_available &&
                      !vehicle.is_reserved &&
                      !vehicle.sold_at,
                  )
                  .map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.year} {vehicle.brand} {vehicle.model}
                    </option>
                  ))}
                {!dashboard?.cars.some(
                  (vehicle) =>
                    vehicle.is_available &&
                    !vehicle.is_reserved &&
                    !vehicle.sold_at,
                ) && <option value="">No available vehicles</option>}
              </select>
            </label>
          </div>
          <button
            type="submit"
            disabled={submitting || !dashboard?.cars.length}
            className="mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            {submitting ? "Saving…" : "Submit customer lead"}
          </button>
        </form>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-xl font-semibold">
            My Customer Leads &amp; Referral Activity
          </h2>
          <div className="mt-4 space-y-3">
            {dashboard?.leads.map((lead) => (
              <article key={lead.id} className="rounded-xl border p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{lead.customer_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {lead.customer_phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    {lead.test_drive_status === "test_drive_scheduled"
                      ? "Test Drive Scheduled"
                      : lead.test_drive_status === "test_drive_completed"
                        ? "Test Drive Completed"
                        : lead.test_drive_status === "negotiating"
                          ? "Negotiating"
                          : lead.test_drive_status === "closed_sold"
                            ? "Closed / Sold"
                            : BROKER_LEAD_STATUS_LABEL[lead.status] ?? lead.status}
                  </span>
                </div>
                <p className="mt-2 text-sm">
                  {lead.year} {lead.brand} {lead.model}
                </p>
                {lead.test_drive_scheduled_at && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Test drive scheduled: {new Date(lead.test_drive_scheduled_at).toLocaleString("en-KE")}
                  </p>
                )}
                {lead.test_drive_note && (
                  <p className="mt-1 text-sm">Test drive: {lead.test_drive_note}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(lead.created_at).toLocaleString("en-KE")}
                </p>
              </article>
            ))}
            {dashboard?.leads.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                You have not submitted any customer leads yet.
              </p>
            )}
          </div>
          <div className="mt-6 border-t pt-4">
            <h3 className="font-semibold">
              Referral activity ({dashboard?.referralActivityCount ?? 0})
            </h3>
            <div className="mt-3 space-y-2">
              {dashboard?.referralActivity.map((activity) => (
                <article
                  key={activity.id}
                  className="rounded-lg border bg-background p-3 text-sm"
                >
                  <p className="font-medium">
                    {activity.activity_type === "visit"
                      ? "Showroom visit"
                      : activity.activity_type === "viewing"
                        ? "Viewing request"
                        : activity.activity_type === "deposit"
                          ? "Deposit confirmation"
                          : "WhatsApp chat"}
                    {activity.brand
                      ? ` · ${activity.year} ${activity.brand} ${activity.model}`
                      : ""}
                  </p>
                  {activity.customer_name && (
                    <p className="mt-1 text-muted-foreground">
                      {activity.customer_name}
                      {activity.customer_phone
                        ? ` · ${activity.customer_phone}`
                        : ""}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(activity.created_at).toLocaleString("en-KE")}
                  </p>
                </article>
              ))}
              {dashboard?.referralActivity.length === 0 && (
                <p className="py-4 text-sm text-muted-foreground">
                  No one has used your referral links yet.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>

      <section id="broker-commissions" className="vroom-card mt-8 p-5">
        <h2 className="text-xl font-semibold">Completed-sale commissions</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Commission amounts are calculated by the database from each recorded
          final sale price.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="vroom-table w-full min-w-[640px] text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3 font-semibold">Vehicle</th>
                <th className="px-3 py-3 font-semibold">Final sale</th>
                <th className="px-3 py-3 font-semibold">Rate</th>
                <th className="px-3 py-3 font-semibold">Commission earned</th>
                <th className="px-3 py-3 font-semibold">Completed</th>
                <th className="px-3 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {dashboard?.commissions.map((commission) => (
                <tr key={commission.id}>
                  <td className="px-3 py-4 font-medium">
                    {commission.year} {commission.brand} {commission.model}
                  </td>
                  <td className="px-3 py-4 tabular-nums">
                    {formatKsh(Number(commission.final_sale_price))}
                  </td>
                  <td className="px-3 py-4">
                    {Number(commission.commission_rate_percent)}%
                  </td>
                  <td className="px-3 py-4 font-semibold tabular-nums text-primary">
                    {formatKsh(Number(commission.commission_amount))}
                  </td>
                  <td className="px-3 py-4">
                    {new Date(commission.sold_at).toLocaleDateString("en-KE")}
                  </td>
                  <td className="px-3 py-4">
                    {commission.broker_commission_paid_at ? (
                      <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {dashboard?.commissions.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-muted-foreground"
                  >
                    No completed-sale commissions have been recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <Dialog
        open={photosVehicle !== null}
        onOpenChange={(open) => !open && setPhotosVehicle(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {photosVehicle
                ? `${photosVehicle.year} ${photosVehicle.brand} ${photosVehicle.model} photos`
                : "Vehicle photos"}
            </DialogTitle>
            <DialogDescription>
              View the uploaded photos or download them individually or all at
              once.
            </DialogDescription>
          </DialogHeader>
          {photosVehicle && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {photosVehicle.images.map((image, index) => (
                  <figure key={`${image}-${index}`} className="space-y-2">
                    <img
                      src={image}
                      alt={`${photosVehicle.year} ${photosVehicle.brand} ${photosVehicle.model} photo ${index + 1}`}
                      className="aspect-[4/3] w-full rounded-lg bg-muted object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void downloadVehiclePhoto(image, index).catch(
                          (error: unknown) => {
                            console.error(
                              "Could not download vehicle photo",
                              error,
                            );
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : "Could not download photo.",
                            );
                          },
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-accent"
                    >
                      <Download className="h-4 w-4" /> Download photo{" "}
                      {index + 1}
                    </button>
                  </figure>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  void downloadAllVehiclePhotos(photosVehicle.images)
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                <Download className="h-4 w-4" /> Download all photos
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PortalShell>
  );
}
