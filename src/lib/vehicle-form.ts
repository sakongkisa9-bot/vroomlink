/** Reads every field rendered by VehicleFormFields into the server payload shape. */
const text = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim() || null;
const whole = (form: FormData, key: string) =>
  Number(String(form.get(key) ?? "").replace(/,/g, "")) || 0;

export function readVehicleForm(form: FormData) {
  const brokerCommissionRate = String(
    form.get("brokerCommissionRatePercent") ?? "",
  ).trim();
  return {
    brand: String(form.get("brand") ?? ""),
    model: String(form.get("model") ?? ""),
    year: Number(form.get("year")),
    mileageKm: whole(form, "mileageKm"),
    engineCc: whole(form, "engineCc") || null,
    transmission: String(form.get("transmission") ?? ""),
    fuel: String(form.get("fuel") ?? ""),
    color: text(form, "color"),
    bodyType: text(form, "bodyType"),
    drive: text(form, "drive"),
    chassisNumber: text(form, "chassisNumber"),
    registrationNumber: text(form, "registrationNumber"),
    stageId: String(form.get("stageId") ?? ""),
    bayLocation: text(form, "bayLocation"),
    etaDate: text(form, "etaDate"),
    videoUrl: text(form, "videoUrl"),
    sellingPrice: whole(form, "sellingPrice"),
    bookingDepositKsh: whole(form, "bookingDepositKsh"),
    brokerWholesalePrice: whole(form, "brokerWholesalePrice"),
    brokerCommissionRatePercent:
      brokerCommissionRate === "" ? null : Number(brokerCommissionRate),
    cifPurchasePrice: whole(form, "cifPurchasePrice"),
    kraImportDuty: whole(form, "kraImportDuty"),
    portClearanceFees: whole(form, "portClearanceFees"),
    flatbedTransport: whole(form, "flatbedTransport"),
    sourceCountry: text(form, "sourceCountry"),
    sourceSeller: text(form, "sourceSeller"),
    titleStatus: text(form, "titleStatus"),
    logbookNumber: text(form, "logbookNumber"),
    importEntryNumber: text(form, "importEntryNumber"),
    conditionGrade: text(form, "conditionGrade"),
    accidentHistory: text(form, "accidentHistory"),
    serviceHistory: text(form, "serviceHistory"),
    inspectionNotes: text(form, "inspectionNotes"),
    description: text(form, "description"),
  };
}
