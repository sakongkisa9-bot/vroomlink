import { Film, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const REEL_DURATION_MS = 12000;

type ReelVehicle = {
  year: number;
  make: string;
  model: string;
  priceKsh: number;
  images: string[];
  yardName: string;
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("A vehicle photo could not load."));
    image.src = src;
  });
}

function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  progress: number,
  alpha = 1,
) {
  const width = context.canvas.width;
  const height = context.canvas.height;
  const coverScale = Math.max(width / image.width, height / image.height);
  const zoom = 1.04 + progress * 0.1;
  const drawWidth = image.width * coverScale * zoom;
  const drawHeight = image.height * coverScale * zoom;
  const panX = Math.sin(progress * Math.PI) * 28;
  const panY = Math.cos(progress * Math.PI) * 16;
  context.globalAlpha = alpha;
  context.drawImage(
    image,
    (width - drawWidth) / 2 + panX,
    (height - drawHeight) / 2 + panY,
    drawWidth,
    drawHeight,
  );
  context.globalAlpha = 1;
}

function addGeneratedBeat(stream: MediaStream) {
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) return null;

  const audioContext = new AudioContextConstructor();
  const destination = audioContext.createMediaStreamDestination();
  const master = audioContext.createGain();
  master.gain.value = 0.16;
  master.connect(destination);
  void audioContext.resume();

  const bpm = 100;
  const beatLength = 60 / bpm;
  const notes = [110, 130.81, 146.83, 164.81];
  for (let beat = 0; beat < REEL_DURATION_MS / 1000 / beatLength; beat += 1) {
    const startAt = audioContext.currentTime + beat * beatLength;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = beat % 4 === 0 ? "triangle" : "sine";
    oscillator.frequency.value = notes[Math.floor(beat / 4) % notes.length]!;
    envelope.gain.setValueAtTime(0.001, startAt);
    envelope.gain.exponentialRampToValueAtTime(0.6, startAt + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.001, startAt + 0.24);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.25);
  }
  for (let bar = 0; bar < 5; bar += 1) {
    const startAt = audioContext.currentTime + bar * beatLength * 4;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 55;
    envelope.gain.setValueAtTime(0.001, startAt);
    envelope.gain.exponentialRampToValueAtTime(0.8, startAt + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, startAt + 0.16);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.17);
  }

  for (const track of destination.stream.getAudioTracks())
    stream.addTrack(track);
  return audioContext;
}

function paintReelFrame(
  context: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  vehicle: ReelVehicle,
  elapsed: number,
) {
  const width = context.canvas.width;
  const height = context.canvas.height;
  const secondsPerPhoto = REEL_DURATION_MS / 1000 / images.length;
  const photoPosition = elapsed / 1000 / secondsPerPhoto;
  const currentIndex = Math.min(Math.floor(photoPosition), images.length - 1);
  const localProgress = Math.min(photoPosition - currentIndex, 1);

  context.fillStyle = "#071218";
  context.fillRect(0, 0, width, height);
  drawCover(context, images[currentIndex]!, localProgress);
  if (localProgress > 0.78 && currentIndex + 1 < images.length) {
    const fade = (localProgress - 0.78) / 0.22;
    drawCover(context, images[currentIndex + 1]!, fade, fade);
  }

  const bannerHeight = 250;
  const bannerTop = height - bannerHeight;
  const gradient = context.createLinearGradient(0, bannerTop, 0, height);
  gradient.addColorStop(0, "rgba(4, 17, 22, 0.88)");
  gradient.addColorStop(1, "rgba(4, 17, 22, 0.98)");
  context.fillStyle = gradient;
  context.fillRect(0, bannerTop, width, bannerHeight);
  context.fillStyle = "#14b8a6";
  context.fillRect(0, bannerTop, width, 5);

  context.textBaseline = "top";
  context.fillStyle = "#ffffff";
  context.font = "700 34px system-ui, sans-serif";
  context.fillText(
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    36,
    bannerTop + 35,
    width - 72,
  );
  context.fillStyle = "#5eead4";
  context.font = "700 32px system-ui, sans-serif";
  context.fillText(
    `KSh ${vehicle.priceKsh.toLocaleString("en-KE")}`,
    36,
    bannerTop + 100,
    width - 72,
  );
  context.fillStyle = "rgba(255,255,255,0.82)";
  context.font = "500 22px system-ui, sans-serif";
  context.fillText(vehicle.yardName, 36, bannerTop + 165, width - 72);
}

