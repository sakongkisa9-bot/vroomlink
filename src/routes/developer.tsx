import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MetricCard, PortalShell } from "@/components/PortalShell";
import { getSystemStatus } from "@/lib/catalog.functions";
import {
  createDealerAccount,
  deleteDealer,
  getDeveloperDashboard,
  setDealerAvailability,
  setDealerSubscriptionActive,
  setRailwaySystemActive,
  activateEnterpriseRequest,
  updatePartnershipRequestStatus,
  updateDealerAccount,
} from "@/lib/railway-admin.functions";
import { formatKsh } from "@/lib/format";
import { YardQrCodeButton } from "@/components/YardQrCodeButton";
import type { PlanTier } from "@/lib/billing-plans";

export const Route = createFileRoute("/developer")({
  loader: () => getSystemStatus(),
  head: () => ({ meta: [{ title: "Developer Admin Panel | VroomLink" }] }),
  component: DeveloperAdmin,
});

type DealerFormValues = {
  showroomName: string;
  location: string;
  slug: string;
  whatsappPhone: string;
  ownerName: string;
  ownerEmail: string;
  ownerTemporaryPassword: string;
  planTier: PlanTier;
  subscriptionStatus: "trial" | "active" | "past_due" | "suspended";
  setupDepositPaidKes: string;
  subscriptionExpiresAt: string;
  customDomain: string;
  logoUrl: string;
  brandColor: string;
};

