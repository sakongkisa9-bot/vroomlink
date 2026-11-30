import { cn } from "@/lib/utils";

/** Green when the stage means the car is in the yard, ocean blue while it is still on its way. */
export function StatusBadge({
  status,
  available,
  className,
}: {
  status: string;
  available: boolean;
  className?: string | undefined;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm",
        available
          ? "bg-yard text-yard-foreground"
          : "bg-ocean text-ocean-foreground",
        className,
      )}
    >
      {available ? (
        <span className="live-dot shrink-0" />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      )}
      {available ? "In Yard — Ready" : "Arriving Soon"}
    </span>
  );
}