async function recordReel(vehicle: ReelVehicle, includeBeat: boolean) {
  if (!vehicle.images.length)
    throw new Error("Add at least one vehicle photo before generating a reel.");
  if (!HTMLCanvasElement.prototype.captureStream || !window.MediaRecorder)
    throw new Error(
      "Video recording is not supported in this browser. Try a current version of Chrome or Edge.",
    );

  const loadedImages = await Promise.all(vehicle.images.map(loadImage));
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1280;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not initialize the video canvas.");

  const mimeType = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ].find((candidate) => MediaRecorder.isTypeSupported(candidate));
  if (!mimeType)
    throw new Error("This browser cannot encode a supported video file.");

  const stream = canvas.captureStream(30);
  const audioContext = includeBeat ? addGeneratedBeat(stream) : null;
  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(stream, { mimeType });
  const recording = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => reject(new Error("Video recording failed."));
    recorder.onstop = () => {
      if (!chunks.length) {
        reject(new Error("The generated video was empty."));
        return;
      }
      resolve(new Blob(chunks, { type: mimeType }));
    };
  });
  const startedAt = performance.now();
  const drawFrame = (now: number) => {
    const elapsed = now - startedAt;
    paintReelFrame(
      context,
      loadedImages,
      vehicle,
      Math.min(elapsed, REEL_DURATION_MS),
    );
    if (elapsed < REEL_DURATION_MS) {
      requestAnimationFrame(drawFrame);
    } else if (recorder.state === "recording") {
      recorder.stop();
    }
  };

  recorder.start(250);
  requestAnimationFrame(drawFrame);
  try {
    return await recording;
  } finally {
    for (const track of stream.getTracks()) track.stop();
    if (audioContext) await audioContext.close();
  }
}

export function PromoVideoReelButton({
  vehicle,
  yardName,
  allowed,
}: {
  vehicle: Omit<ReelVehicle, "yardName">;
  yardName: string;
  allowed: boolean;
}) {
  const [includeBeat, setIncludeBeat] = useState(true);
  const [generating, setGenerating] = useState(false);

  async function generate() {
    setGenerating(true);
    try {
      const blob = await recordReel({ ...vehicle, yardName }, includeBeat);
      const extension = blob.type.startsWith("video/mp4") ? "mp4" : "webm";
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download =
        `${vehicle.year}-${vehicle.make}-${vehicle.model}-promo.${extension}`
          .replace(/[^\w.-]+/g, "-")
          .toLowerCase();
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
      toast.success("Promo video reel downloaded.");
    } catch (error) {
      console.error("Could not generate the vehicle promo reel", error);
      toast.error(
        error instanceof Error ? error.message : "Could not generate the reel.",
      );
    } finally {
      setGenerating(false);
    }
  }

  if (!allowed) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-xs font-semibold text-amber-800">
        <LockKeyhole className="h-3.5 w-3.5" />
        Enterprise Feature
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={generating}
        onClick={() => void generate()}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-teal-700/40 bg-teal-700/5 px-2.5 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-700/10 disabled:opacity-50"
      >
        <Film className="h-3.5 w-3.5" />
        {generating ? "Generating reel…" : "Generate Promo Video Reel"}
      </button>
      <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={includeBeat}
          onChange={(event) => setIncludeBeat(event.target.checked)}
        />
        Add instrumental beat
      </label>
    </div>
  );
}