function localDate(value?: string | null) {
  if (value === null) return "";
  if (value) return new Date(value).toISOString().slice(0, 10);
  const date = new Date(Date.now() + 30 * 86400000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function emptyDealerForm(): DealerFormValues {
  return {
    showroomName: "",
    location: "",
    slug: "",
    whatsappPhone: "",
    ownerName: "",
    ownerEmail: "",
    ownerTemporaryPassword: "",
    planTier: "growth",
    subscriptionStatus: "trial",
    setupDepositPaidKes: "0",
    subscriptionExpiresAt: localDate(),
    customDomain: "",
    logoUrl: "",
    brandColor: "#14b8a6",
  };
}

function slugFromYardName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function DeveloperAdmin() {
  const { active: initialActive } = Route.useLoaderData();
  const router = useRouter();
  const setSystemActive = useServerFn(setRailwaySystemActive);
  const loadDashboard = useServerFn(getDeveloperDashboard);
  const saveDealer = useServerFn(createDealerAccount);
  const editDealer = useServerFn(updateDealerAccount);
  const removeDealer = useServerFn(deleteDealer);
  const updateDealerAvailability = useServerFn(setDealerAvailability);
  const updateDealerSubscription = useServerFn(setDealerSubscriptionActive);
  const updateApplication = useServerFn(updatePartnershipRequestStatus);
  const activateEnterprise = useServerFn(activateEnterpriseRequest);
  const [active, setActive] = useState(initialActive);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dashboard, setDashboard] = useState<Awaited<
    ReturnType<typeof getDeveloperDashboard>
  > | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [accessStatus, setAccessStatus] = useState<
    "checking" | "denied" | "authorized"
  >("checking");
  const [accessError, setAccessError] = useState("");
  const [creatingDealer, setCreatingDealer] = useState(false);
  const [dealerDialogOpen, setDealerDialogOpen] = useState(false);
  const [dealerForm, setDealerForm] =
    useState<DealerFormValues>(emptyDealerForm);
  const [dealerFormMode, setDealerFormMode] = useState<
    { type: "create" } | { type: "edit"; dealerId: string }
  >({ type: "create" });
  const [slugEdited, setSlugEdited] = useState(false);
  const [selectedYardIds, setSelectedYardIds] = useState<string[]>([]);
  const [yardAction, setYardAction] = useState<{
    dealerIds: string[];
    active: boolean;
  } | null>(null);
  const [updatingYards, setUpdatingYards] = useState(false);
  const [updatingSubscriptionId, setUpdatingSubscriptionId] = useState<
    string | null
  >(null);
  const [yardToDelete, setYardToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deletingYard, setDeletingYard] = useState(false);
  const [updatingApplicationId, setUpdatingApplicationId] = useState<
    string | null
  >(null);
  const [applicationReplies, setApplicationReplies] = useState<
    Record<string, string>
  >({});
  const [enterpriseActivationRequest, setEnterpriseActivationRequest] =
    useState<{
      id: string;
      yardName: string | null;
      customDomain: string | null;
    } | null>(null);
  const [enterpriseDomain, setEnterpriseDomain] = useState("");
  const [activatingEnterprise, setActivatingEnterprise] = useState(false);

  const refreshDashboard = useCallback(
    async (quiet = false) => {
      setLoadingDashboard(true);
      try {
        const result = await loadDashboard();
        setDashboard(result);
        setAccessStatus("authorized");
        setAccessError("");
        if (!quiet) toast.success("Super-admin access verified.");
      } catch (error) {
        setDashboard(null);
        setAccessStatus("denied");
        const message =
          error instanceof Error
            ? error.message
            : "Could not verify developer access.";
        setAccessError(message);
        if (!quiet) {
          console.error("Could not verify developer access", error);
          toast.error(message);
        }
      } finally {
        setLoadingDashboard(false);
      }
    },
    [loadDashboard],
  );

  useEffect(() => {
    void refreshDashboard(true);
  }, [refreshDashboard]);

  async function toggleSystem() {
    setBusy(true);
    try {
      const result = await setSystemActive({
        data: { active: !active },
      });
      setActive(result.active);
      setConfirmOpen(false);
      toast.success(
        result.active
          ? "System routines are active."
          : "System routines shut down.",
      );
      await router.invalidate();
    } catch (error) {
      console.error("Could not change global system status", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update system status. Super-admin authentication is required.",
      );
    } finally {
      setBusy(false);
    }
  }

  function openCreateDealer(prefill?: Partial<DealerFormValues>) {
    const form = { ...emptyDealerForm(), ...prefill };
    if (prefill?.showroomName && !prefill.slug)
      form.slug = slugFromYardName(prefill.showroomName);
    setDealerForm(form);
    setDealerFormMode({ type: "create" });
    setSlugEdited(Boolean(prefill?.slug));
    setDealerDialogOpen(true);
  }

  function openEditDealer(
    dealer: NonNullable<typeof dashboard>["dealers"][number],
  ) {
    setDealerForm({
      ...emptyDealerForm(),
      showroomName: dealer.showroom_name,
      location: dealer.location,
      slug: dealer.slug,
      whatsappPhone: dealer.whatsapp_phone,
      ownerName: dealer.owner_name,
      ownerEmail: dealer.owner_email,
      planTier: dealer.plan_tier,
      subscriptionStatus: dealer.subscription_status,
      setupDepositPaidKes: String(dealer.setup_deposit_paid_kes),
      subscriptionExpiresAt: localDate(dealer.subscription_expires_at),
      customDomain: dealer.custom_domain ?? "",
      logoUrl: dealer.logo_url ?? "",
      brandColor: dealer.brand_color,
    });
    setDealerFormMode({ type: "edit", dealerId: dealer.id });
    setSlugEdited(true);
    setDealerDialogOpen(true);
  }

  function changeDealerForm<K extends keyof DealerFormValues>(
    key: K,
    value: DealerFormValues[K],
  ) {
    setDealerForm((current) => ({ ...current, [key]: value }));
  }

  async function registerDealer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingDealer(true);
    try {
      const data = {
        showroomName: dealerForm.showroomName,
        location: dealerForm.location,
        slug: dealerForm.slug,
        whatsappPhone: dealerForm.whatsappPhone,
        ownerName: dealerForm.ownerName,
        ownerEmail: dealerForm.ownerEmail,
        planTier: dealerForm.planTier,
        subscriptionStatus: dealerForm.subscriptionStatus,
        setupDepositPaidKes: Number(dealerForm.setupDepositPaidKes),
        subscriptionExpiresAt: `${dealerForm.subscriptionExpiresAt}T23:59:59.999Z`,
        customDomain: dealerForm.customDomain.trim() || null,
        logoUrl: dealerForm.logoUrl.trim() || null,
        brandColor: dealerForm.brandColor,
      };
      if (dealerFormMode.type === "edit") {
        await editDealer({
          data: { ...data, dealerId: dealerFormMode.dealerId },
        });
        toast.success("Yard details and owner account updated.");
      } else {
        await saveDealer({
          data: {
            ...data,
            ownerTemporaryPassword:
              dealerForm.ownerTemporaryPassword.trim() || null,
          },
        });
        toast.success("Yard workspace and owner record created.");
      }
      setDealerDialogOpen(false);
      setDealerForm(emptyDealerForm());
      await refreshDashboard(true);
    } catch (error) {
      console.error("Could not create dealer account", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not create dealer account.",
      );
    } finally {
      setCreatingDealer(false);
    }
  }

  async function applyYardAvailability() {
    if (!yardAction) return;
    setUpdatingYards(true);
    try {
      const result = await updateDealerAvailability({
        data: yardAction,
      });
      setSelectedYardIds((selected) =>
        selected.filter((id) => !result.dealerIds.includes(id)),
      );
      setYardAction(null);
      toast.success(
        result.active
          ? "Selected car yards are active."
          : "Selected car yards have been shut down.",
      );
      await refreshDashboard(true);
    } catch (error) {
      console.error("Could not change car yard availability", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the selected car yards.",
      );
    } finally {
      setUpdatingYards(false);
    }
  }

  async function toggleSubscription(dealerId: string, active: boolean) {
    setUpdatingSubscriptionId(dealerId);
    try {
      await updateDealerSubscription({ data: { dealerId, active } });
      toast.success(
        active
          ? "Subscription reactivated. Yard access is restored."
          : "Subscription deactivated. Staff access is locked.",
      );
      await refreshDashboard(true);
    } catch (error) {
      console.error("Could not change yard subscription status", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update subscription status.",
      );
    } finally {
      setUpdatingSubscriptionId(null);
    }
  }

  async function permanentlyDeleteYard() {
    if (!yardToDelete) return;
    setDeletingYard(true);
    try {
      await removeDealer({
        data: { dealerId: yardToDelete.id },
      });
      setSelectedYardIds((selected) =>
        selected.filter((id) => id !== yardToDelete.id),
      );
      setYardToDelete(null);
      toast.success(
        `${yardToDelete.name} and its operational records deleted.`,
      );
      await refreshDashboard(true);
    } catch (error) {
      console.error("Could not permanently delete car yard", error);
      toast.error(
        error instanceof Error ? error.message : "Could not delete car yard.",
      );
    } finally {
      setDeletingYard(false);
    }
  }

  async function reviewApplication(
    requestId: string,
    status: "pending" | "approved" | "rejected",
    response: string,
    successMessage: string,
  ) {
    setUpdatingApplicationId(requestId);
    try {
      await updateApplication({ data: { requestId, status, response } });
      toast.success(successMessage);
      await refreshDashboard(true);
    } catch (error) {
      console.error("Could not update partnership application", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the application status.",
      );
    } finally {
      setUpdatingApplicationId(null);
    }
  }

  async function activateEnterpriseFromRequest() {
    if (!enterpriseActivationRequest) return;
    setActivatingEnterprise(true);
    try {
      await activateEnterprise({
        data: {
          requestId: enterpriseActivationRequest.id,
          customDomain: enterpriseDomain,
        },
      });
      toast.success("Enterprise activated for the requested yard.");
      setEnterpriseActivationRequest(null);
      setEnterpriseDomain("");
      await refreshDashboard(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not activate Enterprise.",
      );
    } finally {
      setActivatingEnterprise(false);
    }
  }

  const monthlyCashflow =
    dashboard?.payments.reduce(
      (sum, payment) => sum + Number(payment.amount_ksh),
      0,
    ) ?? 0;
  const activeSubscriptions =
    dashboard?.dealers.filter(
      (dealer) =>
        dealer.is_active &&
        ["trial", "active"].includes(dealer.subscription_status) &&
        (!dealer.subscription_expires_at ||
          new Date(dealer.subscription_expires_at).getTime() > Date.now()),
    ).length ?? 0;
  const publicShowroomSlug = dashboard?.dealers.find(
    (dealer) =>
      dealer.is_active &&
      ["trial", "active"].includes(dealer.subscription_status) &&
      (!dealer.subscription_expires_at ||
        new Date(dealer.subscription_expires_at).getTime() > Date.now()),
  )?.slug;
  const pendingEnterpriseRequests =
    dashboard?.partnershipRequests.filter(
      (request) =>
        request.request_type === "enterprise_upgrade" &&
        request.status === "pending",
    ) ?? [];

  return (
    <PortalShell
      yardSlug={publicShowroomSlug}
      title="Developer Admin Panel"
      description="Platform health, dealer subscriptions, and global maintenance controls."
    >
      {accessStatus === "checking" ? (
        <section className="rounded-2xl border bg-card p-8 text-center">
          <h2 className="text-lg font-semibold">
            Verifying administrator access…
          </h2>
        </section>
      ) : accessStatus === "denied" ? (
        <section className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold">Developer access restricted</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with the VroomLink account assigned the super-admin role
            using the Sign in control in the header. A password in the page
            itself would not protect these operations.
          </p>
          {accessError && (
            <p className="mt-3 rounded-lg bg-muted p-3 text-left text-xs text-muted-foreground">
              {accessError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void refreshDashboard()}
            disabled={loadingDashboard}
            className="mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {loadingDashboard ? "Checking…" : "Verify super-admin access"}
          </button>
        </section>
      ) : (
        <>
          <section className="mb-8 rounded-2xl border-2 border-red-500 bg-red-50 p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-700">
                  Emergency control
                </p>
                <h2 className="mt-2 text-xl font-bold text-red-950">
                  {active
                    ? "Platform routines are active"
                    : "Platform is under maintenance"}
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-red-900">
                  Shutdown blocks standard catalog and write operations.
                  Re-enabling requires an authenticated super-admin account.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="min-h-12 shrink-0 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
              >
                {active
                  ? "SHUT DOWN ALL SYSTEM ROUTINES"
                  : "RESTORE SYSTEM ROUTINES"}
              </button>
            </div>
          </section>

          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Platform overview</h2>
              <p className="text-sm text-muted-foreground">
                Live subscription and payment records are visible to verified
                super-admins.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refreshDashboard()}
              disabled={loadingDashboard}
              className="h-10 rounded-lg border bg-card px-4 text-sm font-semibold transition hover:bg-accent disabled:opacity-50"
            >
              {loadingDashboard
                ? "Loading…"
                : dashboard
                  ? "Refresh live data"
                  : "Load live data"}
            </button>
          </div>

          <section className="grid gap-4 sm:grid-cols-2">
            <MetricCard
              label="Active car yards"
              value={dashboard ? String(activeSubscriptions) : "—"}
              detail={
                dashboard
                  ? `${dashboard.dealers.length} registered yards`
                  : "Load live data to view"
              }
            />
            <MetricCard
              label="Monthly cashflow (KSh)"
              value={dashboard ? formatKsh(monthlyCashflow) : "—"}
              detail="Recorded subscription events this month"
            />
          </section>

          <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5 shadow-sm">
            <div>
              <h2 className="text-xl font-semibold">Create a car yard</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Create the yard workspace, configure its subscription, and add
                the initial owner account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateDealer()}
              className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Create Yard
            </button>
          </section>

          <section className="mt-8 overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
              <div>
                <h2 className="text-lg font-semibold">
                  Car Yard subscriptions
                </h2>
                <p className="text-sm text-muted-foreground">
                  Yard details, staff sign-in emails, and individual access
                  controls.
                </p>
              </div>
              {dashboard && (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                  Live data
                </span>
              )}
            </div>
            {dashboard ? (
              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-auto text-sm text-muted-foreground">
                    {selectedYardIds.length} yards selected
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedYardIds(
                        selectedYardIds.length > 0 &&
                          selectedYardIds.length === dashboard.dealers.length
                          ? []
                          : dashboard.dealers.map((dealer) => dealer.id),
                      )
                    }
                    className="h-9 rounded-lg border px-3 text-sm font-medium hover:bg-accent"
                  >
                    {selectedYardIds.length > 0 &&
                    selectedYardIds.length === dashboard.dealers.length
                      ? "Clear selection"
                      : "Select all"}
                  </button>
                  <button
                    type="button"
                    disabled={selectedYardIds.length === 0 || updatingYards}
                    onClick={() =>
                      setYardAction({
                        dealerIds: selectedYardIds,
                        active: false,
                      })
                    }
                    className="h-9 rounded-lg bg-red-700 px-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    Shut down selected
                  </button>
                  <button
                    type="button"
                    disabled={selectedYardIds.length === 0 || updatingYards}
                    onClick={() =>
                      setYardAction({
                        dealerIds: selectedYardIds,
                        active: true,
                      })
                    }
                    className="h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50"
                  >
                    Restore selected
                  </button>
                </div>
                {dashboard.dealers.map((dealer) => {
                  const subscriptionExpired =
                    dealer.subscription_expires_at !== null &&
                    new Date(dealer.subscription_expires_at).getTime() <=
                      Date.now();
                  const subscriptionActive =
                    ["trial", "active"].includes(dealer.subscription_status) &&
                    !subscriptionExpired;
                  return (
                    <article key={dealer.id} className="rounded-xl border p-4">
                      <div className="flex flex-wrap items-start gap-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${dealer.showroom_name}`}
                          checked={selectedYardIds.includes(dealer.id)}
                          onChange={(event) =>
                            setSelectedYardIds((selected) =>
                              event.target.checked
                                ? [...selected, dealer.id]
                                : selected.filter((id) => id !== dealer.id),
                            )
                          }
                          className="mt-1 h-4 w-4 accent-primary"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold">
                            {dealer.showroom_name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {dealer.location} · /{dealer.slug}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <YardQrCodeButton
                            yardName={dealer.showroom_name}
                            slug={dealer.slug}
                          />
                          <button
                            type="button"
                            onClick={() => openEditDealer(dealer)}
                            className="h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-accent"
                          >
                            Edit Yard
                          </button>
                          <button
                            type="button"
                            disabled={
                              updatingSubscriptionId === dealer.id ||
                              (!subscriptionActive && subscriptionExpired)
                            }
                            onClick={() =>
                              void toggleSubscription(
                                dealer.id,
                                !subscriptionActive,
                              )
                            }
                            title={
                              !subscriptionActive && subscriptionExpired
                                ? "An expired subscription can be reactivated after payment."
                                : subscriptionActive
                                  ? "Deactivate subscription and lock workspace access"
                                  : "Reactivate subscription"
                            }
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${subscriptionActive ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-red-100 text-red-800 hover:bg-red-200"}`}
                          >
                            {subscriptionActive
                              ? "Subscription active"
                              : "Subscription inactive"}
                          </button>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${dealer.is_shut_down ? "bg-gray-200 text-gray-800" : "bg-blue-100 text-blue-800"}`}
                          >
                            {dealer.is_shut_down
                              ? "Yard shut down"
                              : "Yard online"}
                          </span>
                          <button
                            type="button"
                            disabled={updatingYards}
                            onClick={() =>
                              setYardAction({
                                dealerIds: [dealer.id],
                                active: dealer.is_shut_down,
                              })
                            }
                            className={`h-9 rounded-lg px-3 text-sm font-semibold text-white disabled:opacity-50 ${dealer.is_shut_down ? "bg-primary hover:bg-primary/90" : "bg-red-700 hover:bg-red-800"}`}
                          >
                            {dealer.is_shut_down
                              ? "Restore yard"
                              : "Shut down yard"}
                          </button>
                          <button
                            type="button"
                            disabled={deletingYard}
                            onClick={() =>
                              setYardToDelete({
                                id: dealer.id,
                                name: dealer.showroom_name,
                              })
                            }
                            className="h-9 rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Delete yard
                          </button>
                        </div>
                      </div>
                      <dl className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Subscription expires
                          </dt>
                          <dd className="mt-1">
                            {dealer.subscription_expires_at
                              ? new Date(
                                  dealer.subscription_expires_at,
                                ).toLocaleString("en-KE")
                              : "No expiry"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Yard contact
                          </dt>
                          <dd className="mt-1">{dealer.whatsapp_phone}</dd>
                        </div>
                        <div className="sm:col-span-2 lg:col-span-1">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Staff sign-in accounts
                          </dt>
                          <dd className="mt-1">
                            {dealer.workers.length === 0 ? (
                              <span className="text-muted-foreground">
                                No staff accounts
                              </span>
                            ) : (
                              <ul className="space-y-2">
                                {dealer.workers.map((worker) => (
                                  <li
                                    key={`${dealer.id}-${worker.email}`}
                                    className="rounded-lg bg-muted/50 p-2"
                                  >
                                    <span className="block font-medium">
                                      {worker.full_name} ·{" "}
                                      {worker.workspace_role.replaceAll(
                                        "_",
                                        " ",
                                      )}
                                    </span>
                                    <span className="block break-all text-muted-foreground">
                                      {worker.email}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {worker.login_linked
                                        ? "Sign-in linked"
                                        : "Login not linked yet"}
                                      {" · "}
                                      {worker.is_active
                                        ? "Account enabled"
                                        : "Account deactivated"}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </dd>
                        </div>
                      </dl>
                    </article>
                  );
                })}
                {dashboard.dealers.length === 0 && (
                  <p className="py-5 text-center text-sm text-muted-foreground">
                    No car yards have been registered.
                  </p>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                Dashboard records are private. Authenticate as a super-admin to
                load them.
              </div>
            )}
          </section>

          {dashboard && (
            <section className="mt-8 rounded-2xl border border-teal-300 bg-teal-50 p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-teal-950">
                Pending Enterprise Activation Requests
              </h2>
              <p className="mt-1 text-sm text-teal-900">
                Review the requested domain, then activate the yard with one
                click.
              </p>
              <div className="mt-5 divide-y divide-teal-200">
                {pendingEnterpriseRequests.map((request) => (
                  <article
                    key={request.id}
                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="font-semibold text-teal-950">
                        {request.yard_name ?? request.contact_name}
                      </h3>
                      <p className="mt-1 text-sm text-teal-900">
                        {request.email} · {request.phone}
                      </p>
                      <p className="mt-1 text-sm text-teal-900">
                        Desired domain:{" "}
                        <strong>{request.custom_domain ?? "Not provided"}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEnterpriseActivationRequest({
                          id: request.id,
                          yardName: request.yard_name,
                          customDomain: request.custom_domain,
                        });
                        setEnterpriseDomain(request.custom_domain ?? "");
                      }}
                      className="h-10 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white"
                    >
                      Activate Enterprise
                    </button>
                  </article>
                ))}
                {pendingEnterpriseRequests.length === 0 && (
                  <p className="py-5 text-sm text-teal-900">
                    No pending Enterprise activation requests.
                  </p>
                )}
              </div>
            </section>
          )}

          {dashboard && (
            <section className="mt-8 rounded-2xl border bg-card p-5 shadow-sm">
              <h2 className="text-xl font-semibold">
                Yard & partner applications
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Review incoming requests, reply to applicants, and record an
                approval decision.
              </p>
              <div className="mt-5 divide-y">
                {dashboard.partnershipRequests
                  .filter(
                    (request) => request.request_type !== "enterprise_upgrade",
                  )
                  .map((request) => (
                  <article
                    key={request.id}
                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">
                          {request.contact_name}
                        </h3>
                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">
                          {request.status}
                        </span>
                      </div>
                      <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="inline font-semibold">Request: </dt>
                          <dd className="inline capitalize">
                            {request.request_type.replaceAll("_", " ")}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold">Contact: </dt>
                          <dd className="inline">{request.contact_name}</dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold">Email: </dt>
                          <dd className="inline break-all">{request.email}</dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold">
                            Phone / WhatsApp:{" "}
                          </dt>
                          <dd className="inline">{request.phone}</dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold">Yard name: </dt>
                          <dd className="inline">
                            {request.yard_name ?? "Not provided"}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold">Location: </dt>
                          <dd className="inline">
                            {request.location ?? "Not provided"}
                          </dd>
                        </div>
                      </dl>
                      {request.request_type === "yard_registration" && (
                        <span className="mt-2 inline-flex rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-900">
                          Selected Billing Plan:{" "}
                          {request.selected_plan_tier === "pro"
                            ? "Pro Yard"
                            : request.selected_plan_tier === "enterprise"
                              ? "Enterprise"
                              : "Growth"}
                        </span>
                      )}
                      {request.notes && (
                        <p className="mt-2 text-sm">{request.notes}</p>
                      )}
                      <label className="mt-3 block max-w-xl text-xs font-medium text-muted-foreground">
                        Reply to applicant
                        <textarea
                          value={
                            applicationReplies[request.id] ??
                            request.developer_response ??
                            ""
                          }
                          onChange={(event) =>
                            setApplicationReplies((replies) => ({
                              ...replies,
                              [request.id]: event.target.value,
                            }))
                          }
                          maxLength={1000}
                          rows={2}
                          className="mt-1 w-full resize-y rounded-lg border bg-background px-3 py-2 text-sm font-normal text-foreground"
                          placeholder="Write an update or explain the decision..."
                        />
                      </label>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Submitted{" "}
                        {new Date(request.created_at).toLocaleString("en-KE")}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {request.request_type === "yard_registration" && (
                        <button
                          type="button"
                          onClick={() =>
                            openCreateDealer({
                              showroomName: request.yard_name ?? "",
                              location: request.location ?? "",
                              ownerName: request.contact_name,
                              ownerEmail: request.email,
                              whatsappPhone: request.phone,
                              planTier: request.selected_plan_tier ?? "growth",
                            })
                          }
                          className="h-9 rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
                        >
                          Create Yard From Request
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={updatingApplicationId === request.id}
                        onClick={() =>
                          void reviewApplication(
                            request.id,
                            request.status,
                            applicationReplies[request.id] ??
                              request.developer_response ??
                              "",
                            "Reply saved.",
                          )
                        }
                        className="h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50"
                      >
                        Save reply
                      </button>
                      {request.status === "pending" && (
                        <>
                          <button
                            type="button"
                            disabled={updatingApplicationId === request.id}
                            onClick={() =>
                              void reviewApplication(
                                request.id,
                                "approved",
                                applicationReplies[request.id] ??
                                  request.developer_response ??
                                  "",
                                "Application approved.",
                              )
                            }
                            className="h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={updatingApplicationId === request.id}
                            onClick={() =>
                              void reviewApplication(
                                request.id,
                                "rejected",
                                applicationReplies[request.id] ??
                                  request.developer_response ??
                                  "",
                                "Application rejected.",
                              )
                            }
                            className="h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                  ))}
                {dashboard.partnershipRequests.filter(
                  (request) => request.request_type !== "enterprise_upgrade",
                ).length === 0 && (
                  <p className="py-5 text-sm text-muted-foreground">
                    No partnership applications have been submitted.
                  </p>
                )}
              </div>
            </section>
          )}

          {dashboard && (
            <section className="mt-8 rounded-2xl border bg-card p-5 shadow-sm">
              <h2 className="text-lg font-semibold">
                Monthly subscription cashflows
              </h2>
              <div className="mt-4 divide-y">
                {dashboard.payments.map((payment, index) => (
                  <div
                    key={`${payment.provider}-${payment.paid_at}-${index}`}
                    className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                  >
                    <span className="font-medium capitalize">
                      {payment.provider}
                    </span>
                    <span>{formatKsh(Number(payment.amount_ksh))}</span>
                    <span className="text-muted-foreground">
                      {new Date(payment.paid_at).toLocaleString("en-KE")}
                    </span>
                  </div>
                ))}
                {dashboard.payments.length === 0 && (
                  <p className="py-5 text-sm text-muted-foreground">
                    No subscription payments recorded this month.
                  </p>
                )}
              </div>
            </section>
          )}

          <Dialog
            open={dealerDialogOpen}
            onOpenChange={(open) => {
              if (!creatingDealer) setDealerDialogOpen(open);
            }}
          >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>
                  {dealerFormMode.type === "edit" ? "Edit Yard" : "Create Yard"}
                </DialogTitle>
                <DialogDescription>
                  Set yard details, billing status, and owner contact
                  information.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(event) => void registerDealer(event)}
                className="grid gap-4 sm:grid-cols-2"
              >
                <label className="space-y-1.5 text-sm font-medium">
                  Yard Name
                  <input
                    value={dealerForm.showroomName}
                    onChange={(event) => {
                      const showroomName = event.target.value;
                      setDealerForm((current) => ({
                        ...current,
                        showroomName,
                        slug: slugEdited
                          ? current.slug
                          : slugFromYardName(showroomName),
                      }));
                    }}
                    required
                    maxLength={120}
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Slug
                  <input
                    value={dealerForm.slug}
                    onChange={(event) => {
                      setSlugEdited(true);
                      changeDealerForm("slug", event.target.value);
                    }}
                    required
                    maxLength={80}
                    pattern="[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*"
                    placeholder="westlands-prime"
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Location / City
                  <input
                    value={dealerForm.location}
                    onChange={(event) =>
                      changeDealerForm("location", event.target.value)
                    }
                    required
                    maxLength={160}
                    placeholder="Westlands, Nairobi"
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  WhatsApp Phone
                  <input
                    value={dealerForm.whatsappPhone}
                    onChange={(event) =>
                      changeDealerForm("whatsappPhone", event.target.value)
                    }
                    type="tel"
                    required
                    maxLength={24}
                    placeholder="254712345678"
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Owner Name
                  <input
                    value={dealerForm.ownerName}
                    onChange={(event) =>
                      changeDealerForm("ownerName", event.target.value)
                    }
                    required
                    maxLength={160}
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Owner Email
                  <input
                    value={dealerForm.ownerEmail}
                    onChange={(event) =>
                      changeDealerForm("ownerEmail", event.target.value)
                    }
                    type="email"
                    required
                    maxLength={254}
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Plan Tier
                  <select
                    value={dealerForm.planTier}
                    onChange={(event) =>
                      changeDealerForm(
                        "planTier",
                        event.target.value as PlanTier,
                      )
                    }
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  >
                    <option value="growth">Growth</option>
                    <option value="pro">Pro Yard</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Subscription Status
                  <select
                    value={dealerForm.subscriptionStatus}
                    onChange={(event) =>
                      changeDealerForm(
                        "subscriptionStatus",
                        event.target
                          .value as DealerFormValues["subscriptionStatus"],
                      )
                    }
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  >
                    <option value="trial">Trial</option>
                    <option value="active">Active</option>
                    <option value="past_due">Past due</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Setup Deposit Already Paid (KSh)
                  <input
                    value={dealerForm.setupDepositPaidKes}
                    onChange={(event) =>
                      changeDealerForm(
                        "setupDepositPaidKes",
                        event.target.value,
                      )
                    }
                    type="number"
                    min="0"
                    step="1"
                    required
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Subscription Ends On
                  <input
                    value={dealerForm.subscriptionExpiresAt}
                    onChange={(event) =>
                      changeDealerForm(
                        "subscriptionExpiresAt",
                        event.target.value,
                      )
                    }
                    type="date"
                    required
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Custom Domain (optional)
                  <input
                    value={dealerForm.customDomain}
                    onChange={(event) =>
                      changeDealerForm("customDomain", event.target.value)
                    }
                    maxLength={253}
                    placeholder="www.example.co.ke"
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Logo URL (optional)
                  <input
                    value={dealerForm.logoUrl}
                    onChange={(event) =>
                      changeDealerForm("logoUrl", event.target.value)
                    }
                    maxLength={2048}
                    placeholder="https://..."
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Brand Color
                  <input
                    value={dealerForm.brandColor}
                    onChange={(event) =>
                      changeDealerForm("brandColor", event.target.value)
                    }
                    type="color"
                    required
                    className="h-10 w-full rounded-lg border bg-background px-2"
                  />
                </label>
                {dealerFormMode.type === "create" && (
                  <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Owner Temporary Password (optional)
                    <input
                      value={dealerForm.ownerTemporaryPassword}
                      onChange={(event) =>
                        changeDealerForm(
                          "ownerTemporaryPassword",
                          event.target.value,
                        )
                      }
                      type="text"
                      autoComplete="off"
                      minLength={8}
                      maxLength={128}
                      placeholder="Leave blank if the owner will use Google sign-in"
                      className="h-10 w-full rounded-lg border bg-background px-3 font-normal sm:max-w-sm"
                    />
                  </label>
                )}
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    disabled={creatingDealer}
                    onClick={() => setDealerDialogOpen(false)}
                    className="h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingDealer}
                    className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {creatingDealer
                      ? "Saving…"
                      : dealerFormMode.type === "edit"
                        ? "Save Changes"
                        : "Create Yard"}
                  </button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {active
                    ? "Shut down all system routines?"
                    : "Restore system routines?"}
                </DialogTitle>
                <DialogDescription>
                  {active
                    ? "The public marketplace and standard database operations will be blocked until a super-admin restores service."
                    : "This will restore normal platform access for active, authorized users."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="h-10 rounded-lg border px-4 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void toggleSystem()}
                  className="h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {busy
                    ? "Updating…"
                    : active
                      ? "Confirm shutdown"
                      : "Restore platform"}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            open={yardAction !== null}
            onOpenChange={(open: boolean) => {
              if (!open && !updatingYards) setYardAction(null);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {yardAction?.active
                    ? "Restore selected car yards?"
                    : "Shut down selected car yards?"}
                </DialogTitle>
                <DialogDescription>
                  {yardAction?.active
                    ? "Restoring enables staff access and public vehicle listings again, subject to the subscription being active."
                    : "Shutting down blocks yard staff access and removes its vehicles from the public marketplace. Existing staff accounts and records are retained."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <button
                  type="button"
                  disabled={updatingYards}
                  onClick={() => setYardAction(null)}
                  className="h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updatingYards || !yardAction}
                  onClick={() => void applyYardAvailability()}
                  className={`h-10 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50 ${yardAction?.active ? "bg-primary" : "bg-red-700"}`}
                >
                  {updatingYards
                    ? "Updating…"
                    : yardAction?.active
                      ? "Restore yards"
                      : "Confirm shutdown"}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            open={enterpriseActivationRequest !== null}
            onOpenChange={(open) => {
              if (!open && !activatingEnterprise) {
                setEnterpriseActivationRequest(null);
                setEnterpriseDomain("");
              }
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Activate Enterprise</DialogTitle>
                <DialogDescription>
                  Set the custom domain and activate Enterprise for{" "}
                  {enterpriseActivationRequest?.yardName ?? "this yard"}.
                </DialogDescription>
              </DialogHeader>
              <label className="block space-y-1.5 text-sm font-medium">
                Custom domain
                <input
                  value={enterpriseDomain}
                  onChange={(event) =>
                    setEnterpriseDomain(event.target.value)
                  }
                  maxLength={253}
                  placeholder="www.youryard.co.ke"
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
              <DialogFooter>
                <button
                  type="button"
                  disabled={activatingEnterprise}
                  onClick={() => {
                    setEnterpriseActivationRequest(null);
                    setEnterpriseDomain("");
                  }}
                  className="h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={activatingEnterprise || !enterpriseDomain.trim()}
                  onClick={() => void activateEnterpriseFromRequest()}
                  className="h-10 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {activatingEnterprise
                    ? "Activating…"
                    : "Activate Enterprise"}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            open={yardToDelete !== null}
            onOpenChange={(open: boolean) => {
              if (!open && !deletingYard) setYardToDelete(null);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete this car yard permanently?</DialogTitle>
                <DialogDescription>
                  This permanently deletes {yardToDelete?.name}, including its
                  vehicles, staff, sales, and subscription records. This cannot
                  be undone. Immutable audit logs are retained.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <button
                  type="button"
                  disabled={deletingYard}
                  onClick={() => setYardToDelete(null)}
                  className="h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingYard || !yardToDelete}
                  onClick={() => void permanentlyDeleteYard()}
                  className="h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {deletingYard ? "Deleting…" : "Permanently delete yard"}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </PortalShell>
  );
}
