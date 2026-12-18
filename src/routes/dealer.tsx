import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PortalShell, MetricCard } from "@/components/PortalShell";
import { PurchaseSourceField } from "@/components/PurchaseSourceField";
import {
  VehicleFormFields,
  type DealerVehicle,
} from "@/components/VehicleFormFields";
import { brandCounts, brandKey } from "@/lib/brand";
import { readVehicleForm } from "@/lib/vehicle-form";
import { DealsQueue } from "@/components/DealsQueue";
import { BillingPanel } from "@/components/BillingPanel";
import { SubscriptionExpiredScreen } from "@/components/SubscriptionExpiredScreen";
import { YardMaintenanceScreen } from "@/components/MaintenanceScreen";
import {
  DocumentAuditLogTable,
  YardSettings,
} from "@/components/YardSettings";
import { EnterpriseSetupWizard } from "@/components/EnterpriseSetupWizard";
import { PLAN_LIMITS } from "@/lib/billing-plans";
import { CustomerDepositQueue } from "@/components/CustomerDepositQueue";
import { BuyerRegistry } from "@/components/BuyerRegistry";
import {
  createDealerWorker,
  createCarWithImportCosts,
  deleteVehicleImageUploads,
  setDealerWorkerActive,
  deleteDealerVehicle,
  getDealerDashboard,
  markSalespersonCommissionPaid,
  updateBrokerLeadStatus,
  markBrokerCommissionPaid,
  moveVehicleStage,
  recordCompletedVehicleSale,
  removeDealerWorker,
  resetWorkerPassword,
  resolveAuthenticatedPortalAccess,
  sendDealerWorkerEmailVerification,
  setDealerWorkerPhoneVerified,
  setWorkerCommissionRate,
  updateDealerWorker,
  updateDealerWorkerPhone,
  updateDealerCar,
} from "@/lib/railway-admin.functions";
import { formatKsh } from "@/lib/format";
import {
  isKenyanPhoneNumber,
  toKenyanInternationalPhone,
} from "@/lib/staff-login";
import {
  VEHICLE_IMAGE_MAX_BYTES,
  VEHICLE_IMAGE_MAX_COUNT,
  compressVehicleImage,
  isVehicleImageFile,
  prepareVehicleImage,
  uploadCompressedVehicleImages,
  vehicleErrorMessage,
  vehicleImageIdFromUrl,
  type PreparedVehicleImage,
} from "@/lib/vehicle-images";
import {
  deleteUnlinkedLogbookFile,
  isLogbookContentType,
  LOGBOOK_MAX_BYTES,
  uploadLogbookFile,
} from "@/lib/logbook";
import { YardQrCodeButton } from "@/components/YardQrCodeButton";
import {
  BROKER_LEAD_STATUSES,
  BROKER_LEAD_STATUS_LABEL,
  BROKER_LEAD_STATUS_STYLE,
} from "@/lib/deals";

function selectedLogbookFile(form: FormData): File | null {
  const file = form.get("logbookFile");
  if (!(file instanceof File) || !file.name || file.size === 0) return null;
  if (!isLogbookContentType(file.type) || file.size > LOGBOOK_MAX_BYTES)
    throw new Error(
      "Logbooks must be PDF, JPG, or PNG files no larger than 10 MB.",
    );
  return file;
}

export const Route = createFileRoute("/dealer")({
  validateSearch: z.object({ billing: z.string().optional() }),
  head: () => ({ meta: [{ title: "Owner Workspace | VroomLink" }] }),
  component: DealerRouteComponent,
});

function DealerRouteComponent() {
  const { billing } = Route.useSearch();
  return (
    <DealerWorkspace
      expectedRole="OWNER"
      {...(billing ? { initialSection: "billing" as const } : {})}
    />
  );
}

