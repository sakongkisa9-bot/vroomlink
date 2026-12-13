import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { MetricCard, PortalShell } from "@/components/PortalShell";
import { SubscriptionExpiredScreen } from "@/components/SubscriptionExpiredScreen";
import { YardMaintenanceScreen } from "@/components/MaintenanceScreen";
import { YardQrCodeButton } from "@/components/YardQrCodeButton";
import {
  DealDialog,
  LeadsAndDeals,
  type DealDraft,
} from "@/components/SalespersonDeals";
import {
  getSalespersonDashboard,
  resolveAuthenticatedPortalAccess,
} from "@/lib/railway-admin.functions";
import { isOpenDeal } from "@/lib/deals";
import { formatKsh } from "@/lib/format";

type Dashboard = Awaited<ReturnType<typeof getSalespersonDashboard>>;
type Car = Dashboard["cars"][number];
type Tab = "stock" | "deals" | "sales";

function shareOnWhatsApp(car: Car, yardName: string, yardSlug: string) {
  const origin = window.location.origin;
  const specs = [
    car.mileage_km > 0 ? `${car.mileage_km.toLocaleString("en-KE")} km` : null,
    car.transmission,
    car.fuel,
    car.engine_cc ? `${car.engine_cc.toLocaleString("en-KE")} cc` : null,
    car.color,
  ].filter(Boolean);
  const message = [
    `${car.year} ${car.brand} ${car.model}`,
    formatKsh(Number(car.selling_price)),
    specs.join(" · "),
    "",
    `View this car: ${origin}/cars/${car.id}?yard=${encodeURIComponent(yardSlug)}`,
    `More from ${yardName}: ${origin}/y/${encodeURIComponent(yardSlug)}`,
  ].join("\n");
  window.open(
    `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer",
  );
}

function StockCard({
  car,
  held,
  onSubmitDeal,
  onShare,
}: {
  car: Car;
  held: boolean;
  onSubmitDeal: () => void;
  onShare: () => void;
}) {
  const specs = [
    car.mileage_km > 0 ? `${car.mileage_km.toLocaleString("en-KE")} km` : null,
    car.transmission,
    car.fuel,
    car.engine_cc ? `${car.engine_cc.toLocaleString("en-KE")} cc` : null,
    car.body_type,
    car.drive,
  ].filter((value): value is string => Boolean(value));
  return (
    <article className="vroom-card flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] bg-muted">
        {car.image ? (
          <img
            src={car.image}
            alt={`${car.year} ${car.brand} ${car.model}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No photo
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!car.is_available && (
            <span className="rounded-full bg-ocean px-2.5 py-1 text-xs font-semibold text-ocean-foreground shadow-sm">
              {car.stage_name}
            </span>
          )}
          {held && (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              On hold
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold">
          {car.year} {car.brand} {car.model}
        </h3>
        <p className="text-lg font-bold tabular-nums text-primary">
          {formatKsh(Number(car.selling_price))}
        </p>
        <p className="text-xs text-muted-foreground">{specs.join(" · ")}</p>
        {car.is_available ? (
          car.bay_location && (
            <p className="text-xs font-medium">Bay: {car.bay_location}</p>
          )
        ) : (
          <p className="text-xs text-muted-foreground">
            {car.eta_date
              ? `Expected ${new Date(car.eta_date).toLocaleDateString("en-KE")}`
              : "Arrival date not set"}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={held}
            onClick={onSubmitDeal}
            className="h-9 flex-1 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {held ? "Deal pending" : "Submit deal"}
          </button>
          <button
            type="button"
            onClick={onShare}
            className="h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted"
          >
            Share on WhatsApp
          </button>
        </div>
      </div>
    </article>
  );
}

function AvailableStock({
  dashboard,
  onSubmitDeal,
}: {
  dashboard: Dashboard;
  onSubmitDeal: (carId: string) => void;
}) {
  const [showEarly, setShowEarly] = useState(false);
  const held = new Set(dashboard.heldCarIds);
  const ready = dashboard.cars.filter((car) => car.is_available);
  const early = dashboard.cars.filter((car) => !car.is_available);
  const shown = showEarly ? [...ready, ...early] : ready;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Available stock</h2>
          <p className="text-sm text-muted-foreground">
            {ready.length} {ready.length === 1 ? "car" : "cars"} in the yard
            right now.
          </p>
        </div>
        {early.length > 0 && (
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={showEarly}
              onChange={(event) => setShowEarly(event.target.checked)}
            />
            Pre-order / In transit ({early.length})
          </label>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((car) => (
          <StockCard
            key={car.id}
            car={car}
            held={held.has(car.id)}
            onSubmitDeal={() => onSubmitDeal(car.id)}
            onShare={() =>
              shareOnWhatsApp(car, dashboard.yardName, dashboard.yardSlug)
            }
          />
        ))}
        {shown.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            {early.length > 0
              ? "No cars are in the yard yet. Tick Pre-order / In transit to see cars on their way."
              : "There are no cars available to sell right now."}
          </p>
        )}
      </div>
    </section>
  );
}

function MySales({ dashboard }: { dashboard: Dashboard }) {
  const { summary } = dashboard;
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="My units sold"
          value={String(summary.unitsSold)}
          detail="Cars you closed that managers approved"
        />
        <MetricCard
          label="Total commission earned (KSh)"
          value={formatKsh(summary.commissionEarnedKsh)}
          detail={`Your rate: ${dashboard.commissionRatePercent}% of the sale price`}
        />
        <MetricCard
          label="Pending payout (KSh)"
          value={formatKsh(summary.pendingPayoutKsh)}
          detail="Earned but not yet paid out"
        />
      </section>
      <section className="vroom-card p-5">
        <h2 className="text-xl font-semibold">My completed sales</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-2 py-3 font-semibold">Vehicle</th>
                <th className="px-2 py-3 font-semibold">Sale price</th>
                <th className="px-2 py-3 font-semibold">Broker</th>
                <th className="px-2 py-3 font-semibold">My commission</th>
                <th className="px-2 py-3 font-semibold">Payout</th>
                <th className="px-2 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {dashboard.sales.map((sale) => {
                const commission = Number(sale.salesperson_commission_amount);
                return (
                  <tr key={sale.id}>
                    <td className="px-2 py-3 font-medium">
                      {sale.year} {sale.brand} {sale.model}
                    </td>
                    <td className="px-2 py-3 tabular-nums">
                      {formatKsh(Number(sale.final_sale_price))}
                    </td>
                    <td className="px-2 py-3">{sale.broker_name ?? "—"}</td>
                    <td className="px-2 py-3 font-semibold tabular-nums text-primary">
                      {formatKsh(commission)}
                      <span className="block text-xs font-normal text-muted-foreground">
                        {Number(sale.salesperson_commission_rate_percent)}%
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      {commission === 0 ? (
                        "—"
                      ) : sale.salesperson_commission_paid_at ? (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Paid
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-3">
                      {new Date(sale.sold_at).toLocaleDateString("en-KE")}
                    </td>
                  </tr>
                );
              })}
              {dashboard.sales.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-2 py-6 text-center text-muted-foreground"
                  >
                    You have no completed sales yet. Deals you submit appear
                    here once a manager approves them.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function SalespersonWorkspace({
  yardId,
  autoLoad = true,
}: { yardId?: string; autoLoad?: boolean } = {}) {
  const loadDashboard = useServerFn(getSalespersonDashboard);
  const loadPortalAccess = useServerFn(resolveAuthenticatedPortalAccess);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockedYardName, setLockedYardName] = useState<string | null>(null);
  const [lockedYardSlug, setLockedYardSlug] = useState<string | null>(null);
  const [lockedIsShutDown, setLockedIsShutDown] = useState(false);
  const [tab, setTab] = useState<Tab>("stock");
  const [draft, setDraft] = useState<DealDraft | null>(null);

  const load = useCallback(
    async (showSuccess = false) => {
      setLoading(true);
      try {
        const access = await loadPortalAccess();
        const lockedYard = access.yards.find(
          (yard) =>
            yard.role === "SALESPERSON" &&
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
        setDashboard(await loadDashboard({ data: { yardId } }));
        if (showSuccess) toast.success("Live dealer records loaded.");
      } catch (error) {
        setDashboard(null);
        setLockedYardName(null);
        setLockedYardSlug(null);
        setLockedIsShutDown(false);
        console.error("Could not load salesperson workspace", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load records. Sign in as an active salesperson.",
        );
      } finally {
        setLoading(false);
      }
    },
    [loadDashboard, loadPortalAccess, yardId],
  );

  useEffect(() => {
    if (autoLoad) void load();
  }, [autoLoad, load]);

  const openDeals =
    dashboard?.deals.filter((deal) => isOpenDeal(deal.status)).length ?? 0;
  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "stock", label: "Available Stock" },
    { id: "deals", label: "My Leads & Deals", badge: openDeals },
    { id: "sales", label: "Completed Sales" },
  ];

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
                label: "Inventory",
                active: tab === "stock",
                onClick: () => setTab("stock"),
              },
              {
                label: "Leads",
                active: tab === "deals",
                onClick: () => setTab("deals"),
              },
              {
                label: "Sales",
                active: tab === "sales",
                onClick: () => setTab("sales"),
              },
            ]
          : undefined
      }
      title="Salesperson Workspace"
      description="Browse stock, share cars with buyers, submit deals for manager approval and track your commission."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4">
        <div>
          <p className="text-sm font-semibold">
            {dashboard
              ? `Authenticated workspace · ${dashboard.fullName}`
              : "Load your assigned yard workspace"}
          </p>
          <p className="text-xs text-muted-foreground">
            Workspace permissions come from your linked, active worker account.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={loading}
            className="h-10 rounded-lg border bg-background px-4 text-sm font-semibold disabled:opacity-50"
          >
            {loading
              ? "Loading…"
              : dashboard
                ? "Refresh workspace"
                : "Load workspace"}
          </button>
          {dashboard && (
            <YardQrCodeButton
              yardName={dashboard.yardName}
              slug={dashboard.yardSlug}
            />
          )}
        </div>
      </div>

      {dashboard ? (
        <section>
          <div className="mb-5 flex gap-2 overflow-x-auto border-b pt-2">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === item.id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              >
                {item.label}
                {item.badge ? (
                  <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[11px] text-primary-foreground">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          {tab === "stock" ? (
            <AvailableStock
              dashboard={dashboard}
              onSubmitDeal={(carId) => setDraft({ carId })}
            />
          ) : tab === "deals" ? (
            <LeadsAndDeals
              dashboard={dashboard}
              onNewDeal={setDraft}
              onChanged={() => void load()}
            />
          ) : (
            <MySales dashboard={dashboard} />
          )}
          <DealDialog
            draft={draft}
            dashboard={dashboard}
            onClose={() => setDraft(null)}
            onSubmitted={() => {
              setDraft(null);
              setTab("deals");
              void load();
            }}
          />
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed bg-card p-8 text-center">
          <h2 className="text-lg font-semibold">Salesperson access required</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with an email matching an active salesperson account for a
            car yard, then load this workspace.
          </p>
        </section>
      )}
    </PortalShell>
  );
}
