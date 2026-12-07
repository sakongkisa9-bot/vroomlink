import { useState } from "react";
import { ExternalLink, Play, X } from "lucide-react";
import { videoEmbedUrl } from "@/lib/video-embed";

export function VehicleWalkaroundVideo({ videoUrl }: { videoUrl: string }) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = videoEmbedUrl(videoUrl);

  if (!embedUrl) {
    return (
      <a
        href={videoUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-bold text-[#092d32] transition hover:bg-teal-200"
      >
        <Play className="h-4 w-4" />
        Watch Walkaround Video
        <ExternalLink className="h-4 w-4" />
      </a>
    );
  }

  return (
    <div className="mt-5">
      {playing ? (
        <div className="overflow-hidden rounded-lg border border-white/10 bg-black">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="text-sm font-semibold">Walkaround video</p>
            <button
              type="button"
              onClick={() => setPlaying(false)}
              aria-label="Close walkaround video"
              className="rounded p-1 text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <iframe
            src={embedUrl}
            title="Vehicle walkaround video"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            className="aspect-video w-full"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-bold text-[#092d32] transition hover:bg-teal-200"
        >
          <Play className="h-4 w-4" />
          Watch Walkaround Video
        </button>
      )}
    </div>
  );
}
