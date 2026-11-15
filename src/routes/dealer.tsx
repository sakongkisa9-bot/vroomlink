import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PortalShell, MetricCard } from "@/components/PortalShell";
import {
  createDealerWorker,
  createCarWithImportCosts,
  deleteVehicleImageUploads,
  deactivateDealerWorker,
  getDealerDashboard,
  recordCompletedVehicleSale,
  resetWorkerPassword,
  updateDealerCar,
} from "@/lib/railway-admin.functions";
import { formatKsh } from "@/lib/format";
import {
  VEHICLE_IMAGE_MAX_BYTES,
  VEHICLE_IMAGE_MAX_COUNT,
  isVehicleImageContentType,
  uploadVehicleImages,
  vehicleImageIdFromUrl,
} from "@/lib/vehicle-images";
import { YardQrCodeButton } from "@/components/YardQrCodeButton";

const pipeline = [
  { status: "PURCHASED", label: "Purchased (Japan)" },
  { status: "ON_OCEAN", label: "On the Ocean" },
  { status: "PORT_CLEARING", label: "Port Clearing (Mombasa)" },
  { status: "IN_YARD", label: "In Yard" },
] as const;

export const Route = createFileRoute("/dealer")({
  head: () => ({ meta: [{ title: "Owner Workspace | VroomLink" }] }),
  component: () => <DealerWorkspace expectedRole="OWNER" />,
});

