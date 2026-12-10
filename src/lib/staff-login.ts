export const STAFF_LOGIN_EMAIL_DOMAIN = "staff.vroomlink.co.ke";

export function resolveStaffLoginEmail(identifier: string): string {
  const normalized = identifier.trim().toLowerCase();
  return normalized.includes("@")
    ? normalized
    : `${normalized}@${STAFF_LOGIN_EMAIL_DOMAIN}`;
}

export function isKenyanPhoneNumber(phone: string): boolean {
  return /^(?:0[17]\d{8}|254[17]\d{8})$/.test(phone.trim());
}

export function toKenyanInternationalPhone(phone: string): string {
  const normalized = phone.trim();
  return normalized.startsWith("0")
    ? `254${normalized.slice(1)}`
    : normalized;
}
