import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { DealershipLogoUpload } from "@/components/DealershipLogoUpload";
import { HeroBackgroundUpload } from "@/components/HeroBackgroundUpload";
import { completeEnterpriseSetup } from "@/lib/railway-admin.functions";

const inputClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900";

export function EnterpriseSetupWizard({
  yardName,
  logoUrl,
  heroBgUrl,
  brandColor,
  heroTagline,
  aboutStory,
  physicalAddress,
  dealershipTerms,
  whatsappPhone,
  instagramUrl,
  tiktokUrl,
  onCompleted,
}: {
  yardName: string;
  logoUrl: string | null;
  heroBgUrl: string | null;
  brandColor: string;
  heroTagline: string | null;
  aboutStory: string | null;
  physicalAddress: string | null;
  dealershipTerms: string | null;
  whatsappPhone: string;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  onCompleted: () => void;
}) {
  const saveSetup = useServerFn(completeEnterpriseSetup);
  const [step, setStep] = useState(0);
  const [logo, setLogo] = useState(logoUrl ?? "");
  const [heroBg, setHeroBg] = useState(heroBgUrl);
  const [color, setColor] = useState(brandColor);
  const [headline, setHeadline] = useState(heroTagline ?? "");
  const [about, setAbout] = useState(aboutStory ?? "");
  const [address, setAddress] = useState(physicalAddress ?? "");
  const [terms, setTerms] = useState(dealershipTerms ?? "");
  const [whatsapp, setWhatsapp] = useState(whatsappPhone);
  const [instagram, setInstagram] = useState(instagramUrl ?? "");
  const [tiktok, setTiktok] = useState(tiktokUrl ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await saveSetup({
        data: {
          logoUrl: logo.trim() || null,
          heroBgUrl: heroBg,
          brandColor: color,
          heroTagline: headline.trim() || null,
          aboutStory: about.trim() || null,
          physicalAddress: address.trim() || null,
          dealershipTerms: terms.trim() || null,
          whatsappPhone: whatsapp.trim(),
          instagramUrl: instagram.trim() || null,
          tiktokUrl: tiktok.trim() || null,
        },
      });
      toast.success("Your custom dealership website is ready.");
      onCompleted();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not complete the Enterprise setup.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const steps = [
    "Brand",
    "Dealership",
    "Contact links",
  ];

  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          Enterprise setup · {yardName}
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Set Up Your Custom Dealership Website
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Complete these three guided steps. You can update every setting later
          under Yard Settings.
        </p>
        <div className="mt-4 flex gap-2">
          {steps.map((label, index) => (
            <span
              key={label}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${index === step ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}
            >
              {index + 1}. {label}
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={(event) => void submit(event)} className="space-y-5 p-5">
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <p className="text-sm font-semibold text-slate-800">
                Dealership Logo
              </p>
              <DealershipLogoUpload
                logoUrl={logo || null}
                yardName={yardName}
                onChange={setLogo}
              />
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold text-slate-800">
              Brand Color
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                className="h-11 w-16 rounded border border-slate-300 bg-white p-1"
              />
              <span className="font-mono text-xs text-slate-500">{color}</span>
            </label>
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Hero Background Photo
              </p>
              <HeroBackgroundUpload
                imageUrl={heroBg}
                onChange={setHeroBg}
              />
            </div>
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800 sm:col-span-2">
              Welcome Headline / Tagline
              <input
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
                maxLength={180}
                placeholder="Your trusted partner for quality cars"
                className={inputClass}
              />
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4">
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              About Us
              <textarea
                value={about}
                onChange={(event) => setAbout(event.target.value)}
                maxLength={3000}
                rows={5}
                className={`${inputClass} h-auto py-2`}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              Physical Location / Directions
              <textarea
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Building, road, landmark, and directions"
                className={`${inputClass} h-auto py-2`}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              Dealership Terms of Use
              <textarea
                value={terms}
                onChange={(event) => setTerms(event.target.value)}
                maxLength={5000}
                rows={5}
                className={`${inputClass} h-auto py-2`}
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800 sm:col-span-2">
              WhatsApp Number / Link
              <input
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
                maxLength={2048}
                required
                placeholder="254712345678"
                className={inputClass}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              Instagram Link
              <input
                type="url"
                value={instagram}
                onChange={(event) => setInstagram(event.target.value)}
                maxLength={2048}
                placeholder="https://instagram.com/youryard"
                className={inputClass}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              TikTok Link
              <input
                type="url"
                value={tiktok}
                onChange={(event) => setTiktok(event.target.value)}
                maxLength={2048}
                placeholder="https://tiktok.com/@youryard"
                className={inputClass}
              />
            </label>
          </div>
        )}

        <div className="flex justify-between gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
            className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:opacity-40"
          >
            Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((current) => current + 1)}
              className="h-10 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="h-10 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Complete setup"}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
