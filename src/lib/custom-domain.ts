export function normalizeCustomDomainHost(host: string): string | null {
  const trimmedHost = host.trim();
  if (!trimmedHost || /[\\/\s@?#]/.test(trimmedHost)) return null;

  try {
    const hostname = new URL(`http://${trimmedHost}`).hostname
      .toLowerCase()
      .replace(/\.$/, "");
    const normalized = hostname.startsWith("www.")
      ? hostname.slice(4)
      : hostname;
    return normalized || null;
  } catch {
    return null;
  }
}
