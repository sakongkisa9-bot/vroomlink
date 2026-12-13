import { useState } from "react";
import { toast } from "sonner";
import { YardLogo } from "@/components/YardLogo";
import { prepareImageDataUrl } from "@/lib/vehicle-images";

export function DealershipLogoUpload({
  logoUrl,
  yardName,
  onChange,
  disabled = false,
}: {
  logoUrl: string | null;
  yardName: string;
  onChange: (url: string) => void;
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
      onChange(await prepareImageDataUrl(file, 400));
      toast.success("Dealership logo uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not upload the dealership logo.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <YardLogo
        logoUrl={logoUrl}
        name={yardName}
        className="h-20 w-20 border-slate-200"
      />
      <div>
        <label
          className={`inline-flex h-11 cursor-pointer items-center rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-200 ${disabled || uploading ? "pointer-events-none opacity-60" : ""}`}
        >
          {uploading ? "Uploading…" : "Upload Dealership Logo"}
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
        <p className="mt-2 text-xs font-medium text-slate-500">
          JPG, PNG, or WEBP · up to 10 MB
        </p>
      </div>
    </div>
  );
}
