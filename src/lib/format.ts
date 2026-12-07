export const formatKsh = (n: number) =>
  `KSh ${Math.round(n).toLocaleString("en-KE")}`;

export function formatKenyaWhatsAppNumber(rawPhone: string | null | undefined) {
  const digits = rawPhone?.replace(/[\s+-]/g, "") ?? "";
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  return null;
}