export function DealerWorkspace({
  expectedRole,
}: {
  expectedRole: "OWNER" | "YARD_MANAGER" | "SALESPERSON";
}) {
  const [currentRole, setCurrentRole] = useState<
    "OWNER" | "YARD_MANAGER" | "SALESPERSON" | "BROKER" | null
  >(null);
  const [section, setSection] = useState<
    "overview" | "inventory" | "staff" | "sales"
  >(
    expectedRole === "OWNER"
      ? "overview"
      : expectedRole === "SALESPERSON"
        ? "sales"
        : "inventory",
  );
  const [costingOpen, setCostingOpen] = useState(false);
  const [liveDashboard, setLiveDashboard] = useState<Awaited<
    ReturnType<typeof getDealerDashboard>
  > | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const loadDashboard = useServerFn(getDealerDashboard);
  const deactivateWorker = useServerFn(deactivateDealerWorker);
  const addWorker = useServerFn(createDealerWorker);
  const resetPassword = useServerFn(resetWorkerPassword);
  const [creatingWorker, setCreatingWorker] = useState(false);

  const roleLabel = {
    OWNER: "Yard owner",
    YARD_MANAGER: "Yard manager",
    SALESPERSON: "Salesperson",
  }[expectedRole];

  async function loadOwnerDashboard() {
    setLoadingDashboard(true);
    try {
      const dashboard = await loadDashboard({
        data: { workspaceRole: expectedRole },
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
      toast.success("Live dealer records loaded.");
    } catch (error) {
      setLiveDashboard(null);
      setCurrentRole(null);
      console.error("Could not load dealer owner data", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load records. Sign in as an authorized dealer worker.",
      );
    } finally {
      setLoadingDashboard(false);
    }
  }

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
      const email = String(form.get("workerEmail")).trim();
      const workspaceRole = String(form.get("workspaceRole"));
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
          email,
          workspaceRole,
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
                  email,
                  workspace_role: workspaceRole,
                  is_active: true,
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

  async function deactivateLiveWorker(workerId: string) {
    if (!liveDashboard) {
      toast.error(
        "Load the authenticated yard staff list before deactivating a worker.",
      );
      return;
    }

    try {
      await deactivateWorker({
        data: { dealerId: liveDashboard.dealerId, workerId },
      });
      setLiveDashboard((current) =>
        current
          ? {
              ...current,
              staff: current.staff.map((worker) =>
                worker.id === workerId
                  ? { ...worker, is_active: false }
                  : worker,
              ),
            }
          : current,
      );
      toast.success("Worker access deactivated.");
    } catch (error) {
      console.error("Could not deactivate dealer worker", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not deactivate worker. Owner access is required.",
      );
    }
  }

  return (
    <PortalShell
      title={`${expectedRole === "OWNER" ? "Owner" : roleLabel} Workspace`}
      description={
        expectedRole === "OWNER"
          ? "Manage staff, yard inventory, sales, and all yard activity."
          : expectedRole === "YARD_MANAGER"
            ? "Add and update vehicle listings, record sales, and share this yard's marketplace."
            : "Record vehicle sales and review completed sales for this yard."
      }
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4">
        <div>
          <p className="text-sm font-semibold">
            {currentRole
              ? `Authenticated workspace · ${expectedRole}`
              : "Load your assigned yard workspace"}
          </p>
          <p className="text-xs text-muted-foreground">
            Workspace permissions come from your linked, active worker account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOwnerDashboard()}
          disabled={loadingDashboard}
          className="h-10 rounded-lg border bg-background px-4 text-sm font-semibold disabled:opacity-50"
        >
          {loadingDashboard
            ? "Loading…"
            : liveDashboard
              ? "Refresh workspace"
              : "Load workspace"}
        </button>
        {expectedRole === "YARD_MANAGER" && liveDashboard && (
          <YardQrCodeButton
            yardName={liveDashboard.yardName}
            slug={liveDashboard.yardSlug}
          />
        )}
      </div>

      {currentRole === expectedRole && liveDashboard ? (
        <section>
          <div className="mb-5 flex gap-2 border-b">
            {expectedRole === "OWNER" && (
              <>
                <button
                  type="button"
                  onClick={() => setSection("overview")}
                  className={`border-b-2 px-3 py-2 text-sm font-semibold ${section === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Owner Overview
                </button>
                <button
                  type="button"
                  onClick={() => setSection("staff")}
                  className={`border-b-2 px-3 py-2 text-sm font-semibold ${section === "staff" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Manage Staff
                </button>
              </>
            )}
            {expectedRole !== "SALESPERSON" && (
              <button
                type="button"
                onClick={() => setSection("inventory")}
                className={`border-b-2 px-3 py-2 text-sm font-semibold ${section === "inventory" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              >
                Vehicle Inventory
              </button>
            )}
            <button
              type="button"
              onClick={() => setSection("sales")}
              className={`border-b-2 px-3 py-2 text-sm font-semibold ${section === "sales" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
            >
              Completed Sales
            </button>
          </div>
          {expectedRole === "OWNER" && section === "overview" ? (
            <OwnerOverview
              liveCars={liveDashboard?.cars ?? null}
              liveLogs={liveDashboard?.logs ?? null}
              loading={loadingDashboard}
              onLoadLiveData={() => void loadOwnerDashboard()}
            />
          ) : expectedRole === "OWNER" && section === "staff" ? (
            <StaffTable
              liveStaff={liveDashboard?.staff ?? null}
              loading={loadingDashboard}
              canManageStaff={currentRole === "OWNER"}
              creatingWorker={creatingWorker}
              onCreateWorker={(event) => void createLiveWorker(event)}
              onLoadLiveData={() => void loadOwnerDashboard()}
              onDeactivateLiveWorker={(id) => void deactivateLiveWorker(id)}
              onResetPassword={resetStaffPassword}
            />
          ) : section === "inventory" && expectedRole !== "SALESPERSON" ? (
            <InventoryManagement
              dashboard={liveDashboard}
              onAddVehicle={() => setCostingOpen(true)}
              onSaved={() => void loadOwnerDashboard()}
            />
          ) : (
            <SalesManagement
              dashboard={liveDashboard}
              onSaved={() => void loadOwnerDashboard()}
            />
          )}
          <CostingDialog
            open={costingOpen}
            onOpenChange={setCostingOpen}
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
    </PortalShell>
  );
}

function InventoryManagement({
  dashboard,
  onAddVehicle,
  onSaved,
}: {
  dashboard: Awaited<ReturnType<typeof getDealerDashboard>>;
  onAddVehicle: () => void;
  onSaved: () => void;
}) {
  const [editingVehicle, setEditingVehicle] = useState<
    (typeof dashboard.cars)[number] | null
  >(null);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Vehicle inventory</h2>
          <p className="text-sm text-muted-foreground">
            Add vehicles and update their prices and import details.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddVehicle}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Add vehicle
        </button>
      </div>
      <div className="grid gap-4 xl:grid-cols-4">
        {pipeline.map((column) => {
          const vehicles = dashboard.cars.filter(
            (vehicle) => vehicle.status_badge === column.status,
          );
          return (
            <section
              key={column.status}
              className="min-w-0 rounded-2xl border bg-muted/50 p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <h3 className="text-sm font-semibold">{column.label}</h3>
                <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                  {vehicles.length}
                </span>
              </div>
              <div className="space-y-3">
                {vehicles.map((vehicle) => (
                  <article
                    key={vehicle.id}
                    className="rounded-xl border bg-card p-3 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold">
                          {vehicle.year} {vehicle.brand} {vehicle.model}
                        </h4>
                        <p className="mt-2 text-sm font-bold text-primary">
                          {formatKsh(Number(vehicle.selling_price))}
                        </p>
                        {vehicle.chassis_number && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Chassis: {vehicle.chassis_number}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingVehicle(vehicle)}
                        className="shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                      >
                        Edit
                      </button>
                    </div>
                  </article>
                ))}
                {vehicles.length === 0 && (
                  <div className="rounded-xl border border-dashed bg-card/60 px-3 py-6 text-center text-xs text-muted-foreground">
                    No vehicles at this stage
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {editingVehicle && (
        <EditVehicleDialog
          key={editingVehicle.id}
          vehicle={editingVehicle}
          onOpenChange={(open) => {
            if (!open) setEditingVehicle(null);
          }}
          onSaved={() => {
            setEditingVehicle(null);
            onSaved();
          }}
        />
      )}
    </section>
  );
}

function EditVehicleDialog({
  vehicle,
  onOpenChange,
  onSaved,
}: {
  vehicle: Awaited<ReturnType<typeof getDealerDashboard>>["cars"][number];
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const saveCar = useServerFn(updateDealerCar);
  const deleteImageUploads = useServerFn(deleteVehicleImageUploads);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState(vehicle.images);
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let uploadedImages: string[] = [];
    setBusy(true);
    try {
      const statusBadge = pipeline.find(
        (stage) => stage.status === form.get("statusBadge"),
      )?.status;
      if (!statusBadge) throw new Error("Choose a valid inventory status.");
      uploadedImages = await uploadVehicleImages(imageFiles);
      const nextImages = [...images, ...uploadedImages];
      await saveCar({
        data: {
          carId: vehicle.id,
          brand: String(form.get("brand")),
          model: String(form.get("model")),
          year: Number(form.get("year")),
          sellingPrice: Number(form.get("sellingPrice")),
          chassisNumber: String(form.get("chassisNumber") || "") || null,
          statusBadge,
          mileageKm: Number(form.get("mileageKm")),
          engineCc: Number(form.get("engineCc")) || null,
          transmission: String(form.get("transmission")),
          fuel: String(form.get("fuel")),
          color: String(form.get("color") || "") || null,
          bodyType: String(form.get("bodyType") || "") || null,
          drive: String(form.get("drive") || "") || null,
          bookingDepositKsh: Number(form.get("bookingDepositKsh")),
          etaDate: String(form.get("etaDate") || "") || null,
          images: nextImages,
          description: String(form.get("description") || "") || null,
          cifPurchasePrice: Number(form.get("cifPurchasePrice")),
          kraImportDuty: Number(form.get("kraImportDuty")),
          portClearanceFees: Number(form.get("portClearanceFees")),
          flatbedTransport: Number(form.get("flatbedTransport")),
          brokerWholesalePrice: Number(form.get("brokerWholesalePrice")),
          brokerCommissionRatePercent: Number(
            form.get("brokerCommissionRatePercent"),
          ),
          sourceCountry: String(form.get("sourceCountry") || "") || null,
          sourceSeller: String(form.get("sourceSeller") || "") || null,
          titleStatus: String(form.get("titleStatus") || "") || null,
          logbookNumber: String(form.get("logbookNumber") || "") || null,
          importEntryNumber:
            String(form.get("importEntryNumber") || "") || null,
          conditionGrade: String(form.get("conditionGrade") || "") || null,
          accidentHistory: String(form.get("accidentHistory") || "") || null,
          serviceHistory: String(form.get("serviceHistory") || "") || null,
          inspectionNotes: String(form.get("inspectionNotes") || "") || null,
        },
      });
      uploadedImages = [];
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
      console.error("Could not update vehicle details", error);
      toast.error(
        error instanceof Error ? error.message : "Could not update vehicle.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit vehicle details</DialogTitle>
          <DialogDescription>
            Update the listing details for {vehicle.year} {vehicle.brand}{" "}
            {vehicle.model}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <h3 className="text-sm font-semibold">
            Basic vehicle identification &amp; specs
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
              Brand
              <input
                name="brand"
                defaultValue={vehicle.brand}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Model
              <input
                name="model"
                defaultValue={vehicle.model}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Year
              <input
                name="year"
                type="number"
                min="1900"
                max="2100"
                defaultValue={vehicle.year}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Mileage (km)
              <input
                name="mileageKm"
                type="number"
                min="0"
                defaultValue={vehicle.mileage_km}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Engine (cc)
              <input
                name="engineCc"
                type="number"
                min="1"
                defaultValue={vehicle.engine_cc ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Transmission
              <input
                name="transmission"
                defaultValue={vehicle.transmission}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Fuel
              <input
                name="fuel"
                defaultValue={vehicle.fuel}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Color
              <input
                name="color"
                defaultValue={vehicle.color ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Body type
              <input
                name="bodyType"
                defaultValue={vehicle.body_type ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Drive
              <input
                name="drive"
                defaultValue={vehicle.drive ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
              Chassis number
              <input
                name="chassisNumber"
                defaultValue={vehicle.chassis_number ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Selling price (KSh)
              <input
                name="sellingPrice"
                type="number"
                min="1"
                defaultValue={vehicle.selling_price}
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
          </div>
          <h3 className="text-sm font-semibold">
            Financial &amp; pricing data
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [
                "cifPurchasePrice",
                "CIF purchase price (KSh)",
                vehicle.cif_purchase_price,
              ],
              [
                "kraImportDuty",
                "KRA import duty (KSh)",
                vehicle.kra_import_duty,
              ],
              [
                "portClearanceFees",
                "Port clearance fees (KSh)",
                vehicle.port_clearance_fees,
              ],
              [
                "flatbedTransport",
                "Local transport (KSh)",
                vehicle.flatbed_transport,
              ],
              [
                "brokerWholesalePrice",
                "Broker wholesale price (KSh)",
                vehicle.broker_wholesale_price,
              ],
              [
                "brokerCommissionRatePercent",
                "Broker commission (%)",
                vehicle.broker_commission_rate_percent,
              ],
              [
                "bookingDepositKsh",
                "Booking deposit (KSh)",
                vehicle.booking_deposit_ksh,
              ],
            ].map(([name, label, value]) => (
              <label
                key={String(name)}
                className="space-y-1.5 text-sm font-medium"
              >
                {String(label)}
                <input
                  name={String(name)}
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={String(value)}
                  required
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
            ))}
          </div>
          <h3 className="text-sm font-semibold">
            Legal, title &amp; source documentation
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["sourceCountry", "Source country", vehicle.source_country],
              [
                "sourceSeller",
                "Source seller / auction",
                vehicle.source_seller,
              ],
              ["titleStatus", "Title status", vehicle.title_status],
              ["logbookNumber", "Logbook number", vehicle.logbook_number],
              [
                "importEntryNumber",
                "Import entry number",
                vehicle.import_entry_number,
              ],
            ].map(([name, label, value]) => (
              <label
                key={String(name)}
                className="space-y-1.5 text-sm font-medium"
              >
                {String(label)}
                <input
                  name={String(name)}
                  defaultValue={String(value ?? "")}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
            ))}
            <label className="space-y-1.5 text-sm font-medium">
              ETA date
              <input
                name="etaDate"
                type="date"
                defaultValue={vehicle.eta_date ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
          </div>
          <h3 className="text-sm font-semibold">Condition &amp; media</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
              Condition grade
              <input
                name="conditionGrade"
                defaultValue={vehicle.condition_grade ?? ""}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Accident history
              <textarea
                name="accidentHistory"
                defaultValue={vehicle.accident_history ?? ""}
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Service history
              <textarea
                name="serviceHistory"
                defaultValue={vehicle.service_history ?? ""}
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Inspection notes
              <textarea
                name="inspectionNotes"
                defaultValue={vehicle.inspection_notes ?? ""}
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
              Listing description
              <textarea
                name="description"
                defaultValue={vehicle.description ?? ""}
                maxLength={2000}
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <div className="space-y-2 text-sm font-medium sm:col-span-2">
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
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  const selected = Array.from(event.currentTarget.files ?? []);
                  const invalidFile = selected.find(
                    (file) =>
                      !isVehicleImageContentType(file.type) ||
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
                  else setImageFiles((current) => [...current, ...selected]);
                  event.currentTarget.value = "";
                }}
                className="block w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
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
          </div>
          <h3 className="text-sm font-semibold">Inventory status</h3>
          <label className="space-y-1.5 text-sm font-medium">
            Inventory status
            <select
              name="statusBadge"
              defaultValue={vehicle.status_badge}
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              {pipeline.map((stage) => (
                <option key={stage.status} value={stage.status}>
                  {stage.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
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
  const [busy, setBusy] = useState(false);
  const availableCars = dashboard.cars;
  const activeBrokers = dashboard.staff.filter(
    (worker) => worker.workspace_role === "BROKER" && worker.is_active,
  );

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
          finalSalePrice: Number(form.get("finalSalePrice")),
        },
      });
      toast.success(
        `Completed sale recorded. Broker commission: ${formatKsh(result.commissionAmountKsh)}.`,
      );
      formElement.reset();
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
      <form
        onSubmit={(event) => void submitSale(event)}
        className="max-w-3xl rounded-2xl border bg-card p-5 shadow-sm"
      >
        <h2 className="text-xl font-semibold">Record a completed sale</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The database snapshots the vehicle&apos;s configured commission rate
          and calculates commission from the final sale price.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm font-medium">
            Vehicle
            <select
              name="carId"
              required
              disabled={availableCars.length === 0}
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal disabled:opacity-50"
            >
              {availableCars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.year} {car.brand} {car.model}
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
        </div>
        <button
          type="submit"
          disabled={busy || availableCars.length === 0}
          className="mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {busy ? "Recording…" : "Record completed sale"}
        </button>
        {availableCars.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            No unsold vehicles are available to record.
          </p>
        )}
      </form>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="text-xl font-semibold">Completed sales</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3 font-semibold">Vehicle</th>
                <th className="px-3 py-3 font-semibold">Sale price</th>
                <th className="px-3 py-3 font-semibold">Broker</th>
                <th className="px-3 py-3 font-semibold">Rate</th>
                <th className="px-3 py-3 font-semibold">Commission</th>
                <th className="px-3 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {dashboard.sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="px-3 py-4 font-medium">
                    {sale.year} {sale.brand} {sale.model}
                  </td>
                  <td className="px-3 py-4">
                    {formatKsh(Number(sale.final_sale_price))}
                  </td>
                  <td className="px-3 py-4">{sale.broker_name ?? "—"}</td>
                  <td className="px-3 py-4">
                    {Number(sale.commission_rate_percent)}%
                  </td>
                  <td className="px-3 py-4 font-semibold text-primary">
                    {formatKsh(Number(sale.commission_amount))}
                  </td>
                  <td className="px-3 py-4">
                    {new Date(sale.sold_at).toLocaleDateString("en-KE")}
                  </td>
                </tr>
              ))}
              {dashboard.sales.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-muted-foreground"
                  >
                    No completed sales have been recorded for this yard.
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

function OwnerOverview({
  liveCars,
  liveLogs,
  loading,
  onLoadLiveData,
}: {
  liveCars: Awaited<ReturnType<typeof getDealerDashboard>>["cars"] | null;
  liveLogs: Awaited<ReturnType<typeof getDealerDashboard>>["logs"] | null;
  loading: boolean;
  onLoadLiveData: () => void;
}) {
  const inventoryValue =
    liveCars?.reduce((total, car) => total + Number(car.selling_price), 0) ?? 0;
  const statuses = [
    { key: "PURCHASED", label: "Purchased (Japan)" },
    { key: "ON_OCEAN", label: "On the Ocean" },
    { key: "PORT_CLEARING", label: "Port Clearing" },
    { key: "IN_YARD", label: "In Yard" },
  ] as const;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Yard listed inventory value"
          value={liveCars ? formatKsh(inventoryValue) : "—"}
          detail="Current asking prices for this yard"
        />
        <MetricCard
          label="Vehicles in yard fleet"
          value={liveCars ? String(liveCars.length) : "—"}
          detail="Load live data to view"
        />
        <MetricCard
          label="Audit entries shown"
          value={liveLogs ? String(liveLogs.length) : "—"}
          detail={
            liveLogs ? "Live immutable records" : "Load live data to view"
          }
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Fleet pipeline</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {liveCars
              ? "Live vehicle counts by import stage"
              : "Load live data to view this yard's fleet"}
          </p>
          <div className="mt-4 space-y-3">
            {statuses.map((status) => {
              const count =
                liveCars?.filter((car) => car.status_badge === status.key)
                  .length ?? 0;
              return (
                <div
                  key={status.key}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                >
                  <span>{status.label}</span>
                  <span className="font-semibold">
                    {liveCars ? count : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <AuditTable
          logs={liveLogs}
          loading={loading}
          onLoadLiveData={onLoadLiveData}
        />
      </section>
    </div>
  );
}

function AuditTable({
  logs,
  loading,
  onLoadLiveData,
}: {
  logs: Awaited<ReturnType<typeof getDealerDashboard>>["logs"] | null;
  loading: boolean;
  onLoadLiveData: () => void;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">System Audit Logs</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {logs ? "Live immutable audit records" : "Live records not loaded"}
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadLiveData}
          disabled={loading}
          className="shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50"
        >
          {loading ? "Loading…" : logs ? "Refresh" : "Load live"}
        </button>
      </div>
      <div className="mt-4 space-y-3">
        {logs ? (
          logs.map((log) => (
            <article key={log.id} className="rounded-xl border p-3">
              <div className="flex flex-wrap justify-between gap-1 text-xs text-muted-foreground">
                <span>{new Date(log.timestamp).toLocaleString("en-KE")}</span>
                <span>{log.worker_email}</span>
              </div>
              <p className="mt-2 text-sm font-medium">{log.action_performed}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                Record: {log.record_id}
              </p>
            </article>
          ))
        ) : (
          <p className="py-3 text-sm text-muted-foreground">
            Load live audit records to view this yard's activity.
          </p>
        )}
        {logs?.length === 0 && (
          <p className="py-3 text-sm text-muted-foreground">
            No audit entries recorded for this yard.
          </p>
        )}
      </div>
    </section>
  );
}

function StaffTable({
  liveStaff,
  loading,
  canManageStaff,
  creatingWorker,
  onCreateWorker,
  onLoadLiveData,
  onDeactivateLiveWorker,
  onResetPassword,
}: {
  liveStaff: Awaited<ReturnType<typeof getDealerDashboard>>["staff"] | null;
  loading: boolean;
  canManageStaff: boolean;
  creatingWorker: boolean;
  onCreateWorker: (event: FormEvent<HTMLFormElement>) => void;
  onLoadLiveData: () => void;
  onDeactivateLiveWorker: (id: string) => void;
  onResetPassword: (id: string, temporaryPassword: string) => Promise<void>;
}) {
  const [resetTarget, setResetTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetting, setResetting] = useState(false);
  const staffRows = liveStaff
    ? liveStaff.map((staff) => ({
        id: staff.id,
        name: staff.full_name,
        email: staff.email,
        role: staff.workspace_role,
        is_active: staff.is_active,
        loginStatus: staff.login_status,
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

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Manage Staff</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {liveStaff
            ? "The owner controls staff access and creates broker and salesperson accounts."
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
            Staff sign-in email
            <input
              name="workerEmail"
              type="email"
              required
              maxLength={254}
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Role
            <select
              name="workspaceRole"
              required
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            >
              <option value="YARD_MANAGER">Yard manager</option>
              <option value="SALESPERSON">Salesperson</option>
              <option value="BROKER">Broker</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Temporary password (optional)
            <input
              name="temporaryPassword"
              type="text"
              autoComplete="off"
              minLength={8}
              maxLength={128}
              placeholder="Leave blank to use Google sign-in"
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={creatingWorker}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {creatingWorker ? "Adding…" : "Add staff account"}
          </button>
        </form>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-3 font-semibold">Name</th>
              <th className="px-3 py-3 font-semibold">Email</th>
              <th className="px-3 py-3 font-semibold">Role</th>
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
                  <td className="px-3 py-4">{staff.email}</td>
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
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${inactive ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
                    >
                      {inactive ? "Deactivated" : "Active"}
                    </span>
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
                      <button
                        type="button"
                        disabled={owner || inactive}
                        onClick={() => onDeactivateLiveWorker(staff.id)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {inactive ? "Deactivated" : "Deactivate Account"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {liveStaff?.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-sm text-muted-foreground"
                >
                  No workers are registered for this yard.
                </td>
              </tr>
            )}
            {liveStaff === null && (
              <tr>
                <td
                  colSpan={6}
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
    </section>
  );
}

function CostingDialog({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const saveCar = useServerFn(createCarWithImportCosts);
  const deleteImageUploads = useServerFn(deleteVehicleImageUploads);
  const [busy, setBusy] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [costs, setCosts] = useState({
    cif: 0,
    duty: 0,
    port: 0,
    transport: 0,
  });
  const [tradeTerms, setTradeTerms] = useState({
    wholesalePrice: "",
    commissionRate: "",
  });
  const total = costs.cif + costs.duty + costs.port + costs.transport;

  function updateCost(key: keyof typeof costs, value: string) {
    setCosts((current) => ({ ...current, [key]: Number(value) || 0 }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    let images: string[] = [];
    try {
      images = await uploadVehicleImages(imageFiles);

      const result = await saveCar({
        data: {
          brand: String(form.get("brand")),
          model: String(form.get("model")),
          year: Number(form.get("year")),
          mileageKm: Number(form.get("mileageKm")),
          engineCc: Number(form.get("engineCc")) || null,
          transmission: String(form.get("transmission")),
          fuel: String(form.get("fuel")),
          color: String(form.get("color") || "") || null,
          bodyType: String(form.get("bodyType") || "") || null,
          drive: String(form.get("drive") || "") || null,
          sellingPrice: Number(form.get("sellingPrice")),
          bookingDepositKsh: Number(form.get("bookingDepositKsh")),
          statusBadge: "PURCHASED",
          chassisNumber: String(form.get("chassisNumber") || "") || null,
          etaDate: String(form.get("etaDate") || "") || null,
          description: String(form.get("description") || "") || null,
          sourceCountry: String(form.get("sourceCountry") || "") || null,
          sourceSeller: String(form.get("sourceSeller") || "") || null,
          titleStatus: String(form.get("titleStatus") || "") || null,
          logbookNumber: String(form.get("logbookNumber") || "") || null,
          importEntryNumber:
            String(form.get("importEntryNumber") || "") || null,
          conditionGrade: String(form.get("conditionGrade") || "") || null,
          accidentHistory: String(form.get("accidentHistory") || "") || null,
          serviceHistory: String(form.get("serviceHistory") || "") || null,
          inspectionNotes: String(form.get("inspectionNotes") || "") || null,
          cifPurchasePrice: costs.cif,
          kraImportDuty: costs.duty,
          portClearanceFees: costs.port,
          flatbedTransport: costs.transport,
          brokerWholesalePrice: Number(tradeTerms.wholesalePrice),
          brokerCommissionRatePercent: Number(tradeTerms.commissionRate),
          images,
        },
      });
      images = [];
      formElement.reset();
      setImageFiles([]);
      toast.success(
        `Vehicle saved. Total true cost: ${formatKsh(result.totalTrueCostKsh)}.`,
      );
      onOpenChange(false);
      onSaved();
    } catch (error) {
      const orphanedIds = images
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
      console.error("Could not save vehicle sourcing and import costs", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save vehicle. Sign in as an authorized dealer manager.",
      );
    } finally {
      setBusy(false);
    }
  }

  function addImageFiles(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    const invalidFile = selected.find(
      (file) =>
        !isVehicleImageContentType(file.type) ||
        file.size > VEHICLE_IMAGE_MAX_BYTES,
    );
    if (invalidFile) {
      toast.error(
        `${invalidFile.name} must be a JPEG, PNG, or WebP image no larger than 10 MB.`,
      );
      return;
    }
    if (imageFiles.length + selected.length > VEHICLE_IMAGE_MAX_COUNT) {
      toast.error("Add up to 12 vehicle images.");
      return;
    }
    setImageFiles((current) => [...current, ...selected]);
  }

  const costInputs = [
    { key: "cif" as const, label: "CIF Price (KSh)" },
    { key: "duty" as const, label: "KRA Duty (KSh)" },
    { key: "port" as const, label: "Port Fees (KSh)" },
    { key: "transport" as const, label: "Local Transport (KSh)" },
  ];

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
        <form onSubmit={submit} className="space-y-5">
          <h3 className="text-sm font-semibold">
            Basic vehicle identification &amp; specs
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              Brand
              <input
                name="brand"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Model
              <input
                name="model"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Year
              <input
                name="year"
                type="number"
                min="1900"
                max="2100"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Mileage (km)
              <input
                name="mileageKm"
                type="number"
                min="0"
                defaultValue="0"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Engine (cc)
              <input
                name="engineCc"
                type="number"
                min="1"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Transmission
              <input
                name="transmission"
                defaultValue="Automatic"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Fuel
              <input
                name="fuel"
                defaultValue="Petrol"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Color
              <input
                name="color"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Body type
              <input
                name="bodyType"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Drive
              <input
                name="drive"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Selling price (KSh)
              <input
                name="sellingPrice"
                type="number"
                min="1"
                required
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium sm:col-span-2">
              Chassis number
              <input
                name="chassisNumber"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              ETA date
              <input
                name="etaDate"
                type="date"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <h3 className="text-sm font-semibold sm:col-span-2">
              Legal, title &amp; source documentation
            </h3>
            {[
              ["sourceCountry", "Source country"],
              ["sourceSeller", "Source seller / auction"],
              ["titleStatus", "Title status"],
              ["logbookNumber", "Logbook number"],
              ["importEntryNumber", "Import entry number"],
            ].map(([name, label]) => (
              <label key={name} className="space-y-1 text-sm font-medium">
                {label}
                <input
                  name={name}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
            ))}
            <h3 className="text-sm font-semibold sm:col-span-2">
              Condition &amp; media
            </h3>
            <label className="space-y-1 text-sm font-medium">
              Condition grade
              <input
                name="conditionGrade"
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Accident history
              <textarea
                name="accidentHistory"
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Service history
              <textarea
                name="serviceHistory"
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Inspection notes
              <textarea
                name="inspectionNotes"
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium sm:col-span-2">
              Listing description
              <textarea
                name="description"
                maxLength={2000}
                className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium sm:col-span-2">
              Vehicle images
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  addImageFiles(event.currentTarget.files);
                  event.currentTarget.value = "";
                }}
                className="block w-full rounded-lg border bg-background px-3 py-2 font-normal file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
              />
              <span className="block text-xs font-normal text-muted-foreground">
                JPEG, PNG, or WebP · up to 10 MB each · maximum 12 images
              </span>
            </label>
            {imageFiles.length > 0 && (
              <ul className="space-y-2 sm:col-span-2">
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
                          current.filter((_, fileIndex) => fileIndex !== index),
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
          <div className="grid gap-3 sm:grid-cols-2">
            {costInputs.map(({ key, label }) => (
              <label key={key} className="space-y-1 text-sm font-medium">
                {label}
                <input
                  name={
                    key === "cif"
                      ? "cifPurchasePrice"
                      : key === "duty"
                        ? "kraImportDuty"
                        : key === "port"
                          ? "portClearanceFees"
                          : "flatbedTransport"
                  }
                  type="number"
                  min="0"
                  value={costs[key] || ""}
                  onChange={(event) => updateCost(key, event.target.value)}
                  className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
                />
              </label>
            ))}
          </div>
          <h3 className="text-sm font-semibold">
            Financial &amp; pricing data
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              Broker wholesale price (KSh)
              <input
                type="number"
                min="0"
                step="1"
                required
                value={tradeTerms.wholesalePrice}
                onChange={(event) =>
                  setTradeTerms((current) => ({
                    ...current,
                    wholesalePrice: event.target.value,
                  }))
                }
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Broker commission rate (%)
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                required
                value={tradeTerms.commissionRate}
                onChange={(event) =>
                  setTradeTerms((current) => ({
                    ...current,
                    commissionRate: event.target.value,
                  }))
                }
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
          </div>
          <div className="rounded-xl bg-muted p-4">
            <p className="text-sm font-medium text-muted-foreground">
              Total True Cost
            </p>
            <p className="mt-1 text-2xl font-bold text-primary">
              {formatKsh(total)}
            </p>
          </div>
          <label className="block space-y-1 text-sm font-medium">
            Booking deposit (KSh)
            <input
              name="bookingDepositKsh"
              type="number"
              min="0"
              defaultValue="100000"
              required
              className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save vehicle and costs"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
