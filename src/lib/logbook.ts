export const LOGBOOK_MAX_BYTES = 10 * 1024 * 1024;
export const LOGBOOK_CONTENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

const LOGBOOK_URL_PREFIX = "/api/logbooks/";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function logbookFileIdFromUrl(url: string): string | null {
  if (!url.startsWith(LOGBOOK_URL_PREFIX)) return null;
  const id = url.slice(LOGBOOK_URL_PREFIX.length);
  return UUID_PATTERN.test(id) ? id : null;
}

export function isLogbookContentType(
  value: string,
): value is (typeof LOGBOOK_CONTENT_TYPES)[number] {
  return (LOGBOOK_CONTENT_TYPES as readonly string[]).includes(value);
}

export async function uploadLogbookFile(
  file: File,
  yardId: string,
): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("yardId", yardId);
  const response = await fetch("/api/logbooks", {
    method: "POST",
    body,
    credentials: "same-origin",
  });
  const payload = (await response.json().catch(() => null)) as {
    url?: string;
    error?: string;
  } | null;
  if (!response.ok || !payload?.url)
    throw new Error(payload?.error ?? "Could not upload the logbook.");
  return payload.url;
}

export async function deleteUnlinkedLogbookFile(url: string): Promise<void> {
  const id = logbookFileIdFromUrl(url);
  if (!id) return;
  const response = await fetch(`/api/logbooks/${id}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!response.ok && response.status !== 404) {
    const payload = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(payload?.error ?? "Could not clean up the logbook upload.");
  }
}
