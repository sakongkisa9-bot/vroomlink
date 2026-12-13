import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp } from "lucide-react";
import { toast } from "sonner";
import { DealershipLogoUpload } from "@/components/DealershipLogoUpload";
import { HeroBackgroundUpload } from "@/components/HeroBackgroundUpload";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createYardStage,
  deleteYardStage,
  moveYardStage,
  updateCustomerDepositSettings,
  updateYardBranding,
  updateYardCustomDomain,
  updateYardStage,
} from "@/lib/railway-admin.functions";
import type { getDealerDashboard } from "@/lib/railway-admin.functions";
import type {
  CustomerRecommendation,
  StorefrontFaq,
} from "@/lib/catalog.types";

export type YardStage = {
  id: string;
  name: string;
  position: number;
  is_public: boolean;
  is_available: boolean;
};

const inputClass =
  "h-10 w-full rounded-lg border bg-background px-3 text-sm font-normal";

type CustomerDepositSettings = {
  deposit_enabled: boolean;
  deposit_amount_kes: number | null;
  payment_method: "paybill" | "till" | "pochi" | "phone";
  payment_number: string;
  payment_account: string | null;
  payment_account_name: string;
  whatsapp_phone: string;
};
type DocumentAuditLog = Awaited<
  ReturnType<typeof getDealerDashboard>
>["documentAuditLogs"][number];

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

const defaultCustomerReviews: CustomerRecommendation[] = [
  {
    name: "Peter Kamau",
    location: "Nairobi",
    quote:
      "The team made my first car purchase easy and transparent. I knew every detail before I collected the car.",
  },
  {
    name: "Wanjiku Njeri",
    location: "Kiambu",
    quote:
      "Great communication, fair pricing, and a smooth NTSA transfer. I would recommend this yard to family.",
  },
  {
    name: "Brian Otieno",
    location: "Mombasa",
    quote:
      "They answered every question, arranged a test drive, and helped me understand my finance options.",
  },
];

const defaultFaqs: StorefrontFaq[] = [
  {
    question: "Can I apply for asset finance?",
    answer:
      "Yes. We can connect you with trusted asset-finance partners and help you prepare the documents required for an application.",
  },
  {
    question: "Do you accept trade-ins?",
    answer:
      "Yes. Bring your current vehicle for an inspection and valuation. We can apply the agreed value toward your next purchase.",
  },
  {
    question: "How does NTSA logbook transfer work?",
    answer:
      "After payment and document checks, we guide you through the NTSA ownership-transfer process and keep you updated until completion.",
  },
  {
    question: "Can I book a test drive?",
    answer:
      "Yes. Contact us through WhatsApp to confirm vehicle availability and arrange a convenient test-drive appointment.",
  },
];

function StageToggles({
  isPublic,
  isAvailable,
  onChange,
}: {
  isPublic: boolean;
  isAvailable: boolean;
  onChange: (next: { isPublic: boolean; isAvailable: boolean }) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(event) =>
            onChange({ isPublic: event.target.checked, isAvailable })
          }
        />
        Show cars on the public marketplace
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(event) =>
            onChange({ isPublic, isAvailable: event.target.checked })
          }
        />
        Cars here are in the yard (ready to buy)
      </label>
    </div>
  );
}

