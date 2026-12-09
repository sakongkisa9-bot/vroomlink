import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compressVehicleImage,
  isVehicleImageFile,
  prepareVehicleImage,
  uploadVehicleImages,
  vehicleImageIdFromUrl,
} from "@/lib/vehicle-images";

const imageId = "a0f1b2c3-d4e5-4789-a123-123456789abc";

afterEach(() => vi.unstubAllGlobals());

describe("Railway vehicle images", () => {
  it("accepts mobile image MIME variants and supported filename extensions", () => {
    expect(isVehicleImageFile(new File(["x"], "31671.JPG"))).toBe(true);
    expect(
      isVehicleImageFile(new File(["x"], "photo.bin", { type: "image/jpg" })),
    ).toBe(true);
    expect(isVehicleImageFile(new File(["x"], "photo.txt"))).toBe(false);
  });

  it("falls back to the original mobile JPG when bitmap decoding fails", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockRejectedValue(new Error("Unsupported image decoder")),
    );
    const file = new File(["raw image"], "31671.jpg");

    const result = await compressVehicleImage(file);

    expect(result.name).toBe(file.name);
    expect(result.type).toBe("image/jpeg");
    expect(result.size).toBe(file.size);
  });

  it("snapshots selected image bytes before preparing them for upload", async () => {
    const bitmapMock = vi
      .fn()
      .mockRejectedValue(new Error("Unsupported image decoder"));
    vi.stubGlobal("createImageBitmap", bitmapMock);
    const file = new File(["gallery image"], "gallery.jpg", {
      type: "image/jpeg",
    });

    const prepared = await prepareVehicleImage(file);

    expect(bitmapMock).toHaveBeenCalledOnce();
    expect(bitmapMock.mock.calls[0]?.[0]).not.toBe(file);
    expect(prepared.blob).not.toBe(file);
    expect(prepared.blob.size).toBe(file.size);
  });

  it("accepts only local image URLs with a UUID", () => {
    expect(vehicleImageIdFromUrl(`/api/vehicle-images/${imageId}`)).toBe(imageId);
    expect(vehicleImageIdFromUrl(`/api/vehicle-images/${imageId}?other=1`)).toBeNull();
    expect(vehicleImageIdFromUrl(`https://example.com/api/vehicle-images/${imageId}`)).toBeNull();
    expect(vehicleImageIdFromUrl("/api/vehicle-images/not-a-uuid")).toBeNull();
  });

  it("uploads selected images and returns their URLs", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ urls: [`/api/vehicle-images/${imageId}`] }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(["image"], "car.jpg", { type: "image/jpeg" });

    await expect(uploadVehicleImages([file])).resolves.toEqual([
      `/api/vehicle-images/${imageId}`,
    ]);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/vehicle-images");
    expect(fetchMock.mock.calls[0]?.[1].body.getAll("files")).toEqual([file]);
  });

  it("propagates upload errors and skips empty selections", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Upload rejected." }),
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(uploadVehicleImages([])).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(uploadVehicleImages([new File(["x"], "car.jpg")])).rejects.toThrow(
      "Upload rejected.",
    );
  });
});