export function DealerWorkspace({
  expectedRole,
  dealerId,
  initialSection,
}: {
  expectedRole: "OWNER" | "YARD_MANAGER";
  dealerId?: string;
  initialSection?: "billing";
}) {
  const [currentRole, setCurrentRole] = useState<
    "OWNER" | "YARD_MANAGER" | "SALESPERSON" | "BROKER" | null
  >(null);
  const [section, setSection] = useState<
    | "overview"
    | "inventory"
    | "staff"
    | "sales"
    | "settings"
    | "deals"
    | "deposits"
    | "buyers"
    | "billing"
  >(initialSection ?? (expectedRole === "OWNER" ? "overview" : "inventory"));
  const [costingOpen, setCostingOpen] = useState(false);
  const [costingVehicle, setCostingVehicle] = useState<DealerVehicle | null>(
    null,
  );
  const [liveDashboard, setLiveDashboard] = useState<Awaited<
    ReturnType<typeof getDealerDashboard>
  > | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [setupSuccessOpen, setSetupSuccessOpen] = useState(false);
  const [lockedYardName, setLockedYardName] = useState<string | null>(null);
  const [lockedYardSlug, setLockedYardSlug] = useState<string | null>(null);
  const [lockedIsShutDown, setLockedIsShutDown] = useState(false);
  const loadDashboard = useServerFn(getDealerDashboard);
  const loadPortalAccess = useServerFn(resolveAuthenticatedPortalAccess);
  const setWorkerActive = useServerFn(setDealerWorkerActive);
  const addWorker = useServerFn(createDealerWorker);
  const editWorker = useServerFn(updateDealerWorker);
  const removeWorker = useServerFn(removeDealerWorker);
  const saveWorkerPhone = useServerFn(updateDealerWorkerPhone);
  const verifyWorkerPhone = useServerFn(setDealerWorkerPhoneVerified);
  const sendWorkerEmailVerification = useServerFn(
    sendDealerWorkerEmailVerification,
  );
  const resetPassword = useServerFn(resetWorkerPassword);
  const [creatingWorker, setCreatingWorker] = useState(false);
  const [updatingWorkerId, setUpdatingWorkerId] = useState<string | null>(null);
  const openDealCount =
    (liveDashboard?.deals.filter(
      (deal) => deal.status === "PENDING" || deal.status === "DEPOSIT_VERIFIED",
    ).length ?? 0) +
    (liveDashboard?.viewingRequests.filter(
      (request) => request.status === "pending",
    ).length ?? 0);
  const pendingDepositCount =
    liveDashboard?.depositReservations.filter(
      (reservation) => reservation.status === "pending_verification",
    ).length ?? 0;

  const roleLabel = {
    OWNER: "Yard owner",
    YARD_MANAGER: "Yard manager",
  }[expectedRole];

  const loadOwnerDashboard = useCallback(
    async (showToast = true) => {
      setLoadingDashboard(true);
      try {
        const access = await loadPortalAccess();
        const lockedYard = access.yards.find(
          (yard) =>
            yard.role === expectedRole &&
            (yard.subscriptionLocked || yard.isShutDown) &&
            (!dealerId || yard.dealerId === dealerId),
        );
        if (lockedYard) {
          setLockedYardName(lockedYard.yardName);
          setLockedYardSlug(lockedYard.slug);
          setLockedIsShutDown(lockedYard.isShutDown);
          setLiveDashboard(null);
          setCurrentRole(null);
          return;
        }
        setLockedYardName(null);
        setLockedYardSlug(null);
        setLockedIsShutDown(false);
        const dashboard = await loadDashboard({
          data: { workspaceRole: expectedRole, dealerId },
        });
        setLiveDashboard(dashboard);
        setCurrentRole(dashboard.currentRole);
        if (dashboard.currentRole !== expectedRole) {
          setLiveDashboard(null);
          setCurrentRole(null);
          throw new Error(
            `Sign in with an active ${roleLabel.toLowerCase()} account to open this page.`,
          );
        }
        if (showToast) toast.success("Live dealer records loaded.");
      } catch (error) {
        setLiveDashboard(null);
        setCurrentRole(null);
        setLockedYardName(null);
        setLockedYardSlug(null);
        setLockedIsShutDown(false);
        console.error("Could not load dealer owner data", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load records. Sign in as an authorized dealer worker.",
        );
      } finally {
        setLoadingDashboard(false);
      }
    },
    [dealerId, expectedRole, loadDashboard, loadPortalAccess, roleLabel],
  );

  useEffect(() => {
    void loadOwnerDashboard(false);
  }, [loadOwnerDashboard]);

  useEffect(() => {
    if (currentRole !== expectedRole) return;
    const refreshVisibleDashboard = () => {
      if (document.visibilityState === "visible")
        void loadOwnerDashboard(false);
    };
    const interval = window.setInterval(refreshVisibleDashboard, 30000);
    document.addEventListener("visibilitychange", refreshVisibleDashboard);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshVisibleDashboard);
    };
  }, [currentRole, expectedRole, loadOwnerDashboard]);

  async function createLiveWorker(event: FormEvent<HTMLFormElement>) {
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
      const accountType = String(form.get("accountType"));
      const email =
        accountType === "email" ? String(form.get("workerEmail")).trim() : "";
      const username =
        accountType === "username"
          ? String(form.get("workerUsername")).trim().toLowerCase()
          : "";
      const workspaceRole = String(form.get("workspaceRole"));
      const phone = String(form.get("workerPhone") ?? "").trim();
      const commissionRatePercent = Number(
        form.get("workerCommissionRate") ?? 0,
      );
      if (accountType !== "email" && accountType !== "username")
        throw new Error("Choose an email or username sign-in method.");
      if (
        workspaceRole !== "BROKER" &&
        workspaceRole !== "SALESPERSON" &&
        workspaceRole !== "YARD_MANAGER"
      ) {
        throw new Error("Choose a valid staff role.");
      }
      const result = await addWorker({
        data: {
          dealerId: liveDashboard.dealerId,
          fullName: name,
          email: email || null,
          username: username || null,
          workspaceRole,
          phone,
          commissionRatePercent,
          temporaryPassword:
            String(form.get("temporaryPassword") ?? "") || null,
        },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: [
                ...current.staff,
                {
                  id: result.workerId,
                  full_name: name,
                  email: email || "",
                  username: username || null,
                  phone,
                  workspace_role: workspaceRole,
                  is_active: true,
                  commission_rate_percent: String(commissionRatePercent),
                  email_verified: false,
                  phone_verified: false,
                  login_status: result.loginCreated
                    ? ("TEMPORARY_PASSWORD" as const)
                    : ("NOT_SIGNED_IN" as const),
                },
              ],
            }
          : current,
      );
      formElement.reset();
      toast.success(
        result.loginCreated
          ? `${workspaceRole === "BROKER" ? "Broker" : workspaceRole === "YARD_MANAGER" ? "Yard manager" : "Salesperson"} added. Share the temporary password privately; they must change it on first sign-in.`
          : `${workspaceRole === "BROKER" ? "Broker" : workspaceRole === "YARD_MANAGER" ? "Yard manager" : "Salesperson"} added. They can sign in with Google using this email.`,
      );
    } catch (error) {
      console.error("Could not add dealer staff", error);
      toast.error(
        error instanceof Error ? error.message : "Could not add staff.",
      );
    } finally {
      setCreatingWorker(false);
    }
  }

  async function resetStaffPassword(
    workerId: string,
    temporaryPassword: string,
  ) {
    if (!liveDashboard) return;
    await resetPassword({
      data: { dealerId: liveDashboard.dealerId, workerId, temporaryPassword },
    });
    setLiveDashboard((current) =>
      current
        ? {
            ...current,
            staff: current.staff.map((worker) =>
              worker.id === workerId
                ? { ...worker, login_status: "TEMPORARY_PASSWORD" as const }
                : worker,
            ),
          }
        : current,
    );
    toast.success(
      "Password reset. Share the temporary password privately; they must change it on next sign-in.",
    );
  }

  async function updateLiveWorkerAccess(workerId: string, isActive: boolean) {
    if (!liveDashboard) {
      toast.error(
        "Load the authenticated yard staff list before changing worker access.",
      );
      return;
    }

    setUpdatingWorkerId(workerId);
    try {
      await setWorkerActive({
        data: { dealerId: liveDashboard.dealerId, workerId, isActive },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: current.staff.map((worker) =>
                worker.id === workerId
                  ? { ...worker, is_active: isActive }
                  : worker,
              ),
            }
          : current,
      );
      toast.success(
        isActive ? "Worker access reactivated." : "Worker access suspended.",
      );
    } catch (error) {
      console.error("Could not update dealer worker access", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update worker access. Owner access is required.",
      );
    } finally {
      setUpdatingWorkerId(null);
    }
  }

  async function updateLiveWorkerPhone(
    workerId: string,
    phone: string,
  ): Promise<void> {
    if (!liveDashboard) return;
    try {
      await saveWorkerPhone({
        data: { dealerId: liveDashboard.dealerId, workerId, phone },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: current.staff.map((worker) =>
                worker.id === workerId
                  ? {
                      ...worker,
                      phone,
                      phone_verified:
                        worker.phone === phone ? worker.phone_verified : false,
                    }
                  : worker,
              ),
            }
          : current,
      );
      toast.success("Staff WhatsApp number saved.");
    } catch (error) {
      console.error("Could not save staff WhatsApp number", error);
      toast.error(
        error instanceof Error ? error.message : "Could not save phone number.",
      );
    }
  }

  async function updateLiveWorker(
    workerId: string,
    staff: {
      fullName: string;
      workspaceRole: "YARD_MANAGER" | "SALESPERSON" | "BROKER";
      phone: string;
      commissionRatePercent: number;
      isActive: boolean;
    },
  ) {
    if (!liveDashboard) return;
    setUpdatingWorkerId(workerId);
    try {
      await editWorker({
        data: {
          dealerId: liveDashboard.dealerId,
          workerId,
          ...staff,
        },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: current.staff.map((worker) =>
                worker.id === workerId
                  ? {
                      ...worker,
                      full_name: staff.fullName,
                      workspace_role: staff.workspaceRole,
                      phone: staff.phone,
                      commission_rate_percent: String(
                        staff.commissionRatePercent,
                      ),
                      phone_verified:
                        worker.phone === staff.phone
                          ? worker.phone_verified
                          : false,
                      is_active: staff.isActive,
                    }
                  : worker,
              ),
            }
          : current,
      );
      toast.success("Staff details updated.");
    } catch (error) {
      console.error("Could not update dealer staff", error);
      toast.error(
        error instanceof Error ? error.message : "Could not update staff.",
      );
      throw error;
    } finally {
      setUpdatingWorkerId(null);
    }
  }

  async function removeLiveWorker(workerId: string) {
    if (!liveDashboard) return;
    setUpdatingWorkerId(workerId);
    try {
      await removeWorker({
        data: { dealerId: liveDashboard.dealerId, workerId },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: current.staff.filter((worker) => worker.id !== workerId),
            }
          : current,
      );
      toast.success("Staff member removed. Their sales and leads are preserved.");
    } catch (error) {
      console.error("Could not remove dealer staff", error);
      toast.error(
        error instanceof Error ? error.message : "Could not remove staff.",
      );
      throw error;
    } finally {
      setUpdatingWorkerId(null);
    }
  }

  async function verifyLiveWorkerPhone(workerId: string) {
    if (!liveDashboard) return;
    setUpdatingWorkerId(workerId);
    try {
      await verifyWorkerPhone({
        data: { dealerId: liveDashboard.dealerId, workerId },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: current.staff.map((worker) =>
                worker.id === workerId
                  ? { ...worker, phone_verified: true }
                  : worker,
              ),
            }
          : current,
      );
      toast.success("WhatsApp phone marked as verified.");
    } catch (error) {
      console.error("Could not verify staff WhatsApp phone", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not verify the WhatsApp phone.",
      );
      throw error;
    } finally {
      setUpdatingWorkerId(null);
    }
  }

  async function emailVerifyWorker(workerId: string) {
    if (!liveDashboard) return;
    setUpdatingWorkerId(workerId);
    try {
      await sendWorkerEmailVerification({
        data: { dealerId: liveDashboard.dealerId, workerId },
      });
      toast.success("Verification link sent to the staff member's email.");
    } catch (error) {
      console.error("Could not send staff email verification", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send the verification email.",
      );
      throw error;
    } finally {
      setUpdatingWorkerId(null);
    }
  }

  if (lockedYardName) {
    if (lockedIsShutDown)
      return <YardMaintenanceScreen yardName={lockedYardName} />;
    return (
      <SubscriptionExpiredScreen
        owner={expectedRole === "OWNER"}
        yardName={lockedYardName}
        {...(lockedYardSlug ? { yardSlug: lockedYardSlug } : {})}
      />
    );
  }

  return (
    <PortalShell
      yardSlug={liveDashboard?.yardSlug}
      yardId={liveDashboard?.dealerId}
      enterprise={liveDashboard?.planTier === "enterprise"}
      yardName={liveDashboard?.yardName}
      logoUrl={liveDashboard?.logoUrl}
      brandColor={liveDashboard?.brandColor}
      activeSection={
        section === "overview"
          ? "Overview"
          : section === "staff"
            ? "Staff"
            : section === "settings"
              ? "Yard Settings"
              : section === "billing"
                ? "Billing"
                : section === "inventory"
                  ? "Inventory"
                  : section === "deals"
                    ? "Leads"
                    : section === "buyers"
                      ? "Buyers"
                      : section === "deposits"
                        ? "Deposits"
                        : "Sales"
      }
      onRefresh={() => void loadOwnerDashboard()}
      refreshing={loadingDashboard}
      headerActions={
        expectedRole === "YARD_MANAGER" && liveDashboard ? (
          <YardQrCodeButton
            yardName={liveDashboard.yardName}
            slug={liveDashboard.yardSlug}
          />
        ) : undefined
      }
      navigation={
        liveDashboard?.planTier === "enterprise"
          ? [
              ...(expectedRole === "OWNER"
                ? [
                    {
                      label: "Overview",
                      active: section === "overview",
                      onClick: () => setSection("overview"),
                    },
                    {
                      label: "Staff",
                      active: section === "staff",
                      onClick: () => setSection("staff"),
                    },
                    {
                      label: "Settings",
                      active: section === "settings",
                      onClick: () => setSection("settings"),
                    },
                    {
                      label: "Billing",
                      active: section === "billing",
                      onClick: () => setSection("billing"),
                    },
                  ]
                : []),
              {
                label: "Inventory",
                active: section === "inventory",
                onClick: () => setSection("inventory"),
              },
              {
                label: "Leads",
                active: section === "deals",
                onClick: () => setSection("deals"),
              },
              {
                label: "Buyers",
                active: section === "buyers",
                onClick: () => setSection("buyers"),
              },
              {
                label: "Deposits",
                active: section === "deposits",
                onClick: () => setSection("deposits"),
              },
              {
                label: "Sales",
                active: section === "sales",
                onClick: () => setSection("sales"),
              },
            ]
          : undefined
      }
      title={
        expectedRole === "OWNER" ? "Owner Workspace" : "Yard Manager Workspace"
      }
      description={
        expectedRole === "OWNER"
          ? "Manage staff, yard inventory, sales, and all yard activity."
          : "Add and update vehicle listings, approve deals, record sales, and share this yard's marketplace."
      }
    >
      {currentRole === expectedRole && liveDashboard ? (
        <section>
          {liveDashboard.planTier === "enterprise" &&
            !liveDashboard.enterpriseSetupCompleted && (
              <EnterpriseSetupWizard
                yardName={liveDashboard.yardName}
                logoUrl={liveDashboard.logoUrl}
                heroBgUrl={liveDashboard.heroBgUrl}
                brandColor={liveDashboard.brandColor}
                heroTagline={liveDashboard.heroTagline}
                aboutStory={liveDashboard.aboutStory}
                physicalAddress={liveDashboard.physicalAddress}
                dealershipTerms={liveDashboard.dealershipTerms}
                whatsappPhone={liveDashboard.depositSettings.whatsapp_phone}
                instagramUrl={liveDashboard.instagramUrl}
                tiktokUrl={liveDashboard.tiktokUrl}
                onCompleted={() => {
                  setSetupSuccessOpen(true);
                  void loadOwnerDashboard(false);
                }}
              />
            )}
          <div
            className={`mb-5 gap-2 overflow-x-auto border-b pt-2 ${liveDashboard.planTier === "enterprise" ? "hidden" : "flex"}`}
          >
            {expectedRole === "OWNER" && (
              <>
                <button
                  type="button"
                  onClick={() => setSection("overview")}
                  className={`vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "overview" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Owner Overview
                </button>
                <button
                  type="button"
                  onClick={() => setSection("staff")}
                  className={`vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "staff" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Manage Staff
                </button>
                <button
                  type="button"
                  onClick={() => setSection("settings")}
                  className={`vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "settings" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Yard Settings
                </button>
                <button
                  type="button"
                  onClick={() => setSection("billing")}
                  className={`vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "billing" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Billing
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setSection("inventory")}
              className={`vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "inventory" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
            >
              Vehicle Inventory
            </button>
            <button
              type="button"
              onClick={() => setSection("deals")}
              className={`vroom-tab whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${section === "deals" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
            >
              Leads, Inquiries &amp; Pending Deals
              {openDealCount > 0 && (
                <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[11px] text-primary-foreground">
                  {openDealCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSection("buyers")}
              className={`vroom-tab whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${section === "buyers" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
            >
              Buyers
              {liveDashboard.buyers.filter(
                (buyer) => buyer.status === "pending_approval",
              ).length > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] text-white">
                  {
                    liveDashboard.buyers.filter(
                      (buyer) => buyer.status === "pending_approval",
                    ).length
                  }
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSection("deposits")}
              className={`vroom-tab whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${section === "deposits" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
            >
              Customer Deposits
              {pendingDepositCount > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] text-white">
                  {pendingDepositCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSection("sales")}
              className={`vroom-tab border-b-2 px-3 py-2 text-sm font-semibold ${section === "sales" ? "vroom-tab-active border-primary text-primary" : "border-transparent text-muted-foreground"}`}
            >
              Completed Sales
            </button>
          </div>
          {expectedRole === "OWNER" && section === "overview" ? (
            <OwnerOverview
              liveCars={liveDashboard?.cars ?? null}
              ownerSummary={liveDashboard?.ownerSummary ?? null}
              stages={liveDashboard?.stages ?? []}
              documentAuditLogs={liveDashboard?.documentAuditLogs ?? []}
            />
          ) : expectedRole === "OWNER" && section === "staff" ? (
            <StaffTable
              liveStaff={liveDashboard?.staff ?? null}
              planTier={liveDashboard?.planTier ?? "growth"}
              loading={loadingDashboard}
              canManageStaff={currentRole === "OWNER"}
              creatingWorker={creatingWorker}
              updatingWorkerId={updatingWorkerId}
              onCreateWorker={(event) => void createLiveWorker(event)}
              onLoadLiveData={() => void loadOwnerDashboard()}
              onSetWorkerActive={(id, isActive) =>
                void updateLiveWorkerAccess(id, isActive)
              }
              onUpdateWorkerPhone={updateLiveWorkerPhone}
              onResetPassword={resetStaffPassword}
              onEditWorker={updateLiveWorker}
              onRemoveWorker={removeLiveWorker}
              onVerifyWorkerPhone={verifyLiveWorkerPhone}
              onSendEmailVerification={emailVerifyWorker}
            />
          ) : expectedRole === "OWNER" && section === "settings" ? (
            <YardSettings
              stages={liveDashboard.stages}
              depositSettings={liveDashboard.depositSettings}
              yardName={liveDashboard.yardName}
              customDomain={liveDashboard.customDomain}
              customDomainAllowed={liveDashboard.allowCustomDomain}
              logoUrl={liveDashboard.logoUrl}
              heroBgUrl={liveDashboard.heroBgUrl}
              brandColor={liveDashboard.brandColor}
              heroTagline={liveDashboard.heroTagline}
              aboutStory={liveDashboard.aboutStory}
              physicalAddress={liveDashboard.physicalAddress}
              dealershipTerms={liveDashboard.dealershipTerms}
              instagramUrl={liveDashboard.instagramUrl}
              tiktokUrl={liveDashboard.tiktokUrl}
              testimonialsJson={liveDashboard.testimonialsJson}
              faqsJson={liveDashboard.faqsJson}
              onChanged={() => void loadOwnerDashboard()}
            />
          ) : expectedRole === "OWNER" && section === "billing" ? (
            <BillingPanel />
          ) : section === "inventory" ? (
            <InventoryManagement
              dashboard={liveDashboard}
              yardId={liveDashboard.dealerId}
              onAddVehicle={(vehicle) => {
                setCostingVehicle(vehicle ?? null);
                setCostingOpen(true);
              }}
              onSaved={() => void loadOwnerDashboard()}
            />
          ) : section === "deals" ? (
            <DealsQueue
              deals={liveDashboard.deals}
              viewingRequests={liveDashboard.viewingRequests}
              onChanged={() => void loadOwnerDashboard()}
            />
          ) : section === "deposits" ? (
            <CustomerDepositQueue
              reservations={liveDashboard.depositReservations}
              onChanged={() => void loadOwnerDashboard()}
            />
          ) : section === "buyers" ? (
            <BuyerRegistry
              buyers={liveDashboard.buyers}
              cars={liveDashboard.cars}
              stages={liveDashboard.stages}
              onChanged={() => void loadOwnerDashboard()}
            />
          ) : (
            <SalesManagement
              dashboard={liveDashboard}
              onSaved={() => void loadOwnerDashboard()}
            />
          )}
          <CostingDialog
            key={costingOpen ? (costingVehicle?.id ?? "new") : "closed"}
            stages={liveDashboard.stages}
            yardId={liveDashboard.dealerId}
            allowVideoUrl={liveDashboard.allowVideoUrl}
            initialVehicle={costingVehicle}
            open={costingOpen}
            onOpenChange={(open) => {
              setCostingOpen(open);
              if (!open) setCostingVehicle(null);
            }}
            onSaved={() => void loadOwnerDashboard()}
          />
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed bg-card p-8 text-center">
          <h2 className="text-lg font-semibold">{roleLabel} access required</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with an email matching an active {roleLabel.toLowerCase()}{" "}
            account for a car yard, then load this workspace.
          </p>
        </section>
      )}
      <Dialog open={setupSuccessOpen} onOpenChange={setSetupSuccessOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>You're all set!</DialogTitle>
            <DialogDescription>
              Your custom dealership website is now live. You can update these
              settings anytime under Yard Settings.
            </DialogDescription>
          </DialogHeader>
          <button
            type="button"
            onClick={() => setSetupSuccessOpen(false)}
            className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white"
          >
            Continue
          </button>
        </DialogContent>
      </Dialog>
    </PortalShell>
  );
}

async function createWatermarkedLogbook(blob: Blob, yardName: string) {
  const watermarkLines = [
    "COPY FOR NTSA VERIFICATION ONLY",
    `${yardName} • NOT VALID FOR TRANSFER`,
  ];
  const stampCanvas = document.createElement("canvas");
  stampCanvas.width = 3000;
  stampCanvas.height = 1000;
  const stampContext = stampCanvas.getContext("2d");
  if (!stampContext) throw new Error("Could not create the watermark.");
  stampContext.translate(stampCanvas.width / 2, stampCanvas.height / 2);
  stampContext.rotate(-Math.PI / 10);
  stampContext.font = "bold 68px Arial, sans-serif";
  stampContext.textAlign = "center";
  stampContext.textBaseline = "middle";
  stampContext.lineWidth = 12;
  stampContext.strokeStyle = "rgba(255,255,255,0.9)";
  stampContext.fillStyle = "rgba(150,20,20,0.78)";
  watermarkLines.forEach((line, index) => {
    const y = (index - 0.5) * 90;
    stampContext.strokeText(line, 0, y, stampCanvas.width - 400);
    stampContext.fillText(line, 0, y, stampCanvas.width - 400);
  });
  const stamp = await new Promise<Blob>((resolve, reject) => {
    stampCanvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Could not render the watermark."));
    }, "image/png");
  });

  if (blob.type === "application/pdf") {
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.load(await blob.arrayBuffer());
    const image = await pdf.embedPng(await stamp.arrayBuffer());
    for (const page of pdf.getPages()) {
      const { width, height } = page.getSize();
      const stampWidth = Math.min(
        width * 0.9,
        (height * 0.9 * stampCanvas.width) / stampCanvas.height,
      );
      const stampHeight = stampWidth * (stampCanvas.height / stampCanvas.width);
      page.drawImage(image, {
        x: (width - stampWidth) / 2,
        y: (height - stampHeight) / 2,
        width: stampWidth,
        height: stampHeight,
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
  const stampImage = await createImageBitmap(stamp);
  const stampWidth = Math.min(
    source.width * 0.9,
    (source.height * 0.9 * stampCanvas.width) / stampCanvas.height,
  );
  const stampHeight = stampWidth * (stampCanvas.height / stampCanvas.width);
  context.drawImage(
    stampImage,
    (source.width - stampWidth) / 2,
    (source.height - stampHeight) / 2,
    stampWidth,
    stampHeight,
  );
  stampImage.close();
  source.close();
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Could not render the watermarked image."));
    }, blob.type);
  });
}

function InventoryManagement({
  dashboard,
  yardId,
  onAddVehicle,
  onSaved,
}: {
  dashboard: Awaited<ReturnType<typeof getDealerDashboard>>;
  yardId: string;
  onAddVehicle: (vehicle?: DealerVehicle) => void;
  onSaved: () => void;
}) {
  const moveStage = useServerFn(moveVehicleStage);
  const removeVehicle = useServerFn(deleteDealerVehicle);
  const [editingVehicle, setEditingVehicle] = useState<
    (typeof dashboard.cars)[number] | null
  >(null);
  const [deletingVehicle, setDeletingVehicle] = useState<
    (typeof dashboard.cars)[number] | null
  >(null);
  const [busyCarId, setBusyCarId] = useState<string | null>(null);
  const [brandFilter, setBrandFilter] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [groupBy, setGroupBy] = useState<"stage" | "brand">("stage");
  const [otpVehicle, setOtpVehicle] = useState<
    (typeof dashboard.cars)[number] | null
  >(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpSecondsRemaining, setOtpSecondsRemaining] = useState(600);
  const [otpActionType, setOtpActionType] = useState<
    "original_download" | "verification_copy"
  >("original_download");

  useEffect(() => {
    if (!otpVehicle) return;
    const interval = window.setInterval(() => {
      setOtpSecondsRemaining((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [otpVehicle]);

  const needle = query.trim().toLowerCase();
  const searched = dashboard.cars.filter(
    (vehicle) =>
      !needle ||
      [
        vehicle.brand,
        vehicle.model,
        vehicle.year,
        vehicle.chassis_number,
        vehicle.bay_location,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(needle),
      ),
  );
  const brands = brandCounts(searched.map((vehicle) => vehicle.brand));
  const activeBrand = brands.some((brand) => brand.key === brandFilter)
    ? brandFilter
    : null;
  const visible = activeBrand
    ? searched.filter((vehicle) => brandKey(vehicle.brand) === activeBrand)
    : searched;
  const stageName = (stageId: string) =>
    dashboard.stages.find((stage) => stage.id === stageId)?.name ?? "";
  const columns =
    groupBy === "stage"
      ? dashboard.stages.map((stage) => ({
          key: stage.id,
          title: stage.name,
          vehicles: visible.filter((vehicle) => vehicle.stage_id === stage.id),
        }))
      : brandCounts(visible.map((vehicle) => vehicle.brand)).map((brand) => ({
          key: brand.key,
          title: brand.label,
          vehicles: visible.filter(
            (vehicle) => brandKey(vehicle.brand) === brand.key,
          ),
        }));
  const vehicleLimit = PLAN_LIMITS[dashboard.planTier].maxActiveVehicles;
  const vehicleLimitReached =
    vehicleLimit !== null && dashboard.activeVehicleCount >= vehicleLimit;

  async function changeStage(carId: string, stageId: string) {
    setBusyCarId(carId);
    try {
      await moveStage({ data: { carId, stageId } });
      const stage = dashboard.stages.find((item) => item.id === stageId);
      toast.success(`Moved to ${stage?.name ?? "the new stage"}.`);
      onSaved();
    } catch (error) {
      console.error("Could not move vehicle", error);
      toast.error(
        error instanceof Error ? error.message : "Could not move the vehicle.",
      );
    } finally {
      setBusyCarId(null);
    }
  }

  async function confirmDelete(vehicle: (typeof dashboard.cars)[number]) {
    setBusyCarId(vehicle.id);
    try {
      await removeVehicle({ data: { carId: vehicle.id } });
      toast.success("Vehicle deleted.");
      setDeletingVehicle(null);
      onSaved();
    } catch (error) {
      console.error("Could not delete vehicle", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the vehicle.",
      );
    } finally {
      setBusyCarId(null);
    }
  }

  async function requestLogbookOtp(
    vehicle: (typeof dashboard.cars)[number],
    actionType: "original_download" | "verification_copy",
  ) {
    setOtpBusy(true);
    try {
      const response = await fetch(
        `/api/vehicles/${vehicle.id}/logbook/request-otp`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ actionType }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;
      if (!response.ok)
        throw new Error(payload?.error ?? "Could not request an OTP.");
      setOtpCode("");
      setOtpActionType(actionType);
      setOtpSecondsRemaining(600);
      setOtpVehicle(vehicle);
      toast.success(payload?.message ?? "The owner OTP was emailed.");
    } catch (error) {
      console.error("Could not request logbook verification", error);
      toast.error(
        error instanceof Error ? error.message : "Could not request an OTP.",
      );
    } finally {
      setOtpBusy(false);
    }
  }

  async function verifyLogbookOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!otpVehicle) return;
    setOtpBusy(true);
    try {
      const response = await fetch(
        `/api/vehicles/${otpVehicle.id}/logbook/verify-otp`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ code: otpCode }),
        },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Could not verify the OTP.");
      }

      const sourceBlob = await response.blob();
      const blob =
        otpActionType === "verification_copy"
          ? await createWatermarkedLogbook(sourceBlob, dashboard.yardName)
          : sourceBlob;
      const extension =
        blob.type === "application/pdf"
          ? "pdf"
          : blob.type === "image/jpeg"
            ? "jpg"
            : "png";
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `vehicle-logbook-${otpVehicle.id}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setOtpVehicle(null);
      setOtpCode("");
      toast.success(
        otpActionType === "verification_copy"
          ? "Watermarked verification copy downloaded."
          : "Original logbook downloaded.",
      );
      onSaved();
    } catch (error) {
      console.error("Could not verify or download the logbook", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not verify or download the logbook.",
      );
    } finally {
      setOtpBusy(false);
    }
  }

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Vehicle inventory</h2>
          <p className="text-sm text-muted-foreground">
            Add vehicles, update their details, and move them between stages.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={() => onAddVehicle()}
            disabled={vehicleLimitReached}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add vehicle
          </button>
          {vehicleLimit !== null && (
            <p className="text-xs text-muted-foreground">
              {dashboard.activeVehicleCount} / {vehicleLimit} Active Vehicles
              Used
            </p>
          )}
          {vehicleLimitReached && (
            <a
              href="/#tiers"
              className="text-xs font-semibold text-primary underline"
            >
              Upgrade to Pro for unlimited inventory
            </a>
          )}
        </div>
      </div>
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by model, chassis, year or bay…"
            aria-label="Search vehicles"
            className="h-10 min-w-60 flex-1 rounded-lg border bg-background px-3 text-sm"
          />
          <div
            role="group"
            aria-label="Group vehicles by"
            className="inline-flex shrink-0 rounded-lg border bg-background p-0.5 text-sm font-semibold"
          >
            {(["stage", "brand"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={groupBy === mode}
                onClick={() => setGroupBy(mode)}
                className={`rounded-md px-3 py-1.5 ${groupBy === mode ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
              >
                {mode === "stage" ? "By stage" : "By brand"}
              </button>
            ))}
          </div>
        </div>
        <div
          role="group"
          aria-label="Filter by brand"
          className="flex flex-wrap gap-2"
        >
          {[{ key: null, label: "All", count: searched.length }, ...brands].map(
            (brand) => (
              <button
                key={brand.key ?? "all"}
                type="button"
                aria-pressed={activeBrand === brand.key}
                onClick={() => setBrandFilter(brand.key)}
                className={`rounded-full border px-3 py-1 text-sm font-medium ${activeBrand === brand.key ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"}`}
              >
                {brand.label} ({brand.count})
              </button>
            ),
          )}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => (
          <section
            key={column.key}
            className="min-w-0 rounded-2xl border bg-muted/50 p-3"
          >
            <div className="mb-3 flex items-center justify-between gap-2 px-1">
              <h3 className="text-sm font-semibold">{column.title}</h3>
              <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                {column.vehicles.length}
              </span>
            </div>
            <div className="space-y-3">
              {column.vehicles.map((vehicle) => (
                <article key={vehicle.id} className="vroom-card p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {groupBy === "brand" && (
                        <span className="mb-1.5 inline-block rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          {stageName(vehicle.stage_id)}
                        </span>
                      )}
                      <h4 className="text-sm font-semibold">
                        {vehicle.year} {vehicle.brand} {vehicle.model}
                      </h4>
                      {vehicle.is_reserved && (
                        <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          Reserved
                        </span>
                      )}
                      <p className="mt-2 text-sm font-bold tabular-nums text-primary">
                        {formatKsh(Number(vehicle.selling_price))}
                      </p>
                      {vehicle.bay_location && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Bay: {vehicle.bay_location}
                        </p>
                      )}
                      {vehicle.source_country && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          From: {vehicle.source_country}
                        </p>
                      )}
                      {vehicle.chassis_number && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Chassis: {vehicle.chassis_number}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingVehicle(vehicle)}
                        className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAddVehicle({
                            ...vehicle,
                            chassis_number: null,
                            logbook_number: null,
                            bay_location: null,
                          })
                        }
                        className="rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5"
                      >
                        Duplicate Unit
                      </button>
                    </div>
                  </div>
                  {vehicle.logbook_file_url && (
                    <div className="mt-3 grid gap-2">
                      <button
                        type="button"
                        disabled={otpBusy}
                        onClick={() =>
                          void requestLogbookOtp(vehicle, "original_download")
                        }
                        className="h-9 w-full rounded-lg border px-3 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                      >
                        {otpBusy && otpActionType === "original_download"
                          ? "Sending OTP…"
                          : "Download Original Logbook (OTP)"}
                      </button>
                      <button
                        type="button"
                        disabled={otpBusy}
                        onClick={() =>
                          void requestLogbookOtp(vehicle, "verification_copy")
                        }
                        className="h-9 w-full rounded-lg border border-primary/40 px-3 text-xs font-semibold text-primary hover:bg-primary/5 disabled:opacity-50"
                      >
                        {otpBusy && otpActionType === "verification_copy"
                          ? "Sending OTP…"
                          : "Download Watermarked Verification Copy"}
                      </button>
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <select
                      aria-label={`Move ${vehicle.brand} ${vehicle.model} to another stage`}
                      value={vehicle.stage_id}
                      disabled={busyCarId === vehicle.id}
                      onChange={(event) =>
                        void changeStage(vehicle.id, event.target.value)
                      }
                      className="h-8 min-w-0 flex-1 rounded-lg border bg-background px-2 text-xs disabled:opacity-50"
                    >
                      {dashboard.stages.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.id === vehicle.stage_id
                            ? option.name
                            : `Move to ${option.name}`}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={busyCarId === vehicle.id}
                      onClick={() => setDeletingVehicle(vehicle)}
                      className="h-8 shrink-0 rounded-lg border px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
              {column.vehicles.length === 0 && (
                <div className="rounded-xl border border-dashed bg-card/60 px-3 py-6 text-center text-xs text-muted-foreground">
                  {groupBy === "stage"
                    ? "No vehicles at this stage"
                    : "No vehicles"}
                </div>
              )}
            </div>
          </section>
        ))}
        {columns.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            No vehicles match your search.
          </p>
        )}
      </div>{" "}
      {editingVehicle && (
        <EditVehicleDialog
          key={editingVehicle.id}
          vehicle={editingVehicle}
          yardId={yardId}
          stages={dashboard.stages}
          allowVideoUrl={dashboard.allowVideoUrl}
          onOpenChange={(open) => {
            if (!open) setEditingVehicle(null);
          }}
          onSaved={() => {
            setEditingVehicle(null);
            onSaved();
          }}
        />
      )}
      <Dialog
        open={otpVehicle !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOtpVehicle(null);
            setOtpCode("");
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Enter 6-Digit Owner OTP</DialogTitle>
            <DialogDescription>
              The yard owner received a one-time code for{" "}
              {otpVehicle
                ? `${otpVehicle.year} ${otpVehicle.brand} ${otpVehicle.model}`
                : "this vehicle"}.
            </DialogDescription>
          </DialogHeader>
          {otpSecondsRemaining > 0 ? (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              OTP expires in{" "}
              {`${String(Math.floor(otpSecondsRemaining / 60)).padStart(2, "0")}:${String(otpSecondsRemaining % 60).padStart(2, "0")}`}
            </p>
          ) : (
            <p
              className="text-sm font-medium text-amber-700 dark:text-amber-400"
              role="alert"
            >
              OTP expired — request a new code
            </p>
          )}
          <form
            onSubmit={(event) => void verifyLogbookOtp(event)}
            className="space-y-4"
          >
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              required
              aria-label="6-digit owner OTP"
              value={otpCode}
              onChange={(event) =>
                setOtpCode(
                  event.currentTarget.value.replace(/\D/g, "").slice(0, 6),
                )
              }
              className="h-12 w-full rounded-lg border bg-background text-center text-xl tracking-[0.5em]"
            />
            <button
              type="submit"
              disabled={
                otpBusy || otpCode.length !== 6 || otpSecondsRemaining === 0
              }
              className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {otpBusy
                ? "Verifying…"
                : otpActionType === "verification_copy"
                  ? "Verify and download watermarked copy"
                  : "Verify and download original"}
            </button>
            {otpSecondsRemaining === 0 && otpVehicle && (
              <button
                type="button"
                disabled={otpBusy}
                onClick={() =>
                  void requestLogbookOtp(otpVehicle, otpActionType)
                }
                className="h-10 w-full rounded-lg border px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50"
              >
                {otpBusy ? "Sending…" : "Resend OTP"}
              </button>
            )}
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={deletingVehicle !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingVehicle(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this vehicle?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingVehicle
                ? `${deletingVehicle.year} ${deletingVehicle.brand} ${deletingVehicle.model} will be removed from your inventory and the public marketplace.`
                : ""}{" "}
              Completed sales and commissions already recorded are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep vehicle</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                if (deletingVehicle) void confirmDelete(deletingVehicle);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete vehicle
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function EditVehicleDialog({
  vehicle,
  yardId,
  stages,
  allowVideoUrl,
  onOpenChange,
  onSaved,
}: {
  vehicle: Awaited<ReturnType<typeof getDealerDashboard>>["cars"][number];
  yardId: string;
  stages: Awaited<ReturnType<typeof getDealerDashboard>>["stages"];
  allowVideoUrl: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const saveCar = useServerFn(updateDealerCar);
  const deleteImageUploads = useServerFn(deleteVehicleImageUploads);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState(vehicle.images);
  const [imageFiles, setImageFiles] = useState<PreparedVehicleImage[]>([]);
  const [preparingImages, setPreparingImages] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let uploadedImages: string[] = [];
    let uploadedLogbookUrl: string | null = null;
    setBusy(true);
    try {
      if (!stages.some((stage) => stage.id === form.get("stageId")))
        throw new Error("Choose a valid inventory stage.");
      uploadedImages = await uploadCompressedVehicleImages(
        imageFiles.map(
          ({ name, lastModified, blob }) =>
            new File([blob], name, { type: blob.type, lastModified }),
        ),
        yardId,
      );
      const logbookFile = selectedLogbookFile(form);
      if (logbookFile)
        uploadedLogbookUrl = await uploadLogbookFile(logbookFile, yardId);
      const nextImages = [...images, ...uploadedImages];
      await saveCar({
        data: {
          ...readVehicleForm(form),
          dealerId: yardId,
          carId: vehicle.id,
          images: nextImages,
          logbookFileUrl:
            uploadedLogbookUrl ?? vehicle.logbook_file_url ?? null,
        },
      });
      uploadedImages = [];
      uploadedLogbookUrl = null;
      const removedImageIds = vehicle.images
        .filter((image) => !images.includes(image))
        .map(vehicleImageIdFromUrl)
        .filter((id): id is string => id !== null);
      if (removedImageIds.length > 0) {
        try {
          await deleteImageUploads({ data: { imageIds: removedImageIds } });
        } catch (error) {
          console.error("Could not clean up removed vehicle images", error);
          toast.error(
            "Vehicle saved, but removed image files could not be cleaned up.",
          );
        }
      }
      toast.success("Vehicle details updated.");
      onSaved();
    } catch (error) {
      const orphanedIds = uploadedImages
        .map(vehicleImageIdFromUrl)
        .filter((id): id is string => id !== null);
      if (orphanedIds.length > 0) {
        try {
          await deleteImageUploads({ data: { imageIds: orphanedIds } });
        } catch (cleanupError) {
          console.error(
            "Could not clean up vehicle image uploads",
            cleanupError,
          );
        }
      }
      if (uploadedLogbookUrl) {
        try {
          await deleteUnlinkedLogbookFile(uploadedLogbookUrl);
        } catch (cleanupError) {
          console.error("Could not clean up the logbook upload", cleanupError);
          toast.error(
            "The vehicle was not saved, and the uploaded logbook may need cleanup.",
          );
        }
      }
      console.error("Could not update vehicle details", error);
      toast.error(
        error instanceof TypeError && error.message === "Failed to fetch"
          ? "Could not reach the server while updating the vehicle. Check your connection and try again."
          : error instanceof Error
            ? vehicleErrorMessage(error.message)
            : "Could not update vehicle.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit vehicle details</DialogTitle>
          <DialogDescription>
            Update the listing details for {vehicle.year} {vehicle.brand}{" "}
            {vehicle.model}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-6">
          <VehicleFormFields
            vehicle={vehicle}
            stages={stages}
            allowVideoUrl={allowVideoUrl}
            mediaSlot={
              <div className="space-y-2 text-sm font-medium">
                Vehicle photos
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {images.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-md border"
                    >
                      <img
                        src={image}
                        alt={`Vehicle photo ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove photo ${index + 1}`}
                        onClick={() =>
                          setImages((current) =>
                            current.filter(
                              (_, imageIndex) => imageIndex !== index,
                            ),
                          )
                        }
                        className="absolute right-1 top-1 rounded bg-background/90 px-2 py-1 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(event) => {
                    const selected = Array.from(
                      event.currentTarget.files ?? [],
                    );
                    event.currentTarget.value = "";
                    if (selected.length === 0) return;
                    const invalidFile = selected.find(
                      (file) =>
                        !isVehicleImageFile(file) ||
                        file.size > VEHICLE_IMAGE_MAX_BYTES,
                    );
                    if (invalidFile)
                      toast.error(
                        `${invalidFile.name} must be JPEG, PNG, or WebP and no larger than 10 MB.`,
                      );
                    else if (
                      images.length + imageFiles.length + selected.length >
                      VEHICLE_IMAGE_MAX_COUNT
                    )
                      toast.error("Add up to 12 vehicle images.");
                    else {
                      setPreparingImages(true);
                      void Promise.all(selected.map(prepareVehicleImage))
                        .then((prepared) =>
                          setImageFiles((current) => [...current, ...prepared]),
                        )
                        .catch((error: unknown) => {
                          console.error(
                            "Could not prepare selected vehicle images",
                            error,
                          );
                          toast.error(
                            error instanceof Error
                              ? vehicleErrorMessage(error.message)
                              : "Could not read the selected vehicle images.",
                          );
                        })
                        .finally(() => setPreparingImages(false));
                    }
                  }}
                  disabled={preparingImages}
                  className="block w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
                {preparingImages && (
                  <p className="text-xs text-muted-foreground">
                    Preparing selected photos…
                  </p>
                )}
                {imageFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${file.lastModified}`}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>{file.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setImageFiles((current) =>
                          current.filter((_, fileIndex) => fileIndex !== index),
                        )
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            }
          />
          <button
            type="submit"
            disabled={busy || preparingImages}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>{" "}
      </DialogContent>
    </Dialog>
  );
}

function SalesManagement({
  dashboard,
  onSaved,
}: {
  dashboard: Awaited<ReturnType<typeof getDealerDashboard>>;
  onSaved: () => void;
}) {
  const saveSale = useServerFn(recordCompletedVehicleSale);
  const payCommission = useServerFn(markSalespersonCommissionPaid);
  const payBrokerCommission = useServerFn(markBrokerCommissionPaid);
  const setBrokerLeadStatus = useServerFn(updateBrokerLeadStatus);
  const [payingSaleId, setPayingSaleId] = useState<string | null>(null);
  const [payingBrokerSaleId, setPayingBrokerSaleId] = useState<string | null>(
    null,
  );
  const [releaseSale, setReleaseSale] = useState<
    (typeof dashboard.sales)[number] | null
  >(null);
  const [releaseUrl, setReleaseUrl] = useState<string | null>(null);
  const [releaseBusy, setReleaseBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [includePreOrder, setIncludePreOrder] = useState(false);
  const [payoutFilter, setPayoutFilter] = useState<"all" | "pending">("all");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [selectedBuyerId, setSelectedBuyerId] = useState("");
  const [buyerDetails, setBuyerDetails] = useState({
    name: "",
    phone: "",
    nationalId: "",
    kraPin: "",
    paymentMethod: "cash",
  });
  const stageById = new Map(dashboard.stages.map((stage) => [stage.id, stage]));
  const readyCars = dashboard.cars.filter(
    (car) => stageById.get(car.stage_id)?.is_available,
  );
  const earlyCars = dashboard.cars.filter(
    (car) => !stageById.get(car.stage_id)?.is_available,
  );
  const availableCars = includePreOrder
    ? [...readyCars, ...earlyCars]
    : readyCars;
  const effectiveCarId = availableCars.some((car) => car.id === selectedCarId)
    ? selectedCarId
    : (availableCars[0]?.id ?? "");
  const selectedEarlyCar = earlyCars.find((car) => car.id === effectiveCarId);
  const activeBrokers = dashboard.staff.filter(
    (worker) => worker.workspace_role === "BROKER" && worker.is_active,
  );
  const approvedBuyers = dashboard.buyers.filter(
    (buyer) => buyer.status === "approved",
  );
  const visibleSales = dashboard.sales.filter(
    (sale) =>
      payoutFilter === "all" ||
      (Number(sale.commission_amount ?? 0) > 0 &&
        !sale.broker_commission_paid_at) ||
      (Number(sale.salesperson_commission_amount ?? 0) > 0 &&
        !sale.salesperson_commission_paid_at),
  );

  async function markPaid(saleId: string) {
    setPayingSaleId(saleId);
    try {
      await payCommission({ data: { saleId } });
      toast.success("Salesperson commission marked as paid.");
      onSaved();
    } catch (error) {
      console.error("Could not mark commission paid", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not mark the commission as paid.",
      );
    } finally {
      setPayingSaleId(null);
    }
  }

  async function markBrokerPaid(saleId: string) {
    setPayingBrokerSaleId(saleId);
    try {
      await payBrokerCommission({ data: { saleId } });
      toast.success("Broker commission marked as paid.");
      onSaved();
    } catch (error) {
      console.error("Could not mark broker commission paid", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not mark the broker commission as paid.",
      );
    } finally {
      setPayingBrokerSaleId(null);
    }
  }

  async function changeBrokerLeadStatus(
    leadId: string,
    status: (typeof BROKER_LEAD_STATUSES)[number],
  ) {
    try {
      await setBrokerLeadStatus({ data: { leadId, status } });
      toast.success("Broker lead progress updated.");
      onSaved();
    } catch (error) {
      console.error("Could not update broker lead", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update broker lead progress.",
      );
    }
  }

  async function changeLogbookTransferStatus(
    saleId: string,
    status: "awaiting_clearance" | "ready_for_tims" | "transferred",
  ) {
    try {
      const response = await fetch(`/api/sales/${saleId}/logbook-transfer`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok)
        throw new Error(payload?.error ?? "Could not update transfer status.");
      toast.success("Logbook transfer status updated.");
      onSaved();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update transfer status.",
      );
      onSaved();
    }
  }

  async function createBuyerRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!releaseSale) return;
    setReleaseBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch(
        `/api/sales/${releaseSale.id}/logbook-release`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            buyerName: form.get("buyerName"),
            buyerEmail: form.get("buyerEmail"),
            buyerPhone: form.get("buyerPhone"),
          }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        handoverUrl?: string;
        message?: string;
      } | null;
      if (!response.ok || !payload?.handoverUrl)
        throw new Error(
          payload?.error ?? "Could not create buyer handover link.",
        );
      setReleaseUrl(payload.handoverUrl);
      toast.success(payload.message ?? "Buyer OTP sent.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not create buyer handover link.",
      );
    } finally {
      setReleaseBusy(false);
    }
  }

  async function submitSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    try {
      const result = await saveSale({
        data: {
          carId: String(form.get("carId")),
          brokerWorkerId: String(form.get("brokerWorkerId") ?? "") || null,
          salespersonWorkerId:
            String(form.get("salespersonWorkerId") ?? "") || null,
          allowPreOrder: Boolean(selectedEarlyCar),
          finalSalePrice: Number(form.get("finalSalePrice")),
          buyerId: selectedBuyerId || null,
        },
      });
      toast.success(
        form.get("brokerWorkerId")
          ? `Completed sale recorded. Broker commission: ${formatKsh(result.commissionAmountKsh)}.`
          : "Completed sale recorded.",
      );
      formElement.reset();
      setIncludePreOrder(false);
      setSelectedCarId("");
      setSelectedBuyerId("");
      setBuyerDetails({
        name: "",
        phone: "",
        nationalId: "",
        kraPin: "",
        paymentMethod: "cash",
      });
      onSaved();
    } catch (error) {
      console.error("Could not record completed vehicle sale", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not record completed vehicle sale.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {dashboard.brokerLeads.length > 0 && (
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-xl font-semibold">Broker customer leads</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {dashboard.brokerLeads.map((lead) => (
              <article key={lead.id} className="rounded-xl border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{lead.customer_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {lead.customer_phone} · {lead.broker_name}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${BROKER_LEAD_STATUS_STYLE[lead.status]}`}
                  >
                    {lead.test_drive_status === "test_drive_scheduled"
                      ? "Test Drive Scheduled"
                      : lead.test_drive_status === "test_drive_completed"
                        ? "Test Drive Completed"
                        : lead.test_drive_status === "negotiating"
                          ? "Negotiating"
                          : lead.test_drive_status === "closed_sold"
                            ? "Closed / Sold"
                            : BROKER_LEAD_STATUS_LABEL[lead.status]}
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
                <label className="mt-3 block text-xs font-medium text-muted-foreground">
                  Lead progress
                  <select
                    value={lead.status}
                    onChange={(event) =>
                      void changeBrokerLeadStatus(
                        lead.id,
                        event.target
                          .value as (typeof BROKER_LEAD_STATUSES)[number],
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm text-foreground"
                  >
                    {BROKER_LEAD_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {BROKER_LEAD_STATUS_LABEL[status]}
                      </option>
                    ))}
                  </select>
                </label>
              </article>
            ))}
          </div>
        </section>
      )}
      <form
        onSubmit={(event) => void submitSale(event)}
        className="max-w-3xl rounded-2xl border bg-card p-5 shadow-sm"
      >
        <h2 className="text-xl font-semibold">Record a completed sale</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The database snapshots the vehicle&apos;s configured commission rate
          and calculates commission from the final sale price.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Link to approved buyer
            <select
              name="buyerId"
              value={selectedBuyerId}
              onChange={(event) => {
                const buyerId = event.target.value;
                setSelectedBuyerId(buyerId);
                const buyer = approvedBuyers.find(
                  (candidate) => candidate.id === buyerId,
                );
                setBuyerDetails(
                  buyer
                    ? {
                        name: buyer.full_name,
                        phone: buyer.phone,
                        nationalId: buyer.national_id_or_passport,
                        kraPin: buyer.kra_pin ?? "",
                        paymentMethod: buyer.payment_method,
                      }
                    : {
                        name: "",
                        phone: "",
                        nationalId: "",
                        kraPin: "",
                        paymentMethod: "cash",
                      },
                );
              }}
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option value="">No buyer link</option>
              {approvedBuyers.map((buyer) => (
                <option key={buyer.id} value={buyer.id}>
                  {buyer.full_name} · {buyer.phone}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Buyer name
            <input
              name="buyerName"
              value={buyerDetails.name}
              onChange={(event) =>
                setBuyerDetails((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Buyer phone
            <input
              name="buyerPhone"
              value={buyerDetails.phone}
              onChange={(event) =>
                setBuyerDetails((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            National ID / Passport
            <input
              name="buyerNationalId"
              value={buyerDetails.nationalId}
              onChange={(event) =>
                setBuyerDetails((current) => ({
                  ...current,
                  nationalId: event.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            KRA PIN
            <input
              name="buyerKraPin"
              value={buyerDetails.kraPin}
              onChange={(event) =>
                setBuyerDetails((current) => ({
                  ...current,
                  kraPin: event.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Buying mode
            <select
              name="buyerPaymentMethod"
              value={buyerDetails.paymentMethod}
              onChange={(event) =>
                setBuyerDetails((current) => ({
                  ...current,
                  paymentMethod: event.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option value="cash">Cash</option>
              <option value="bank_finance">Bank / SACCO Finance</option>
              <option value="installment">Installment</option>
            </select>
          </label>
          <div className="space-y-2">
            <label className="block space-y-1.5 text-sm font-medium">
              Vehicle
              <select
                name="carId"
                required
                value={effectiveCarId}
                onChange={(event) => setSelectedCarId(event.target.value)}
                disabled={availableCars.length === 0}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal disabled:opacity-50"
              >
                <optgroup label="In the yard">
                  {readyCars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.year} {car.brand} {car.model}
                    </option>
                  ))}
                </optgroup>
                {includePreOrder && earlyCars.length > 0 && (
                  <optgroup label="Not yet in the yard (pre-order)">
                    {earlyCars.map((car) => (
                      <option key={car.id} value={car.id}>
                        {car.year} {car.brand} {car.model} —{" "}
                        {stageById.get(car.stage_id)?.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
            {earlyCars.length > 0 && (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={includePreOrder}
                  onChange={(event) => setIncludePreOrder(event.target.checked)}
                />
                Also show cars not yet in the yard ({earlyCars.length}) for
                pre-order sales
              </label>
            )}
            {selectedEarlyCar && (
              <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600 dark:text-amber-400">
                This car is still &ldquo;
                {stageById.get(selectedEarlyCar.stage_id)?.name}&rdquo; and has
                not reached the yard. Recording it now is a pre-order sale.
              </p>
            )}
          </div>
          <label className="space-y-1.5 text-sm font-medium">
            Final sale price (KSh)
            <input
              name="finalSalePrice"
              type="number"
              min="1"
              step="1"
              required
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Salesperson
            <select
              name="salespersonWorkerId"
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option value="">Direct / walk-in (no salesperson)</option>
              {dashboard.salespeople.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.full_name}
                  {person.workspace_role === "SALESPERSON"
                    ? ""
                    : person.workspace_role === "YARD_MANAGER"
                      ? " (manager)"
                      : " (owner)"}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Broker
            <select
              name="brokerWorkerId"
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option value="">No broker attribution</option>
              {activeBrokers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.full_name}
                </option>
              ))}
            </select>
          </label>
        </div>{" "}
        <button
          type="submit"
          disabled={busy || availableCars.length === 0}
          className="mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {busy ? "Recording…" : "Record completed sale"}
        </button>
        {availableCars.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            {dashboard.cars.length === 0
              ? "No unsold vehicles are available to record."
              : "No vehicles are in the yard yet. Tick the pre-order option above to record a sale on a car that has not arrived."}
          </p>
        )}
      </form>

      <section className="vroom-card p-5">
        <h2 className="text-xl font-semibold">Completed sales</h2>
        <div
          role="group"
          aria-label="Filter completed sales"
          className="mt-3 flex flex-wrap gap-2"
        >
          {(["all", "pending"] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={payoutFilter === filter}
              onClick={() => setPayoutFilter(filter)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${payoutFilter === filter ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"}`}
            >
              {filter === "all" ? "All sales" : "Pending payouts"}
            </button>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="vroom-table w-full text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-2 py-3 font-semibold">Vehicle</th>
                <th className="px-2 py-3 font-semibold">Sale price</th>
                <th className="px-2 py-3 font-semibold">Salesperson</th>
                <th className="px-2 py-3 font-semibold">Broker</th>
                <th className="px-2 py-3 font-semibold">Broker commission</th>
                <th className="px-2 py-3 font-semibold">
                  Salesperson commission
                </th>
                <th className="px-2 py-3 font-semibold">Date</th>
                <th className="px-2 py-3 font-semibold">
                  Logbook Transfer Status
                </th>
                <th className="px-2 py-3 font-semibold">Buyer handover</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {visibleSales.map((sale) => {
                const personCommission = Number(
                  sale.salesperson_commission_amount ?? 0,
                );
                const brokerCommission = Number(sale.commission_amount ?? 0);
                const soldDate = sale.sold_at ? new Date(sale.sold_at) : null;
                const soldDateLabel =
                  soldDate && !Number.isNaN(soldDate.getTime())
                    ? soldDate.toLocaleDateString("en-KE")
                    : "—";
                return (
                  <tr key={sale.id}>
                    <td className="px-2 py-3 font-medium">
                      {sale.year ?? ""} {sale.brand ?? "Vehicle"}{" "}
                      {sale.model ?? ""}
                    </td>
                    <td className="px-2 py-3 tabular-nums">
                      <span className="tabular-nums">
                        {formatKsh(Number(sale.final_sale_price ?? 0))}
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      {sale.salesperson_name || "Direct / walk-in"}
                    </td>
                    <td className="px-2 py-3">{sale.broker_name || "—"}</td>
                    <td className="px-2 py-3">
                      {brokerCommission > 0 ? (
                        <div className="space-y-1">
                          <span className="font-semibold text-primary">
                            <span className="tabular-nums">
                              {formatKsh(brokerCommission)}
                            </span>
                            <span className="block text-xs font-normal text-muted-foreground">
                              {Number(sale.commission_rate_percent ?? 0)}%
                            </span>
                          </span>
                          {sale.broker_commission_paid_at ? (
                            <span className="inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              Paid
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={payingBrokerSaleId === sale.id}
                              onClick={() => void markBrokerPaid(sale.id)}
                              className="block rounded-lg border px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              {payingBrokerSaleId === sale.id
                                ? "Saving…"
                                : "Mark Paid"}
                            </button>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-2 py-3">
                      {personCommission > 0 ? (
                        <div className="space-y-1">
                          <span className="font-semibold text-primary">
                            <span className="tabular-nums">
                              {formatKsh(personCommission)}
                            </span>
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {Number(
                              sale.salesperson_commission_rate_percent ?? 0,
                            )}
                            %
                          </span>
                          {sale.salesperson_commission_paid_at ? (
                            <span className="inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              Paid
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={payingSaleId === sale.id}
                              onClick={() => void markPaid(sale.id)}
                              className="rounded-lg border px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              {payingSaleId === sale.id
                                ? "Saving…"
                                : "Mark Paid"}
                            </button>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-2 py-3">{soldDateLabel}</td>
                    <td className="px-2 py-3">
                      <select
                        aria-label={`Logbook transfer status for ${sale.year} ${sale.brand} ${sale.model}`}
                        value={sale.logbook_transfer_status}
                        onChange={(event) =>
                          void changeLogbookTransferStatus(
                            sale.id,
                            event.target.value as
                              | "awaiting_clearance"
                              | "ready_for_tims"
                              | "transferred",
                          )
                        }
                        className="h-8 max-w-56 rounded-full border border-primary/30 bg-primary/5 px-2 text-xs font-semibold text-primary"
                      >
                        <option value="awaiting_clearance">
                          Awaiting Full Clearance
                        </option>
                        <option value="ready_for_tims">
                          Ready for NTSA Transfer
                        </option>
                        <option value="transferred">Transferred on TIMS</option>
                      </select>
                    </td>
                    <td className="px-2 py-3">
                      {sale.logbook_file_url ? (
                        <button
                          type="button"
                          onClick={() => {
                            setReleaseUrl(null);
                            setReleaseSale(sale);
                          }}
                          className="whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:bg-muted"
                        >
                          Release Logbook to Buyer
                        </button>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          No logbook on file
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {visibleSales.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-2 py-6 text-center text-muted-foreground"
                  >
                    {dashboard.sales.length === 0
                      ? "No completed sales have been recorded for this yard."
                      : "No pending commission payouts."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>{" "}
        <Dialog
          open={releaseSale !== null}
          onOpenChange={(open) => {
            if (!open) {
              setReleaseSale(null);
              setReleaseUrl(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Release Logbook to Buyer</DialogTitle>
              <DialogDescription>
                {releaseSale
                  ? `${releaseSale.year} ${releaseSale.brand} ${releaseSale.model}`
                  : "Enter the buyer's details to send a secure handover link."}
              </DialogDescription>
            </DialogHeader>
            {releaseUrl ? (
              <div className="space-y-3">
                <p className="text-sm">
                  The secure link and six-digit OTP have been sent to the buyer.
                  The link expires in 24 hours.
                </p>
                <input
                  aria-label="Buyer handover link"
                  readOnly
                  value={releaseUrl}
                  onFocus={(event) => event.currentTarget.select()}
                  className="h-10 w-full rounded-lg border bg-muted px-3 text-xs"
                />
                <a
                  href={releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center rounded-lg border px-3 text-sm font-semibold hover:bg-muted"
                >
                  Open handover page
                </a>
              </div>
            ) : (
              <form
                onSubmit={(event) => void createBuyerRelease(event)}
                className="space-y-4"
              >
                <label className="block space-y-1.5 text-sm font-medium">
                  Buyer Name
                  <input
                    name="buyerName"
                    required
                    maxLength={120}
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="block space-y-1.5 text-sm font-medium">
                  Buyer Email
                  <input
                    name="buyerEmail"
                    type="email"
                    required
                    maxLength={254}
                    defaultValue={releaseSale?.buyer_email ?? ""}
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <label className="block space-y-1.5 text-sm font-medium">
                  Buyer Phone (optional)
                  <input
                    name="buyerPhone"
                    type="tel"
                    maxLength={40}
                    defaultValue={releaseSale?.buyer_phone ?? ""}
                    className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                  />
                </label>
                <button
                  type="submit"
                  disabled={releaseBusy}
                  className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {releaseBusy
                    ? "Sending buyer handover…"
                    : "Generate link and send OTP"}
                </button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}

function OwnerOverview({
  liveCars,
  ownerSummary,
  stages,
  documentAuditLogs,
}: {
  liveCars: Awaited<ReturnType<typeof getDealerDashboard>>["cars"] | null;
  ownerSummary:
    Awaited<ReturnType<typeof getDealerDashboard>>["ownerSummary"] | null;
  stages: Awaited<ReturnType<typeof getDealerDashboard>>["stages"];
  documentAuditLogs: Awaited<
    ReturnType<typeof getDealerDashboard>
  >["documentAuditLogs"];
}) {
  const inventoryValue =
    liveCars?.reduce((total, car) => total + Number(car.selling_price), 0) ?? 0;
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Yard listed inventory value"
          value={liveCars ? formatKsh(inventoryValue) : "—"}
          detail="Current asking prices for this yard"
        />
        <MetricCard
          label="Total Capital Invested"
          value={
            ownerSummary
              ? formatKsh(Number(ownerSummary.total_capital_invested ?? 0))
              : "—"
          }
          detail="True cost of unsold, active stock"
        />
        <MetricCard
          label="Completed Sales Net Profit"
          value={
            ownerSummary
              ? formatKsh(Number(ownerSummary.completed_sales_net_profit ?? 0))
              : "—"
          }
          detail="Sale price less true cost and commissions"
        />
        <MetricCard
          label="Vehicles in yard fleet"
          value={liveCars ? String(liveCars.length) : "—"}
          detail="Current unsold inventory"
        />
      </section>

      <section>
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Fleet pipeline</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {liveCars
              ? "Live vehicle counts by import stage"
              : "Load live data to view this yard's fleet"}
          </p>
          <div className="mt-4 space-y-3">
            {stages.map((stage) => {
              const count =
                liveCars?.filter((car) => car.stage_id === stage.id).length ??
                0;
              return (
                <div
                  key={stage.id}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                >
                  <span>{stage.name}</span>
                  <span className="font-semibold">
                    {liveCars ? count : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <DocumentAuditLogTable documentAuditLogs={documentAuditLogs} />
    </div>
  );
}

function CommissionRateCell({
  workerId,
  rate,
  canEdit,
  onSaved,
}: {
  workerId: string;
  rate: string;
  canEdit: boolean;
  onSaved: () => void;
}) {
  const saveRate = useServerFn(setWorkerCommissionRate);
  const [value, setValue] = useState(String(Number(rate)));
  const [saving, setSaving] = useState(false);
  const dirty = Number(value) !== Number(rate);

  async function save() {
    setSaving(true);
    try {
      await saveRate({ data: { workerId, ratePercent: Number(value) } });
      toast.success("Commission rate saved. It applies to future sales.");
      onSaved();
    } catch (error) {
      console.error("Could not save commission rate", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save the commission rate.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <input
        type="number"
        min="0"
        max="100"
        step="0.01"
        value={value}
        disabled={!canEdit}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Staff commission rate (%)"
        className="h-8 w-20 rounded-lg border bg-background px-2 text-sm disabled:opacity-50"
      />
      <span className="text-xs text-muted-foreground">%</span>
      {dirty && canEdit && (
        <button
          type="button"
          disabled={saving || value === "" || Number(value) > 100}
          onClick={() => void save()}
          className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      )}
    </div>
  );
}

function WorkerPhoneCell({
  workerId,
  phone,
  disabled,
  onSave,
}: {
  workerId: string;
  phone: string;
  disabled: boolean;
  onSave: (id: string, phone: string) => Promise<void>;
}) {
  const [value, setValue] = useState(phone);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave(workerId, value.trim());
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex gap-2">
      <input
        type="tel"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Staff WhatsApp number"
        title={value.trim() ? undefined : "WhatsApp number not configured yet"}
        maxLength={12}
        pattern="(?:0[17][0-9]{8}|254[17][0-9]{8})"
        disabled={disabled || saving}
        className="h-9 min-w-32 rounded-lg border bg-background px-2 text-xs"
      />
      <button
        type="submit"
        disabled={disabled || saving || value.trim() === phone}
        className="rounded-lg border px-2 text-xs font-semibold disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save"}
      </button>
    </form>
  );
}

type StaffTableRow = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  phone: string;
  role: "OWNER" | "YARD_MANAGER" | "SALESPERSON" | "BROKER";
  is_active: boolean;
  loginStatus: string | null;
  commissionRate: string;
  emailVerified: boolean;
  phoneVerified: boolean;
};

function StaffTable({
  liveStaff,
  planTier,
  loading,
  canManageStaff,
  creatingWorker,
  updatingWorkerId,
  onCreateWorker,
  onLoadLiveData,
  onSetWorkerActive,
  onUpdateWorkerPhone,
  onResetPassword,
  onEditWorker,
  onRemoveWorker,
  onVerifyWorkerPhone,
  onSendEmailVerification,
}: {
  liveStaff: Awaited<ReturnType<typeof getDealerDashboard>>["staff"] | null;
  planTier: Awaited<ReturnType<typeof getDealerDashboard>>["planTier"];
  loading: boolean;
  canManageStaff: boolean;
  creatingWorker: boolean;
  updatingWorkerId: string | null;
  onCreateWorker: (event: FormEvent<HTMLFormElement>) => void;
  onLoadLiveData: () => void;
  onSetWorkerActive: (id: string, isActive: boolean) => void;
  onUpdateWorkerPhone: (id: string, phone: string) => Promise<void>;
  onResetPassword: (id: string, temporaryPassword: string) => Promise<void>;
  onEditWorker: (
    id: string,
    staff: {
      fullName: string;
      workspaceRole: "YARD_MANAGER" | "SALESPERSON" | "BROKER";
      phone: string;
      commissionRatePercent: number;
      isActive: boolean;
    },
  ) => Promise<void>;
  onRemoveWorker: (id: string) => Promise<void>;
  onVerifyWorkerPhone: (id: string) => Promise<void>;
  onSendEmailVerification: (id: string) => Promise<void>;
}) {
  const [resetTarget, setResetTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetting, setResetting] = useState(false);
  const [editTarget, setEditTarget] = useState<StaffTableRow | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [testedPhone, setTestedPhone] = useState<{
    workerId: string;
    phone: string;
  } | null>(null);
  const [newWorkerAccountType, setNewWorkerAccountType] = useState<
    "email" | "username"
  >("email");
  const [newWorkerRole, setNewWorkerRole] = useState<
    "YARD_MANAGER" | "SALESPERSON" | "BROKER"
  >("YARD_MANAGER");
  const limits = PLAN_LIMITS[planTier];
  const activeRoleCounts = {
    YARD_MANAGER:
      liveStaff?.filter(
        (staff) => staff.workspace_role === "YARD_MANAGER" && staff.is_active,
      ).length ?? 0,
    SALESPERSON:
      liveStaff?.filter(
        (staff) => staff.workspace_role === "SALESPERSON" && staff.is_active,
      ).length ?? 0,
    BROKER:
      liveStaff?.filter(
        (staff) => staff.workspace_role === "BROKER" && staff.is_active,
      ).length ?? 0,
  };
  const roleLimits = {
    YARD_MANAGER: limits.maxManagers,
    SALESPERSON: limits.maxSalespeople,
    BROKER: limits.maxBrokers,
  };
  const roleIsFull = (role: keyof typeof activeRoleCounts) =>
    roleLimits[role] !== null &&
    activeRoleCounts[role] >= (roleLimits[role] ?? 0);
  const availableRoles = (
    ["YARD_MANAGER", "SALESPERSON", "BROKER"] as const
  ).filter((role) => !roleIsFull(role));
  const selectedWorkerRole = roleIsFull(newWorkerRole)
    ? (availableRoles[0] ?? newWorkerRole)
    : newWorkerRole;
  const formatRoleCount = (
    role: keyof typeof activeRoleCounts,
    limit: number | null,
  ) => `${activeRoleCounts[role]}/${limit ?? "Unlimited"}`;
  const staffRows = liveStaff
    ? liveStaff.map((staff) => ({
        id: staff.id,
        name: staff.full_name,
        email: staff.email,
        username: staff.username,
        phone: staff.phone,
        role: staff.workspace_role,
        is_active: staff.is_active,
        loginStatus: staff.login_status,
        commissionRate: staff.commission_rate_percent,
        emailVerified: staff.email_verified,
        phoneVerified: staff.phone_verified,
      }))
    : [];

  async function submitReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resetTarget) return;
    setResetting(true);
    try {
      await onResetPassword(resetTarget.id, resetPassword);
      setResetTarget(null);
      setResetPassword("");
    } catch (error) {
      console.error("Could not reset the staff password", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not reset the password.",
      );
    } finally {
      setResetting(false);
    }
  }

  async function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTarget) return;
    const form = new FormData(event.currentTarget);
    setSavingEdit(true);
    try {
      await onEditWorker(editTarget.id, {
        fullName: String(form.get("editFullName")).trim(),
        workspaceRole: String(form.get("editRole")) as
          | "YARD_MANAGER"
          | "SALESPERSON"
          | "BROKER",
        phone: String(form.get("editPhone")).trim(),
        commissionRatePercent: Number(form.get("editCommission")),
        isActive: form.get("editStatus") === "active",
      });
      setEditTarget(null);
    } catch (error) {
      console.error("Could not save edited staff details", error);
    } finally {
      setSavingEdit(false);
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await onRemoveWorker(removeTarget.id);
      setRemoveTarget(null);
    } catch (error) {
      console.error("Could not remove the staff member", error);
    } finally {
      setRemoving(false);
    }
  }

  function openWhatsAppTest(staff: (typeof staffRows)[number]) {
    if (!isKenyanPhoneNumber(staff.phone)) {
      toast.error(
        "Save a Kenyan mobile number in 07XXXXXXXX, 01XXXXXXXX, 2547XXXXXXXX, or 2541XXXXXXXX format first.",
      );
      return;
    }
    const phone = toKenyanInternationalPhone(staff.phone);
    window.open(`https://wa.me/${phone}`, "_blank", "noopener,noreferrer");
    setTestedPhone({ workerId: staff.id, phone: staff.phone });
  }

  async function markPhoneVerified(workerId: string) {
    try {
      await onVerifyWorkerPhone(workerId);
      setTestedPhone(null);
    } catch (error) {
      console.error("Could not mark the WhatsApp phone verified", error);
    }
  }

  async function sendEmailVerification(workerId: string) {
    try {
      await onSendEmailVerification(workerId);
    } catch (error) {
      console.error("Could not send staff email verification", error);
    }
  }

  return (
    <section className="vroom-card p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Manage Staff</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {liveStaff
            ? "The owner controls staff access and creates broker and salesperson accounts. Click a status to suspend or reactivate access."
            : "Load live staff records to manage this yard's worker access."}
        </p>
      </div>
      <button
        type="button"
        onClick={onLoadLiveData}
        disabled={loading}
        className="mb-4 rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50"
      >
        {loading
          ? "Loading…"
          : liveStaff
            ? "Refresh live staff"
            : "Load live staff"}
      </button>
      {liveStaff && (
        <p className="mb-4 text-sm font-medium text-muted-foreground">
          Managers: {formatRoleCount("YARD_MANAGER", limits.maxManagers)} •
          Salespeople: {formatRoleCount("SALESPERSON", limits.maxSalespeople)} •
          Brokers: {formatRoleCount("BROKER", limits.maxBrokers)}
        </p>
      )}
      {canManageStaff && liveStaff && (
        <form
          onSubmit={onCreateWorker}
          className="mb-5 grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2 sm:items-end"
        >
          <label className="space-y-1.5 text-sm font-medium">
            Staff full name
            <input
              name="workerName"
              required
              minLength={2}
              maxLength={160}
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Sign-in method
            <select
              name="accountType"
              value={newWorkerAccountType}
              onChange={(event) =>
                setNewWorkerAccountType(
                  event.target.value as "email" | "username",
                )
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option value="email">Email (Google or Password)</option>
              <option value="username">Username + Password</option>
            </select>
          </label>
          {newWorkerAccountType === "email" ? (
            <label className="space-y-1.5 text-sm font-medium">
              Staff sign-in email
              <input
                name="workerEmail"
                type="email"
                required
                maxLength={254}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
          ) : (
            <label className="space-y-1.5 text-sm font-medium">
              Username
              <input
                name="workerUsername"
                type="text"
                required
                minLength={3}
                maxLength={32}
                pattern="[A-Za-z0-9._-]+"
                autoComplete="off"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
          )}
          <label className="space-y-1.5 text-sm font-medium">
            {newWorkerAccountType === "username"
              ? "Temporary password"
              : "Temporary password (optional)"}
            <input
              name="temporaryPassword"
              type="text"
              autoComplete="off"
              required={newWorkerAccountType === "username"}
              minLength={newWorkerAccountType === "username" ? 8 : undefined}
              maxLength={128}
              placeholder={
                newWorkerAccountType === "username"
                  ? "At least 8 characters"
                  : "Leave blank to use Google sign-in"
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Role
            <select
              name="workspaceRole"
              required
              value={selectedWorkerRole}
              onChange={(event) =>
                setNewWorkerRole(
                  event.target.value as
                    "YARD_MANAGER" | "SALESPERSON" | "BROKER",
                )
              }
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option
                value="YARD_MANAGER"
                disabled={roleIsFull("YARD_MANAGER")}
              >
                Yard manager (
                {formatRoleCount("YARD_MANAGER", limits.maxManagers)})
              </option>
              <option value="SALESPERSON" disabled={roleIsFull("SALESPERSON")}>
                Salesperson (
                {formatRoleCount("SALESPERSON", limits.maxSalespeople)})
              </option>
              <option value="BROKER" disabled={roleIsFull("BROKER")}>
                Broker ({formatRoleCount("BROKER", limits.maxBrokers)})
              </option>
            </select>
          </label>
          {(selectedWorkerRole === "SALESPERSON" ||
            selectedWorkerRole === "BROKER") && (
            <label className="space-y-1.5 text-sm font-medium">
              Commission (%)
              <input
                name="workerCommissionRate"
                type="number"
                min="0"
                max="100"
                step="0.01"
                defaultValue="0"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
          )}
          <label className="space-y-1.5 text-sm font-medium">
            WhatsApp phone (brokers / salespeople)
            <input
              name="workerPhone"
              type="tel"
              maxLength={12}
              pattern="(?:0[17][0-9]{8}|254[17][0-9]{8})"
              placeholder="07XXXXXXXX or 2547XXXXXXXX"
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={creatingWorker || roleIsFull(selectedWorkerRole)}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {creatingWorker ? "Adding…" : "Add staff account"}
          </button>
          {availableRoles.length === 0 && (
            <p className="text-sm text-destructive sm:col-span-2">
              All staff roles are at their plan limits. Upgrade to add more
              staff.
            </p>
          )}
        </form>
      )}
      <div className="overflow-x-auto">
        <table className="vroom-table w-full min-w-[880px] text-left text-sm">
          <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-3 font-semibold">Name</th>
              <th className="px-3 py-3 font-semibold">Email / Username</th>
              <th className="px-3 py-3 font-semibold">Role</th>
              <th className="px-3 py-3 font-semibold">WhatsApp phone</th>
              <th className="px-3 py-3 font-semibold">Commission (%)</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Sign-in</th>
              <th className="px-3 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {staffRows.map((staff) => {
              const inactive = !staff.is_active;
              const owner = staff.role === "OWNER";
              return (
                <tr key={staff.id}>
                  <td className="px-3 py-4 font-medium">{staff.name}</td>
                  <td className="px-3 py-4">
                    <p>{staff.username ? staff.username : staff.email}</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${staff.username ? "bg-muted text-muted-foreground" : staff.emailVerified ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
                    >
                      {staff.username
                        ? "Email N/A"
                        : staff.emailVerified
                          ? "Email verified"
                          : "Email unverified"}
                    </span>
                    {!owner &&
                      !inactive &&
                      !staff.username &&
                      !staff.emailVerified && (
                        <button
                          type="button"
                          disabled={
                            !canManageStaff || updatingWorkerId === staff.id
                          }
                          onClick={() => void sendEmailVerification(staff.id)}
                          className="mt-1 block rounded-lg border px-2 py-1 text-[10px] font-semibold disabled:opacity-50"
                        >
                          {updatingWorkerId === staff.id
                            ? "Sending…"
                            : "Send verification link"}
                        </button>
                      )}
                  </td>
                  <td className="px-3 py-4">
                    {staff.role === "YARD_MANAGER"
                      ? "Yard manager"
                      : staff.role === "SALESPERSON"
                        ? "Salesperson"
                        : staff.role === "BROKER"
                          ? "Broker"
                          : "Owner"}
                  </td>
                  <td className="px-3 py-4">
                    {!owner ? (
                      <WorkerPhoneCell
                        key={`${staff.id}-${staff.phone}`}
                        workerId={staff.id}
                        phone={staff.phone}
                        disabled={!canManageStaff || inactive}
                        onSave={onUpdateWorkerPhone}
                      />
                    ) : (
                      <span className="text-muted-foreground">Not set</span>
                    )}
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${staff.phoneVerified ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
                    >
                      {staff.phoneVerified ? "Phone verified" : "Phone unverified"}
                    </span>
                    {!owner && !inactive && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        <button
                          type="button"
                          disabled={
                            !canManageStaff ||
                            !isKenyanPhoneNumber(staff.phone) ||
                            staff.phoneVerified ||
                            updatingWorkerId === staff.id
                          }
                          onClick={() => openWhatsAppTest(staff)}
                          className="rounded-lg border px-2 py-1 text-[10px] font-semibold disabled:opacity-50"
                        >
                          Test &amp; Verify WhatsApp
                        </button>
                        {testedPhone?.workerId === staff.id &&
                          testedPhone.phone === staff.phone &&
                          !staff.phoneVerified && (
                            <button
                              type="button"
                              disabled={
                                !canManageStaff ||
                                updatingWorkerId === staff.id
                              }
                              onClick={() =>
                                void markPhoneVerified(staff.id)
                              }
                              className="rounded-lg bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground disabled:opacity-50"
                            >
                              Mark verified
                            </button>
                          )}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-4">
                    {staff.role === "SALESPERSON" || staff.role === "BROKER" ? (
                      <CommissionRateCell
                        key={`${staff.id}-${staff.commissionRate}`}
                        workerId={staff.id}
                        rate={staff.commissionRate}
                        canEdit={canManageStaff && !inactive}
                        onSaved={onLoadLiveData}
                      />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-3 py-4">
                    <button
                      type="button"
                      disabled={
                        !canManageStaff ||
                        owner ||
                        updatingWorkerId === staff.id
                      }
                      aria-label={`${inactive ? "Reactivate" : "Suspend"} access for ${staff.name}`}
                      title={
                        owner
                          ? "Owner access cannot be changed here"
                          : inactive
                            ? "Reactivate this worker's access"
                            : "Suspend this worker's access"
                      }
                      onClick={() => onSetWorkerActive(staff.id, inactive)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-70 ${inactive ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
                    >
                      {updatingWorkerId === staff.id
                        ? "Saving…"
                        : inactive
                          ? "Suspended"
                          : "Active"}
                    </button>
                  </td>
                  <td className="px-3 py-4 text-xs">
                    {staff.loginStatus === "TEMPORARY_PASSWORD"
                      ? "Temporary password pending"
                      : staff.loginStatus === "PASSWORD"
                        ? "Password set"
                        : staff.loginStatus === "GOOGLE"
                          ? "Google"
                          : staff.loginStatus === "GOOGLE_AND_PASSWORD"
                            ? "Google + password"
                            : "Not signed in yet"}
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-wrap gap-2">
                      {!owner && !inactive && (
                        <button
                          type="button"
                          disabled={
                            staff.loginStatus === "GOOGLE" ||
                            staff.loginStatus === "GOOGLE_AND_PASSWORD"
                          }
                          title={
                            staff.loginStatus === "GOOGLE" ||
                            staff.loginStatus === "GOOGLE_AND_PASSWORD"
                              ? "Signs in with Google; no reset needed"
                              : "Set a new temporary password"
                          }
                          onClick={() =>
                            setResetTarget({ id: staff.id, name: staff.name })
                          }
                          className="rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Reset password
                        </button>
                      )}
                      {!owner && (
                        <>
                          <button
                            type="button"
                            disabled={
                              !canManageStaff || updatingWorkerId === staff.id
                            }
                            onClick={() => setEditTarget(staff)}
                            className="rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-muted disabled:opacity-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={
                              !canManageStaff || updatingWorkerId === staff.id
                            }
                            onClick={() =>
                              setRemoveTarget({ id: staff.id, name: staff.name })
                            }
                            className="rounded-lg border border-destructive/40 px-3 py-2 text-xs font-semibold text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {liveStaff?.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-3 py-6 text-center text-sm text-muted-foreground"
                >
                  No workers are registered for this yard.
                </td>
              </tr>
            )}
            {liveStaff === null && (
              <tr>
                <td
                  colSpan={8}
                  className="px-3 py-6 text-center text-sm text-muted-foreground"
                >
                  Load live staff records to see available accounts.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Dialog
        open={resetTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setResetTarget(null);
            setResetPassword("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset password for {resetTarget?.name}</DialogTitle>
            <DialogDescription>
              Passwords are stored encrypted, so they can&apos;t be viewed. Set
              a new temporary password and share it privately; they&apos;ll be
              asked to choose their own on next sign-in.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitReset} className="space-y-3">
            <input
              type="text"
              autoComplete="off"
              required
              minLength={8}
              maxLength={128}
              value={resetPassword}
              onChange={(event) => setResetPassword(event.target.value)}
              placeholder="New temporary password (8+ characters)"
              className="h-10 w-full rounded-lg border bg-background px-3"
            />
            <button
              type="submit"
              disabled={resetting}
              className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {resetting ? "Resetting…" : "Reset password"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open && !savingEdit) setEditTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editTarget?.name}</DialogTitle>
            <DialogDescription>
              Update this staff member&apos;s profile, role, commission, and
              access status.
            </DialogDescription>
          </DialogHeader>
          {editTarget && (
            <form onSubmit={(event) => void submitEdit(event)} className="space-y-3">
              <label className="block space-y-1 text-sm font-medium">
                Full Name
                <input
                  name="editFullName"
                  required
                  minLength={2}
                  maxLength={160}
                  defaultValue={editTarget.name}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
              <label className="block space-y-1 text-sm font-medium">
                Role
                <select
                  name="editRole"
                  required
                  defaultValue={editTarget.role}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                >
                  <option value="YARD_MANAGER">Yard manager</option>
                  <option value="SALESPERSON">Salesperson</option>
                  <option value="BROKER">Broker</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm font-medium">
                WhatsApp Phone
                <input
                  name="editPhone"
                  type="tel"
                  maxLength={12}
                  pattern="(?:0[17][0-9]{8}|254[17][0-9]{8})"
                  placeholder="07XXXXXXXX, 01XXXXXXXX, 2547XXXXXXXX, or 2541XXXXXXXX"
                  defaultValue={editTarget.phone}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
              <label className="block space-y-1 text-sm font-medium">
                Commission %
                <input
                  name="editCommission"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  defaultValue={Number(editTarget.commissionRate)}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
              <label className="block space-y-1 text-sm font-medium">
                Status
                <select
                  name="editStatus"
                  required
                  defaultValue={editTarget.is_active ? "active" : "suspended"}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={savingEdit}
                className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {savingEdit ? "Saving…" : "Save changes"}
              </button>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open && !removing) setRemoveTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove {removeTarget?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This deactivates the staff account and hides it from this list.
              Their past sales, leads, and commission history will be preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={removing}
              onClick={(event) => {
                event.preventDefault();
                void confirmRemove();
              }}
            >
              {removing ? "Removing…" : "Remove staff"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function CostingDialog({
  stages,
  yardId,
  allowVideoUrl,
  initialVehicle,
  open,
  onOpenChange,
  onSaved,
}: {
  stages: Awaited<ReturnType<typeof getDealerDashboard>>["stages"];
  yardId: string;
  allowVideoUrl: boolean;
  initialVehicle: DealerVehicle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const saveCar = useServerFn(createCarWithImportCosts);
  const deleteImageUploads = useServerFn(deleteVehicleImageUploads);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState(initialVehicle?.images ?? []);
  const [imageFiles, setImageFiles] = useState<PreparedVehicleImage[]>([]);
  const [preparingImages, setPreparingImages] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    let uploadedImages: string[] = [];
    let uploadedLogbookUrl: string | null = null;
    try {
      const copiedImageFiles = await Promise.all(
        (initialVehicle ? images : []).map(async (image, index) => {
          const response = await fetch(image, { credentials: "same-origin" });
          if (!response.ok) throw new Error("Could not copy a vehicle photo.");
          const blob = await response.blob();
          const contentType = blob.type.toLowerCase();
          const extension =
            contentType === "image/png"
              ? "png"
              : contentType === "image/webp"
                ? "webp"
                : "jpg";
          return new File([blob], `vehicle-photo-${index + 1}.${extension}`, {
            type: blob.type,
          });
        }),
      );
      const compressedCopiedImages = await Promise.all(
        copiedImageFiles.map(compressVehicleImage),
      );
      uploadedImages = await uploadCompressedVehicleImages(
        [
          ...compressedCopiedImages,
          ...imageFiles.map(
            ({ name, lastModified, blob }) =>
              new File([blob], name, { type: blob.type, lastModified }),
          ),
        ],
        yardId,
      );
      const logbookFile = selectedLogbookFile(form);
      if (logbookFile)
        uploadedLogbookUrl = await uploadLogbookFile(logbookFile, yardId);

      const result = await saveCar({
        data: {
          ...readVehicleForm(form),
          dealerId: yardId,
          images: uploadedImages,
          logbookFileUrl: uploadedLogbookUrl,
        },
      });
      uploadedImages = [];
      uploadedLogbookUrl = null;
      setImageFiles([]);
      toast.success(
        `Vehicle saved. Total true cost: ${formatKsh(result.totalTrueCostKsh)}.`,
      );
      onOpenChange(false);
      onSaved();
    } catch (error) {
      const orphanedIds = uploadedImages
        .map(vehicleImageIdFromUrl)
        .filter((id): id is string => id !== null);
      if (orphanedIds.length > 0) {
        try {
          await deleteImageUploads({ data: { imageIds: orphanedIds } });
        } catch (cleanupError) {
          console.error(
            "Could not clean up vehicle image uploads",
            cleanupError,
          );
          toast.error(
            "The vehicle could not be saved, and some uploaded images may need cleanup.",
          );
        }
      }
      if (uploadedLogbookUrl) {
        try {
          await deleteUnlinkedLogbookFile(uploadedLogbookUrl);
        } catch (cleanupError) {
          console.error("Could not clean up the logbook upload", cleanupError);
          toast.error(
            "The vehicle could not be saved, and the uploaded logbook may need cleanup.",
          );
        }
      }
      console.error("Could not save vehicle sourcing and import costs", error);
      toast.error(
        error instanceof TypeError && error.message === "Failed to fetch"
          ? "Could not reach the server while saving the vehicle. Check your connection and try again."
          : error instanceof Error
            ? vehicleErrorMessage(error.message)
            : "Could not save vehicle. Sign in as an authorized dealer manager.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function addImageFiles(files: File[]) {
    if (files.length === 0) return;
    const invalidFile = files.find(
      (file) =>
        !isVehicleImageFile(file) ||
        file.size > VEHICLE_IMAGE_MAX_BYTES,
    );
    if (invalidFile) {
      toast.error(
        `${invalidFile.name} must be a JPEG, PNG, or WebP image no larger than 10 MB.`,
      );
      return;
    }
    if (
      images.length + imageFiles.length + files.length >
      VEHICLE_IMAGE_MAX_COUNT
    ) {
      toast.error("Add up to 12 vehicle images.");
      return;
    }
    setPreparingImages(true);
    try {
      const prepared = await Promise.all(files.map(prepareVehicleImage));
      setImageFiles((current) => [...current, ...prepared]);
    } catch (error) {
      console.error("Could not prepare selected vehicle images", error);
      toast.error(
        error instanceof Error
          ? vehicleErrorMessage(error.message)
          : "Could not read the selected vehicle images.",
      );
    } finally {
      setPreparingImages(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Vehicle Sourcing &amp; Costing</DialogTitle>
          <DialogDescription>
            Add up to 12 vehicle images. Costs total automatically, and the
            vehicle is saved to your assigned yard.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-6">
          <VehicleFormFields
            {...(initialVehicle ? { vehicle: initialVehicle } : {})}
            stages={stages}
            allowVideoUrl={allowVideoUrl}
            mediaSlot={
              <div className="space-y-2">
                <label className="block space-y-1 text-sm font-medium">
                  Vehicle images
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {images.map((image, index) => (
                        <div
                          key={`${image}-${index}`}
                          className="relative aspect-[4/3] overflow-hidden rounded-md border"
                        >
                          <img
                            src={image}
                            alt={`Vehicle photo ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            aria-label={`Remove photo ${index + 1}`}
                            onClick={() =>
                              setImages((current) =>
                                current.filter(
                                  (_, imageIndex) => imageIndex !== index,
                                ),
                              )
                            }
                            className="absolute right-1 top-1 rounded bg-background/90 px-2 py-1 text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(event) => {
                      const selected = Array.from(
                        event.currentTarget.files ?? [],
                      );
                      event.currentTarget.value = "";
                      void addImageFiles(selected);
                    }}
                    disabled={preparingImages}
                    className="block w-full rounded-lg border bg-background px-3 py-2 font-normal file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
                  />
                  {preparingImages && (
                    <span className="block text-xs font-normal text-muted-foreground">
                      Preparing selected photos…
                    </span>
                  )}
                  <span className="block text-xs font-normal text-muted-foreground">
                    JPG, JPEG, PNG or WEBP · up to 10 MB each · maximum 12 images
                  </span>
                </label>
                {imageFiles.length > 0 && (
                  <ul className="space-y-2">
                    {imageFiles.map((file, index) => (
                      <li
                        key={`${file.name}-${file.lastModified}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm"
                      >
                        <span className="min-w-0 truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setImageFiles((current) =>
                              current.filter(
                                (_, fileIndex) => fileIndex !== index,
                              ),
                            )
                          }
                          className="shrink-0 text-xs font-semibold text-destructive"
                          aria-label={`Remove ${file.name}`}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            }
          />
          <button
            type="submit"
            disabled={busy || preparingImages}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save vehicle and costs"}
          </button>
        </form>{" "}
      </DialogContent>
    </Dialog>
  );
}
