import { useState, type ReactNode } from "react";
import type { getDealerDashboard } from "@/lib/railway-admin.functions";
import { formatKsh } from "@/lib/format";
import { PurchaseSourceField } from "@/components/PurchaseSourceField";
import {
  Field,
  MoneyInput,
  OptionSelect,
  inputClass,
} from "@/components/VehicleFormControls";

type Dashboard = Awaited<ReturnType<typeof getDealerDashboard>>;
export type DealerVehicle = Dashboard["cars"][number];
export type DealerStage = Dashboard["stages"][number];

const TRANSMISSIONS = ["Automatic", "Manual", "CVT", "Semi-automatic"] as const;
const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric", "LPG"] as const;
const BODY_TYPES = [
  "SUV",
  "Sedan",
  "Hatchback",
  "Station wagon",
  "Pickup",
  "Van",
  "Minibus",
  "Coupe",
  "Convertible",
] as const;
const DRIVES = ["2WD", "4WD", "AWD", "FWD", "RWD"] as const;
const TITLE_STATUSES = [
  "Clean",
  "Pending transfer",
  "Foreign title",
  "Rebuilt",
  "Salvage",
] as const;
const CONDITION_GRADES = [
  "Grade 5",
  "Grade 4.5",
  "Grade 4",
  "Grade 3.5",
  "Grade 3",
  "Excellent",
  "Good",
  "Fair",
  "Poor",
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/** Shared by the Add vehicle and Edit vehicle dialogs so both stay identical. */
export function VehicleFormFields({
  vehicle,
  stages,
  mediaSlot,
  allowVideoUrl = false,
}: {
  vehicle?: DealerVehicle;
  stages: DealerStage[];
  mediaSlot: ReactNode;
  allowVideoUrl?: boolean;
}) {
  const initial = (value: string | null | undefined) =>
    vehicle ? (value ?? "") : "";
  const [costs, setCosts] = useState({
    cif: initial(vehicle?.cif_purchase_price),
    duty: initial(vehicle?.kra_import_duty),
    port: initial(vehicle?.port_clearance_fees),
    transport: initial(vehicle?.flatbed_transport),
  });
  const [sellingPrice, setSellingPrice] = useState(
    initial(vehicle?.selling_price),
  );
  const [wholesalePrice, setWholesalePrice] = useState(
    initial(vehicle?.broker_wholesale_price),
  );
  const totalCost =
    Number(costs.cif) +
    Number(costs.duty) +
    Number(costs.port) +
    Number(costs.transport);
  const margin = Number(sellingPrice) - totalCost;
  const showMargin = Number(sellingPrice) > 0 && totalCost > 0;
  const wholesaleExceedsRetail =
    Number(wholesalePrice) > 0 && Number(wholesalePrice) > Number(sellingPrice);

  return (
    <>
      <Section title="Basic vehicle identification & specs">
        <Field label="Brand">
          <input
            name="brand"
            defaultValue={vehicle?.brand}
            required
            className={inputClass}
          />
        </Field>
        <Field label="Model">
          <input
            name="model"
            defaultValue={vehicle?.model}
            required
            className={inputClass}
          />
        </Field>
        <Field label="Year">
          <input
            name="year"
            type="number"
            min="1900"
            max="2100"
            defaultValue={vehicle?.year}
            required
            className={inputClass}
          />
        </Field>
        <Field label="Mileage (km)">
          <MoneyInput
            name="mileageKm"
            defaultValue={vehicle ? String(vehicle.mileage_km) : "0"}
            required
          />
        </Field>
        <Field label="Engine (cc)">
          <MoneyInput
            name="engineCc"
            defaultValue={vehicle?.engine_cc ? String(vehicle.engine_cc) : ""}
          />
        </Field>
        <Field label="Transmission">
          <OptionSelect
            name="transmission"
            options={TRANSMISSIONS}
            defaultValue={vehicle?.transmission ?? "Automatic"}
            required
          />
        </Field>
        <Field label="Fuel">
          <OptionSelect
            name="fuel"
            options={FUELS}
            defaultValue={vehicle?.fuel ?? "Petrol"}
            required
          />
        </Field>
        <Field label="Body type">
          <OptionSelect
            name="bodyType"
            options={BODY_TYPES}
            defaultValue={vehicle?.body_type}
          />
        </Field>
        <Field label="Drive">
          <OptionSelect
            name="drive"
            options={DRIVES}
            defaultValue={vehicle?.drive}
          />
        </Field>
        <Field label="Color">
          <input
            name="color"
            defaultValue={vehicle?.color ?? ""}
            className={inputClass}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:col-span-2">
          <div className="space-y-1.5 text-sm font-medium">
            <label htmlFor="chassisNumber">Chassis number</label>
            <input
              id="chassisNumber"
              name="chassisNumber"
              defaultValue={vehicle?.chassis_number ?? ""}
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5 text-sm font-medium">
            <label htmlFor="registrationNumber">Registration number</label>
            <input
              id="registrationNumber"
              name="registrationNumber"
              maxLength={40}
              defaultValue={vehicle?.registration_number ?? ""}
              className={inputClass}
            />
          </div>
        </div>
      </Section>

      <Section title="Stage & yard location">
        <Field label="Inventory stage">
          <select
            name="stageId"
            defaultValue={vehicle?.stage_id ?? stages[0]?.id}
            required
            className={inputClass}
          >
            {stages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Parking bay / row"
          hint="Where it is parked in the yard, e.g. Row B - Spot 4"
        >
          <input
            name="bayLocation"
            maxLength={60}
            defaultValue={vehicle?.bay_location ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="ETA date">
          <input
            name="etaDate"
            type="date"
            defaultValue={vehicle?.eta_date ?? ""}
            className={inputClass}
          />
        </Field>
      </Section>

      <Section title="Financial & pricing data">
        <p className="text-xs text-muted-foreground sm:col-span-2">
          Costs can be left blank while the car is still in transit and filled
          in once they are known.
        </p>
        <Field label="CIF purchase price (KSh)">
          <MoneyInput
            name="cifPurchasePrice"
            value={costs.cif}
            onValueChange={(cif) => setCosts((c) => ({ ...c, cif }))}
          />
        </Field>
        <Field label="KRA import duty (KSh)">
          <MoneyInput
            name="kraImportDuty"
            value={costs.duty}
            onValueChange={(duty) => setCosts((c) => ({ ...c, duty }))}
          />
        </Field>
        <Field label="Port clearance fees (KSh)">
          <MoneyInput
            name="portClearanceFees"
            value={costs.port}
            onValueChange={(port) => setCosts((c) => ({ ...c, port }))}
          />
        </Field>
        <Field label="Local transport (KSh)">
          <MoneyInput
            name="flatbedTransport"
            value={costs.transport}
            onValueChange={(transport) =>
              setCosts((c) => ({ ...c, transport }))
            }
          />
        </Field>
        <div className="rounded-xl bg-muted p-4">
          <p className="text-sm font-medium text-muted-foreground">
            Total true cost
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {formatKsh(totalCost)}
          </p>
        </div>
        <div className="space-y-2">
          <Field label="Selling price (KSh)">
            <MoneyInput
              name="sellingPrice"
              value={sellingPrice}
              onValueChange={setSellingPrice}
              required
            />
          </Field>
          {showMargin && (
            <p
              className={`text-xs font-medium ${margin < 0 ? "text-destructive" : "text-muted-foreground"}`}
            >
              {margin < 0 ? "Loss" : "Margin"} vs. true cost:{" "}
              {formatKsh(Math.abs(margin))} (
              {((margin / Number(sellingPrice)) * 100).toFixed(1)}%)
            </p>
          )}
        </div>
        <Field
          label="Broker wholesale price (KSh)"
          hint="Brokers only see this car once a wholesale price is set."
        >
          <MoneyInput
            name="brokerWholesalePrice"
            value={wholesalePrice}
            onValueChange={setWholesalePrice}
          />
        </Field>
        {wholesaleExceedsRetail && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive sm:col-span-2"
          >
            Wholesale price cannot exceed the retail listing price.
          </p>
        )}
        <Field label="Broker commission rate (%)">
          <input
            name="brokerCommissionRatePercent"
            type="number"
            min="0"
            max="100"
            step="0.01"
            defaultValue={initial(vehicle?.broker_commission_rate_percent)}
            className={inputClass}
          />
        </Field>
        <Field label="Booking deposit (KSh)">
          <MoneyInput
            name="bookingDepositKsh"
            defaultValue={
              vehicle ? String(vehicle.booking_deposit_ksh) : "100000"
            }
            required
          />
        </Field>
      </Section>

      <Section title="Legal, title & source documentation">
        <PurchaseSourceField
          defaultValue={vehicle?.source_country}
          required={!vehicle}
          className="sm:col-span-2"
        />
        <Field label="Source seller / auction">
          <input
            name="sourceSeller"
            defaultValue={vehicle?.source_seller ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="Title status">
          <OptionSelect
            name="titleStatus"
            options={TITLE_STATUSES}
            defaultValue={vehicle?.title_status}
          />
        </Field>
        <Field label="Logbook number">
          <input
            name="logbookNumber"
            defaultValue={vehicle?.logbook_number ?? ""}
            className={inputClass}
          />
        </Field>
        <Field
          label="Logbook Copy (PDF / JPG / PNG)"
          hint={
            vehicle?.logbook_file_url
              ? "A copy is on file. Choose a new file to replace it."
              : "Private to this yard; maximum 10 MB."
          }
        >
          <input
            name="logbookFile"
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            className={inputClass}
          />
        </Field>
        <Field label="Import entry number">
          <input
            name="importEntryNumber"
            defaultValue={vehicle?.import_entry_number ?? ""}
            className={inputClass}
          />
        </Field>
      </Section>

      <Section title="Condition & media">
        {(allowVideoUrl || vehicle?.video_url) && (
          <Field
            label="External video link"
            hint="Paste a YouTube, TikTok, or Drive link to show on the public showroom."
            wide
          >
            <input
              name="videoUrl"
              type="url"
              maxLength={500}
              defaultValue={vehicle?.video_url ?? ""}
              readOnly={!allowVideoUrl}
              placeholder="https://..."
              className={inputClass}
            />
            {!allowVideoUrl && (
              <span className="block text-xs font-normal text-muted-foreground">
                Editing video links requires Pro Yard or Enterprise.
              </span>
            )}
          </Field>
        )}
        <Field label="Condition grade" wide>
          <OptionSelect
            name="conditionGrade"
            options={CONDITION_GRADES}
            defaultValue={vehicle?.condition_grade}
          />
        </Field>
        <Field label="Accident history">
          <textarea
            name="accidentHistory"
            defaultValue={vehicle?.accident_history ?? ""}
            className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
          />
        </Field>
        <Field label="Service history">
          <textarea
            name="serviceHistory"
            defaultValue={vehicle?.service_history ?? ""}
            className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
          />
        </Field>
        <Field label="Inspection notes">
          <textarea
            name="inspectionNotes"
            defaultValue={vehicle?.inspection_notes ?? ""}
            className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
          />
        </Field>
        <Field label="Listing description">
          <textarea
            name="description"
            maxLength={2000}
            defaultValue={vehicle?.description ?? ""}
            className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
          />
        </Field>
        <div className="sm:col-span-2">{mediaSlot}</div>
      </Section>
    </>
  );
}
