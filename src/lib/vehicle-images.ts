export const VEHICLE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const VEHICLE_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const VEHICLE_IMAGE_MAX_COUNT = 12;
const VEHICLE_IMAGE_MAX_COMPRESSED_BYTES = 400 * 1024;
const VEHICLE_IMAGE_MAX_WIDTH = 1400;

const IMAGE_URL_PREFIX = "/api/vehicle-images/";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isVehicleImageContentType(
  value: string,
): value is (typeof VEHICLE_IMAGE_TYPES)[number] {
  return (VEHICLE_IMAGE_TYPES as readonly string[]).includes(value);
}

async function canvasBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
  if (!blob) throw new Error("Could not compress this vehicle photo.");
  return blob;
}

export async function compressVehicleImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`Could not read ${file.name} as an image.`);
  }

  try {
    let width = Math.min(bitmap.width, VEHICLE_IMAGE_MAX_WIDTH);
    let height = Math.round((bitmap.height * width) / bitmap.width);

    for (let resizeAttempt = 0; resizeAttempt < 10; resizeAttempt += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image compression is unavailable.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);

      for (const quality of [0.8, 0.7, 0.6, 0.5]) {
        const blob = await canvasBlob(canvas, quality);
        if (blob.size < VEHICLE_IMAGE_MAX_COMPRESSED_BYTES) {
          const name = `${file.name.replace(/\.[^.]+$/, "")}.jpg`;
          return new File([blob], name, {
            type: "image/jpeg",
            lastModified: file.lastModified,
          });
        }
      }

      width = Math.round(width * 0.85);
      height = Math.round(height * 0.85);
    }
  } finally {
    bitmap.close();
  }

  throw new Error(`${file.name} could not be compressed below 400 KB.`);
}

export function vehicleImageIdFromUrl(url: string): string | null {
  if (!url.startsWith(IMAGE_URL_PREFIX)) return null;
  const id = url.slice(IMAGE_URL_PREFIX.length);
  return UUID_PATTERN.test(id) ? id : null;
}

export async function uploadYardLogo(file: File): Promise<string> {
  const body = new FormData();
  body.set("file", file);

  const response = await fetch("/api/yard-logo", {
    method: "POST",
    body,
    credentials: "same-origin",
  });
  const payload = (await response.json().catch(() => null)) as {
    url?: string;
    error?: string;
  } | null;
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error ?? "Could not upload the yard logo.");
  }
  return payload.url;
}

export async function uploadVehicleImages(files: File[]): Promise<string[]> {
  if (files.length === 0) return [];
  const compressedFiles = await Promise.all(files.map(compressVehicleImage));
  const body = new FormData();
  for (const file of compressedFiles) body.append("files", file);

  let response: Response;
  try {
    response = await fetch("/api/vehicle-images", {
      method: "POST",
      body,
      credentials: "same-origin",
    });
  } catch {
    throw new Error(
      "Could not reach the server while uploading vehicle photos. Check your connection and try again.",
    );
  }
  const payload = (await response.json().catch(() => null)) as {
    urls?: string[];
    error?: string;
  } | null;
  if (!response.ok || !payload?.urls) {
    throw new Error(payload?.error ?? "Could not upload vehicle images.");
  }
  return payload.urls;
}
