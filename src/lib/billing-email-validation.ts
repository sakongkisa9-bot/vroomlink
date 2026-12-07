export function isValidPaystackEmail(value: string) {
  const email = value.trim();
  if (!email || /[^\x21-\x7e]/.test(email)) return false;

  const [local, domain, ...extra] = email.split("@");
  if (!local || !domain || extra.length > 0) return false;
  if (local.length > 64 || domain.length > 253) return false;

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  if (
    labels.some(
      (label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label),
    )
  )
    return false;

  const topLevelDomain = labels[labels.length - 1]!;
  if (!/^(?:[a-z]{2,}|xn--[a-z0-9-]{2,})$/i.test(topLevelDomain)) return false;
  return !["test", "local"].includes(topLevelDomain.toLowerCase());
}
