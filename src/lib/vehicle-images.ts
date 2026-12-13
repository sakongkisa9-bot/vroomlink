export const VEHICLE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const VEHICLE_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const VEHICLE_IMAGE_MAX_COUNT = 12;
export const VEHICLE_SUBSCRIPTION_INACTIVE_CODE = "YARD_SUBSCRIPTION_INACTIVE";
export type PreparedVehicleImage = {
  name: string;
  lastModified: number;
  blob: Blob;
};
const VEHICLE_IMAGE_MAX_COMPRESSED_BYTES = 400 * 1024;
const VEHICLE_IMAGE_MAX_WIDTH = 1400;
const VEHICLE_MANAGER_SUBSCRIPTION_MESSAGE =
  "This yard's subscription is currently inactive. Please ask the Yard Owner to renew billing before adding new vehicles.";
const VEHICLE_IMAGE_EXTENSION_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const IMAGE_URL_PREFIX = "/api/vehicle-images/";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isVehicleImageContentType(
  value: string,
): value is (typeof VEHICLE_IMAGE_TYPES)[number] {
  return (VEHICLE_IMAGE_TYPES as readonly string[]).includes(value);
}

export function isVehicleImageFile(file: Pick<File, "name" | "type">): boolean {
  return (
    file.type.toLowerCase().startsWith("image/") ||
    /\.(jpg|jpeg|png|webp)$/i.test(file.name)
  );
}

export function vehicleErrorMessage(message: string): string {
  return message === VEHICLE_SUBSCRIPTION_INACTIVE_CODE
    ? VEHICLE_MANAGER_SUBSCRIPTION_MESSAGE
    : message;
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

async function readOriginalImage(file: File): Promise<File> {
  if (file.size > VEHICLE_IMAGE_MAX_BYTES)
    throw new Error(`${file.name} exceeds the 10 MB image limit.`);
  if (!isVehicleImageFile(file))
    throw new Error("Choose a supported vehicle image.");

  await new Promise<void>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve();
    reader.onerror = () =>
      reject(new Error(`The selected image file could not be accessed.`));
    reader.onabort = () =>
      reject(new Error(`The selected image file could not be accessed.`));
    reader.readAsDataURL(file);
  });
  const declaredType = file.type.toLowerCase();
  const extension = file.name.match(/\.([^.]+)$/)?.[1]?.toLowerCase();
  const type =
    declaredType === "image/jpg"
      ? "image/jpeg"
      : isVehicleImageContentType(declaredType)
        ? declaredType
        : (VEHICLE_IMAGE_EXTENSION_TYPES[extension ?? ""] ?? declaredType);
  return type === file.type
    ? file
    : new File([file], file.name, { type, lastModified: file.lastModified });
}

export async function compressVehicleImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return readOriginalImage(file);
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
  } catch {
    return await readOriginalImage(file);
  } finally {
    bitmap.close();
  }

  return readOriginalImage(file);
}

export async function prepareVehicleImage(
  file: File,
): Promise<PreparedVehicleImage> {
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) resolve(reader.result);
      else reject(new Error("The selected image file could not be accessed."));
    };
    reader.onerror = () =>
      reject(new Error("The selected image file could not be accessed."));
    reader.onabort = () =>
      reject(new Error("The selected image file could not be accessed."));
    reader.readAsArrayBuffer(file);
  });
  const snapshot = new File([buffer], file.name, {
    type: file.type,
    lastModified: file.lastModified,
  });
  const compressed = await compressVehicleImage(snapshot);
  return {
    name: compressed.name,
    lastModified: compressed.lastModified,
    blob: compressed,
  };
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

export async function prepareImageDataUrl(
  file: File,
  maxDimension: number,
  quality = 0.86,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose a valid image file.");
  }

  const sourceUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected image could not be read."));
    };
    reader.onerror = () =>
      reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () =>
      reject(new Error("The selected image could not be opened."));
    element.src = sourceUrl;
  });

  const scale = Math.min(
    1,
    maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot resize the image.");
  context.drawImage(image, 0, 0, width, height);

  const preferredType = file.type === "image/png" ? "image/png" : "image/webp";
  const dataUrl = canvas.toDataURL(preferredType, quality);
  if (dataUrl.startsWith(`data:${preferredType}`)) return dataUrl;
  return canvas.toDataURL("image/jpeg", quality);
}

export async function uploadVehicleImages(
  files: File[],
  yardId?: string,
): Promise<string[]> {
  if (files.length === 0) return [];
  const compressedFiles = await Promise.all(files.map(compressVehicleImage));
  return uploadCompressedVehicleImages(compressedFiles, yardId);
}

export async function uploadCompressedVehicleImages(
  files: File[],
  yardId?: string,
): Promise<string[]> {
  if (files.length === 0) return [];
  const body = new FormData();
  if (yardId) body.set("yardId", yardId);
  for (const file of files) body.append("files", file);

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
    throw new Error(
      vehicleErrorMessage(payload?.error ?? "Could not upload vehicle images."),
    );
  }
  return payload.urls;
}
