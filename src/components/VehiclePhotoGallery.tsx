import { useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function VehiclePhotoGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const photos = images.length > 0 ? images : ["/cars/prado.jpg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + photos.length) % photos.length);
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % photos.length);
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0]!.clientX - touchStartX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) showNext();
      else showPrevious();
    }
    setTouchStartX(null);
  }

  return (
    <>
      <div className="bg-black">
        <div
          className="group relative aspect-[16/10] overflow-hidden"
          onTouchStart={(event) =>
            setTouchStartX(event.touches[0]?.clientX ?? null)
          }
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="View photo full screen"
            className="block h-full w-full cursor-zoom-in"
          >
            <img
              src={photos[activeIndex]!}
              alt={`${title} photo ${activeIndex + 1}`}
              className="h-full w-full object-contain"
            />
          </button>
          <span
            aria-live="polite"
            className="absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white"
          >
            {activeIndex + 1} / {photos.length}
          </span>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="Open full-screen photo"
            className="absolute bottom-3 right-3 rounded-full bg-black/70 p-2 text-white opacity-100 transition hover:bg-black sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white transition hover:bg-black"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white transition hover:bg-black"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
        {photos.length > 1 && (
          <div
            aria-label="Vehicle photos"
            className="flex snap-x gap-2 overflow-x-auto p-2"
          >
            {photos.map((photo, index) => (
              <button
                key={`${photo}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === activeIndex}
                className={`w-20 shrink-0 snap-start overflow-hidden rounded border-2 ${
                  index === activeIndex
                    ? "border-teal-300"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={photo}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="max-h-[95vh] max-w-6xl border-white/10 bg-black p-2 text-white sm:rounded-lg">
          <DialogHeader className="sr-only">
            <DialogTitle>
              {title} photo {activeIndex + 1}
            </DialogTitle>
            <DialogDescription>
              Full-screen vehicle photo. Use the arrows to view other photos.
            </DialogDescription>
          </DialogHeader>
          <div
            className="relative flex min-h-64 items-center justify-center"
            onTouchStart={(event) =>
              setTouchStartX(event.touches[0]?.clientX ?? null)
            }
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={photos[activeIndex]!}
              alt={`${title} photo ${activeIndex + 1}`}
              className="max-h-[85vh] w-full object-contain"
            />
            <span className="absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold">
              {activeIndex + 1} / {photos.length}
            </span>
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 hover:bg-black"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 hover:bg-black"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
