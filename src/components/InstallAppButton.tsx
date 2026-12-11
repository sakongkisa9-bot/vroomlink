import { useState, type MouseEvent } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePwaInstall } from "@/hooks/use-pwa-install";

export function InstallAppButton() {
  const { deferredPrompt, isInstalled, promptInstall } = usePwaInstall();
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  const handleInstall = async (event: MouseEvent<HTMLButtonElement>) => {
    if (!deferredPrompt) {
      setInstructionsOpen(true);
      return;
    }

    event.preventDefault();
    try {
      await promptInstall();
    } catch (error) {
      console.error("Could not prompt to install VroomLink", error);
      toast.error("Could not open the VroomLink installation prompt.");
    }
  };

  return (
    <Popover open={instructionsOpen} onOpenChange={setInstructionsOpen}>
      {!isInstalled && (
        <PopoverTrigger asChild>
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border bg-card px-3 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
            aria-label="Install VroomLink"
            title="Install VroomLink"
          >
            <Download className="h-4 w-4" />
            <span>Install App</span>
          </button>
        </PopoverTrigger>
      )}
      <PopoverContent align="end" className="max-w-xs text-sm">
        On iPhone/iPad: tap the Share icon (↑) in Safari, then tap &apos;Add to
        Home Screen&apos;
      </PopoverContent>
    </Popover>
  );
}
