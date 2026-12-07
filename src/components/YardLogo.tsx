import { useState } from "react";

type YardLogoProps = {
  logoUrl: string | null | undefined;
  name: string;
  className?: string;
};

export function YardLogo({
  logoUrl,
  name,
  className = "h-9 w-9",
}: YardLogoProps) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const showImage = Boolean(logoUrl && failedLogoUrl !== logoUrl);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/30 ${className}`}
    >
      {showImage && logoUrl ? (
        <img
          src={logoUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailedLogoUrl(logoUrl)}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
          {name.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}