function StageRow({
  stage,
  index,
  total,
  allStages,
  onChanged,
}: {
  stage: YardStage;
  index: number;
  total: number;
  allStages: YardStage[];
  onChanged: () => void;
}) {
  const saveStage = useServerFn(updateYardStage);
  const moveStage = useServerFn(moveYardStage);
  const removeStage = useServerFn(deleteYardStage);
  const [name, setName] = useState(stage.name);
  const [isPublic, setIsPublic] = useState(stage.is_public);
  const [isAvailable, setIsAvailable] = useState(stage.is_available);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const others = allStages.filter((other) => other.id !== stage.id);
  const [moveTo, setMoveTo] = useState(others[0]?.id ?? "");
  const dirty =
    name.trim() !== stage.name ||
    isPublic !== stage.is_public ||
    isAvailable !== stage.is_available;

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      onChanged();
    } catch (error) {
      console.error("Stage update failed", error);
      toast.error(errorMessage(error, "Could not update the stage."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-6 text-center text-sm font-semibold text-muted-foreground">
          {index + 1}
        </span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          aria-label="Stage name"
          className={`${inputClass} min-w-48 flex-1`}
        />
        <button
          type="button"
          disabled={busy || index === 0}
          onClick={() =>
            void run(
              () => moveStage({ data: { stageId: stage.id, direction: "up" } }),
              "Stage moved up.",
            )
          }
          aria-label={`Move ${stage.name} up`}
          className="rounded-lg border p-2 hover:bg-muted disabled:opacity-40"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={busy || index === total - 1}
          onClick={() =>
            void run(
              () =>
                moveStage({ data: { stageId: stage.id, direction: "down" } }),
              "Stage moved down.",
            )
          }
          aria-label={`Move ${stage.name} down`}
          className="rounded-lg border p-2 hover:bg-muted disabled:opacity-40"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>
      <StageToggles
        isPublic={isPublic}
        isAvailable={isAvailable}
        onChange={(next) => {
          setIsPublic(next.isPublic);
          setIsAvailable(next.isAvailable);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || !dirty || !name.trim()}
          onClick={() =>
            void run(
              () =>
                saveStage({
                  data: { stageId: stage.id, name, isPublic, isAvailable },
                }),
              "Stage saved.",
            )
          }
          className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Save
        </button>
        <button
          type="button"
          disabled={busy || others.length === 0}
          onClick={() => setDeleting(true)}
          className="h-9 rounded-lg border px-4 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete “{stage.name}”?</DialogTitle>
            <DialogDescription>
              Every vehicle in this stage moves to the stage you pick below.
            </DialogDescription>
          </DialogHeader>
          <label className="space-y-1.5 text-sm font-medium">
            Move vehicles to
            <select
              value={moveTo}
              onChange={(event) => setMoveTo(event.target.value)}
              className={inputClass}
            >
              {others.map((other) => (
                <option key={other.id} value={other.id}>
                  {other.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={busy || !moveTo}
            onClick={() =>
              void run(async () => {
                await removeStage({
                  data: { stageId: stage.id, moveCarsToStageId: moveTo },
                });
                setDeleting(false);
              }, "Stage deleted.")
            }
            className="h-10 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50"
          >
            {busy ? "Deleting…" : "Delete stage"}
          </button>
        </DialogContent>
      </Dialog>
    </li>
  );
}

export function YardSettings({
  stages,
  depositSettings,
  yardName,
  customDomain,
  customDomainAllowed,
  logoUrl,
  heroBgUrl,
  brandColor,
  heroTagline,
  aboutStory,
  physicalAddress,
  dealershipTerms,
  instagramUrl,
  tiktokUrl,
  testimonialsJson,
  faqsJson,
  documentAuditLogs,
  onChanged,
}: {
  stages: YardStage[];
  depositSettings: CustomerDepositSettings;
  yardName: string;
  customDomain: string | null;
  customDomainAllowed: boolean;
  logoUrl: string | null;
  heroBgUrl: string | null;
  brandColor: string;
  heroTagline: string | null;
  aboutStory: string | null;
  physicalAddress: string | null;
  dealershipTerms: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  testimonialsJson: CustomerRecommendation[];
  faqsJson: StorefrontFaq[];
  documentAuditLogs: DocumentAuditLog[];
  onChanged: () => void;
}) {
  const addStage = useServerFn(createYardStage);
  const saveDepositSettings = useServerFn(updateCustomerDepositSettings);
  const saveCustomDomain = useServerFn(updateYardCustomDomain);
  const saveBranding = useServerFn(updateYardBranding);
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isAvailable, setIsAvailable] = useState(false);
  const [adding, setAdding] = useState(false);
  const [depositEnabled, setDepositEnabled] = useState(
    depositSettings.deposit_enabled,
  );
  const [depositAmount, setDepositAmount] = useState(
    depositSettings.deposit_amount_kes?.toString() ?? "",
  );
  const [paymentMethod, setPaymentMethod] = useState(
    depositSettings.payment_method,
  );
  const [paymentNumber, setPaymentNumber] = useState(
    depositSettings.payment_number,
  );
  const [paymentAccount, setPaymentAccount] = useState(
    depositSettings.payment_account ?? "",
  );
  const [paymentAccountName, setPaymentAccountName] = useState(
    depositSettings.payment_account_name,
  );
  const [whatsappPhone, setWhatsappPhone] = useState(
    depositSettings.whatsapp_phone,
  );
  const [savingDepositSettings, setSavingDepositSettings] = useState(false);
  const [domain, setDomain] = useState(customDomain ?? "");
  const [savingDomain, setSavingDomain] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [logo, setLogo] = useState(logoUrl ?? "");
  const [heroBg, setHeroBg] = useState(heroBgUrl);
  const [color, setColor] = useState(brandColor);
  const [hero, setHero] = useState(heroTagline ?? "");
  const [about, setAbout] = useState(aboutStory ?? "");
  const [address, setAddress] = useState(physicalAddress ?? "");
  const [terms, setTerms] = useState(dealershipTerms ?? "");
  const [instagram, setInstagram] = useState(instagramUrl ?? "");
  const [tiktok, setTiktok] = useState(tiktokUrl ?? "");
  const [testimonials, setTestimonials] = useState<CustomerRecommendation[]>(
    testimonialsJson.length ? testimonialsJson : defaultCustomerReviews,
  );
  const [faqs, setFaqs] = useState<StorefrontFaq[]>(
    faqsJson.length ? faqsJson : defaultFaqs,
  );
  const [savingBranding, setSavingBranding] = useState(false);

  useEffect(() => {
    setDepositEnabled(depositSettings.deposit_enabled);
    setDepositAmount(depositSettings.deposit_amount_kes?.toString() ?? "");
    setPaymentMethod(depositSettings.payment_method);
    setPaymentNumber(depositSettings.payment_number);
    setPaymentAccount(depositSettings.payment_account ?? "");
    setPaymentAccountName(depositSettings.payment_account_name);
    setWhatsappPhone(depositSettings.whatsapp_phone);
  }, [
    depositSettings.deposit_enabled,
    depositSettings.deposit_amount_kes,
    depositSettings.payment_method,
    depositSettings.payment_number,
    depositSettings.payment_account,
    depositSettings.payment_account_name,
    depositSettings.whatsapp_phone,
  ]);

  useEffect(() => {
    setDomain(customDomain ?? "");
  }, [customDomain]);

  useEffect(() => {
    setLogo(logoUrl ?? "");
    setHeroBg(heroBgUrl);
    setColor(brandColor);
    setHero(heroTagline ?? "");
    setAbout(aboutStory ?? "");
    setAddress(physicalAddress ?? "");
    setTerms(dealershipTerms ?? "");
    setInstagram(instagramUrl ?? "");
    setTiktok(tiktokUrl ?? "");
    setTestimonials(
      testimonialsJson.length ? testimonialsJson : defaultCustomerReviews,
    );
    setFaqs(faqsJson.length ? faqsJson : defaultFaqs);
  }, [
    logoUrl,
    heroBgUrl,
    brandColor,
    heroTagline,
    aboutStory,
    physicalAddress,
    dealershipTerms,
    instagramUrl,
    tiktokUrl,
    testimonialsJson,
    faqsJson,
  ]);

  async function saveDepositForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingDepositSettings(true);
    try {
      await saveDepositSettings({
        data: {
          depositEnabled,
          depositAmountKsh: depositAmount ? Number(depositAmount) : null,
          paymentMethod,
          paymentNumber,
          paymentAccount: paymentAccount.trim() || null,
          paymentAccountName,
          whatsappPhone,
        },
      });
      toast.success("Customer deposit payment details saved.");
      onChanged();
    } catch (error) {
      console.error("Could not save customer deposit settings", error);
      toast.error(
        errorMessage(error, "Could not save customer deposit details."),
      );
    } finally {
      setSavingDepositSettings(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdding(true);
    try {
      await addStage({ data: { name, isPublic, isAvailable } });
      toast.success("Stage added.");
      setName("");
      setIsPublic(true);
      setIsAvailable(false);
      onChanged();
    } catch (error) {
      console.error("Could not add stage", error);
      toast.error(errorMessage(error, "Could not add the stage."));
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Yard settings</h2>
        <p className="text-sm text-muted-foreground">
          Define the stages a vehicle moves through in your yard, in order.
          Managers can then move any vehicle between them in one click.
        </p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSavingDomain(true);
          void saveCustomDomain({
            data: { customDomain: domain.trim() || null },
          })
            .then(() => {
              toast.success("Custom domain setting saved.");
              onChanged();
            })
            .catch((error: unknown) => {
              console.error("Could not save the yard custom domain", error);
              toast.error(
                errorMessage(error, "Could not save the custom domain."),
              );
            })
            .finally(() => setSavingDomain(false));
        }}
        className="space-y-4 rounded-xl border bg-card p-4"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">Custom domain</h3>
            {!customDomainAllowed && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800">
                Enterprise Feature
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect your own domain to the public showroom. DNS verification is
            required before the domain becomes active.
          </p>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          Domain name
          <input
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            disabled={!customDomainAllowed}
            maxLength={253}
            placeholder="www.youryard.co.ke"
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          disabled={!customDomainAllowed || savingDomain}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {savingDomain ? "Saving…" : "Save custom domain"}
        </button>
      </form>
      <section className="rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Brand &amp; Storefront</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Update your logo, colors, reviews, FAQs, and dealership terms.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBrandModalOpen(true)}
            disabled={!customDomainAllowed}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit Your Yard Brand &amp; Website
          </button>
        </div>
      </section>
      <Dialog open={brandModalOpen} onOpenChange={setBrandModalOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Brand &amp; Storefront Settings</DialogTitle>
            <DialogDescription>
              Update the custom website shown to buyers and staff.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSavingBranding(true);
              void saveBranding({
                data: {
                  logoUrl: logo.trim() || null,
                  heroBgUrl: heroBg,
                  brandColor: color,
                  heroTagline: hero.trim() || null,
                  aboutStory: about.trim() || null,
                  physicalAddress: address.trim() || null,
                  dealershipTerms: terms.trim() || null,
                  whatsappPhone,
                  instagramUrl: instagram.trim() || null,
                  tiktokUrl: tiktok.trim() || null,
                  testimonialsJson: testimonials,
                  faqsJson: faqs,
                },
              })
                .then(() => {
                  toast.success("Enterprise brand & storefront saved.");
                  setBrandModalOpen(false);
                  onChanged();
                })
                .catch((error: unknown) => {
                  console.error("Could not save yard branding", error);
                  toast.error(
                    errorMessage(error, "Could not save the storefront."),
                  );
                })
                .finally(() => setSavingBranding(false));
            }}
            className="space-y-5"
          >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">Enterprise Brand &amp; Storefront</h3>
            {!customDomainAllowed && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800">
                Enterprise Feature
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Customize the flagship experience shown to buyers. This preview is
            available on every plan; editing is reserved for Enterprise.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Dealership Logo</p>
          <DealershipLogoUpload
            logoUrl={logo || null}
            yardName={yardName}
            onChange={setLogo}
            disabled={!customDomainAllowed}
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-medium">
          Brand color
          <input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            disabled={!customDomainAllowed}
            aria-label="Brand color"
            className="h-10 w-14 cursor-pointer rounded border bg-background p-1 disabled:cursor-not-allowed"
          />
          <span className="font-mono text-xs text-muted-foreground">
            {color}
          </span>
        </label>
        <div className="space-y-2">
          <p className="text-sm font-medium">Hero Background Photo</p>
          <HeroBackgroundUpload
            imageUrl={heroBg}
            onChange={setHeroBg}
            disabled={!customDomainAllowed}
          />
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          Hero Tagline
          <input
            value={hero}
            onChange={(event) => setHero(event.target.value)}
            disabled={!customDomainAllowed}
            maxLength={180}
            placeholder="Your trusted partner for quality cars in Kenya"
            className={inputClass}
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          About Our Yard
          <textarea
            value={about}
            onChange={(event) => setAbout(event.target.value)}
            disabled={!customDomainAllowed}
            maxLength={3000}
            rows={5}
            placeholder="Tell buyers about your yard, service, and expertise."
            className={`${inputClass} h-auto py-2`}
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Physical Location / Directions
          <textarea
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            disabled={!customDomainAllowed}
            maxLength={1000}
            rows={3}
            className={`${inputClass} h-auto py-2`}
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Dealership Terms of Use
          <textarea
            value={terms}
            onChange={(event) => setTerms(event.target.value)}
            disabled={!customDomainAllowed}
            maxLength={5000}
            rows={5}
            className={`${inputClass} h-auto py-2`}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium">
            Instagram URL
            <input
              type="url"
              value={instagram}
              onChange={(event) => setInstagram(event.target.value)}
              disabled={!customDomainAllowed}
              maxLength={2048}
              placeholder="https://instagram.com/youryard"
              className={inputClass}
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            TikTok URL
            <input
              type="url"
              value={tiktok}
              onChange={(event) => setTiktok(event.target.value)}
              disabled={!customDomainAllowed}
              maxLength={2048}
              placeholder="https://tiktok.com/@youryard"
              className={inputClass}
            />
          </label>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Customer Reviews</h3>
              <p className="text-xs text-muted-foreground">
                Add the customer stories shown on your website.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setTestimonials((current) => [
                  ...current,
                  { name: "", location: "", quote: "" },
                ])
              }
              className="h-9 rounded-lg border px-3 text-sm font-semibold"
            >
              + Add Customer Review
            </button>
          </div>
          {testimonials.map((review, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-xl border bg-slate-50 p-4 sm:grid-cols-2"
            >
              <input
                value={review.name}
                onChange={(event) =>
                  setTestimonials((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, name: event.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="Name"
                aria-label={`Review ${index + 1} name`}
                className={inputClass}
              />
              <input
                value={review.location}
                onChange={(event) =>
                  setTestimonials((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, location: event.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="City / Location"
                aria-label={`Review ${index + 1} location`}
                className={inputClass}
              />
              <textarea
                value={review.quote}
                onChange={(event) =>
                  setTestimonials((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, quote: event.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="Quote"
                aria-label={`Review ${index + 1} quote`}
                rows={3}
                className={`${inputClass} h-auto py-2 sm:col-span-2`}
              />
              <button
                type="button"
                onClick={() =>
                  setTestimonials((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="justify-self-start text-sm font-semibold text-red-700"
              >
                Remove review
              </button>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Frequently Asked Questions</h3>
              <p className="text-xs text-muted-foreground">
                Answer the common questions buyers ask.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setFaqs((current) => [
                  ...current,
                  { question: "", answer: "" },
                ])
              }
              className="h-9 rounded-lg border px-3 text-sm font-semibold"
            >
              + Add FAQ
            </button>
          </div>
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-xl border bg-slate-50 p-4"
            >
              <input
                value={faq.question}
                onChange={(event) =>
                  setFaqs((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, question: event.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="Question"
                aria-label={`FAQ ${index + 1} question`}
                className={inputClass}
              />
              <textarea
                value={faq.answer}
                onChange={(event) =>
                  setFaqs((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, answer: event.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="Answer"
                aria-label={`FAQ ${index + 1} answer`}
                rows={3}
                className={`${inputClass} h-auto py-2`}
              />
              <button
                type="button"
                onClick={() =>
                  setFaqs((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="justify-self-start text-sm font-semibold text-red-700"
              >
                Remove FAQ
              </button>
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={!customDomainAllowed || savingBranding}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {savingBranding ? "Saving…" : "Save brand & storefront"}
        </button>
      </form>
        </DialogContent>
      </Dialog>
      <form
        onSubmit={(event) => void saveDepositForm(event)}
        className="space-y-4 rounded-xl border bg-card p-4"
      >
        <div>
          <h3 className="font-semibold">
            WhatsApp Contact &amp; Customer Deposit Payment Details
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            These details are shown to buyers reserving vehicles that are in
            your yard.
          </p>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          Yard WhatsApp contact number
          <input
            type="tel"
            value={whatsappPhone}
            onChange={(event) => setWhatsappPhone(event.target.value)}
            maxLength={24}
            placeholder="07XXXXXXXX or 2547XXXXXXXX"
            className={inputClass}
          />
          <span className="block text-xs font-normal text-muted-foreground">
            Buyers without a broker referral will use this number to contact
            your yard.
          </span>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={depositEnabled}
            onChange={(event) => setDepositEnabled(event.target.checked)}
          />
          Accept customer deposits through the public showroom
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            Deposit amount (KSh)
            <input
              type="number"
              min="1"
              step="1"
              required={depositEnabled}
              value={depositAmount}
              onChange={(event) => setDepositAmount(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            M-Pesa payment method
            <select
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(
                  event.target
                    .value as CustomerDepositSettings["payment_method"],
                )
              }
              className={inputClass}
            >
              <option value="paybill">Paybill</option>
              <option value="till">Buy Goods (Till)</option>
              <option value="pochi">Pochi la Biashara</option>
              <option value="phone">Send Money (Phone)</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            {paymentMethod === "paybill"
              ? "Paybill number"
              : paymentMethod === "till"
                ? "Till number"
                : paymentMethod === "pochi"
                  ? "Pochi number"
                  : "Phone number"}
            <input
              value={paymentNumber}
              onChange={(event) => setPaymentNumber(event.target.value)}
              required={depositEnabled}
              maxLength={40}
              className={inputClass}
            />
          </label>
          {paymentMethod === "paybill" && (
            <label className="space-y-1.5 text-sm font-medium">
              Paybill account number
              <input
                value={paymentAccount}
                onChange={(event) => setPaymentAccount(event.target.value)}
                required={depositEnabled}
                maxLength={100}
                className={inputClass}
              />
            </label>
          )}
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Official M-Pesa registered name
            <input
              value={paymentAccountName}
              onChange={(event) => setPaymentAccountName(event.target.value)}
              required={depositEnabled}
              maxLength={120}
              className={inputClass}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={savingDepositSettings}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {savingDepositSettings ? "Saving…" : "Save deposit details"}
        </button>
      </form>
      <ol className="space-y-3">
        {stages.map((stage, index) => (
          <StageRow
            key={`${stage.id}-${stage.name}-${stage.is_public}-${stage.is_available}`}
            stage={stage}
            index={index}
            total={stages.length}
            allStages={stages}
            onChanged={onChanged}
          />
        ))}
      </ol>
      <section className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold">Logbook Download Audit Log</h3>
          <p className="text-sm text-muted-foreground">
            Owner and manager downloads recorded after OTP verification.
          </p>
        </div>
        {documentAuditLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            No logbook downloads have been recorded.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Vehicle
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Downloaded by
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Action
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Date and time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {documentAuditLogs.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3">{entry.vehicle_name}</td>
                    <td className="px-4 py-3">
                      <span className="block font-medium">
                        {entry.downloaded_by_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.downloaded_by_email}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {entry.downloaded_by_role === "OWNER"
                        ? "Owner"
                        : entry.downloaded_by_role === "YARD_MANAGER"
                          ? "Manager"
                          : "Buyer"}
                    </td>
                    <td className="px-4 py-3">
                      {entry.action_type === "verification_copy"
                        ? "NTSA verification copy"
                        : entry.action_type === "buyer_release"
                          ? "Buyer logbook release"
                          : "Original logbook download"}
                    </td>
                    <td className="px-4 py-3">
                      {new Intl.DateTimeFormat("en-KE", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Africa/Nairobi",
                      }).format(new Date(entry.created_at))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <form
        onSubmit={(event) => void submit(event)}
        className="space-y-3 rounded-xl border border-dashed bg-card p-4"
      >
        <h3 className="text-sm font-semibold">Add a stage</h3>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={60}
          placeholder="e.g. Awaiting inspection"
          aria-label="New stage name"
          className={inputClass}
        />
        <StageToggles
          isPublic={isPublic}
          isAvailable={isAvailable}
          onChange={(next) => {
            setIsPublic(next.isPublic);
            setIsAvailable(next.isAvailable);
          }}
        />
        <button
          type="submit"
          disabled={adding || !name.trim()}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {adding ? "Adding…" : "Add stage"}
        </button>
      </form>
    </section>
  );
}
