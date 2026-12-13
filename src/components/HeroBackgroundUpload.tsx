import { useState } from "react";
import { toast } from "sonner";
import { prepareImageDataUrl } from "@/lib/vehicle-images";

export function HeroBackgroundUpload({
  imageUrl,
  onChange,
  disabled = false,
}: {
  imageUrl: string | null;
  onChange: (url: string | null) => void;
  disabled?: boolean;
}) {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Choose an image no larger than 10 MB.");
      return;
    }
    setUploading(true);
    try {
      onChange(await prepareImageDataUrl(file, 1600, 0.82));
      toast.success("Hero background photo added.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not prepare the hero background photo.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      {imageUrl ? (
        <div className="relative h-32 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          <img
            src={imageUrl}
            alt="Hero background preview"
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={disabled}
            className="absolute right-2 top-2 rounded-md bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
          No hero background photo
        </div>
      )}
      <label
        className={`inline-flex h-10 cursor-pointer items-center rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 ${disabled || uploading ? "pointer-events-none opacity-60" : ""}`}
      >
        {uploading ? "Preparing…" : "Upload Hero Background Photo"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled || uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
          className="sr-only"
        />
      </label>
      <p className="text-xs text-slate-500">
        Optional JPG, PNG, or WEBP · up to 10 MB
      </p>
    </div>
  );
}
