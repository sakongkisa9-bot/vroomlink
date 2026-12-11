import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDown,
  ArrowRight,
  Check,
  QrCode,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient } from "@/integrations/auth-client";
import { BillingPlans } from "@/components/BillingPlans";
import { InstallAppButton } from "@/components/InstallAppButton";
import {
  changeTemporaryPassword,
  resolveAuthenticatedPortalAccess,
  submitPartnershipRequest,
  submitYardRegistration,
} from "@/lib/railway-admin.functions";
import { resolveStaffLoginEmail } from "@/lib/staff-login";

type ApplicationTab = "yard" | "partner";
type YardAccess = Awaited<
  ReturnType<typeof resolveAuthenticatedPortalAccess>
>["yards"][number];

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const yard = context.customDomainYard;
    if (yard) throw redirect({ to: "/y/$slug", params: { slug: yard.slug } });
    return null;
  },
  head: () => ({
    meta: [
      { title: "VroomLink — One Operating System for Your Car Yard" },
      {
        name: "description",
        content:
          "Track imports, manage yard stock, empower brokers, and protect your margins with VroomLink.",
      },
    ],
  }),
  component: VroomLinkLanding,
});

const roleCards = [
  {
    name: "Yard Owners",
    description:
      "See capital invested and net profit per unit, with clear staff and broker commission controls.",
    icon: ShieldCheck,
  },
  {
    name: "Yard Managers",
    description:
      "Move imports from Purchased to Ocean, Port, and In Yard; track bays and approve deals.",
    icon: Truck,
  },
  {
    name: "Salespeople & Brokers",
    description:
      "Share live stock with tracked WhatsApp links and follow transparent commission payouts.",
    icon: ArrowRight,
  },
  {
    name: "Walk-In & Online Buyers",
    description:
      "Browse an instant QR-code showroom with the details buyers need and none of the clutter.",
    icon: QrCode,
  },
];

function portalRole(role: YardAccess["role"]) {
  return {
    OWNER: "owner",
    YARD_MANAGER: "manager",
    SALESPERSON: "sales",
    BROKER: "broker",
  }[role];
}

function portalUrl(yard: YardAccess) {
  return `/y/${encodeURIComponent(yard.slug)}/${portalRole(yard.role)}`;
}

function VroomLinkLanding() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [activeTab, setActiveTab] = useState<ApplicationTab>("yard");
  const [signInOpen, setSignInOpen] = useState(false);
  const [yardPickerOpen, setYardPickerOpen] = useState(false);
  const [availableYards, setAvailableYards] = useState<YardAccess[]>([]);
  const [isDeveloper, setIsDeveloper] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [applicationBusy, setApplicationBusy] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const formEmail = useRef<HTMLInputElement>(null);
  const applicationForm = useRef<HTMLFormElement>(null);
  const lastResolvedUser = useRef("");
  const submitApplication = useServerFn(submitPartnershipRequest);
  const submitYardApplication = useServerFn(submitYardRegistration);
  const resolveAccess = useServerFn(resolveAuthenticatedPortalAccess);
  const changePassword = useServerFn(changeTemporaryPassword);

  const checkPortalAccess = useCallback(async () => {
    if (!session) return;
    setAuthBusy(true);
    try {
      const access = await resolveAccess();
      setAvailableYards(access.yards);
      setIsDeveloper(access.isDeveloper);
      setSignInOpen(false);
      if (access.yards.length > 0 || access.isDeveloper) {
        setApplicationMessage("");
        if (!access.applicationStatus) {
          setAccountMessage("");
          return;
        }
      }
      const pending = access.applicationStatus === "pending";
      setEmail(session.user.email ?? "");
      setApplicationMessage("");
      const statusMessage = pending
        ? "Your application is under review. We'll reach out on WhatsApp shortly."
        : access.applicationStatus === "approved"
          ? "Your application has been approved. Our team will contact you shortly with next steps."
          : access.applicationStatus === "rejected"
            ? "Your previous application was not approved. You can contact us to discuss next steps."
            : "No active yard account found for this email—apply below to register a yard or join as a partner.";
      setAccountMessage(
        access.applicationResponse
          ? `${statusMessage}\n\nDeveloper response: ${access.applicationResponse}`
          : statusMessage,
      );
      if (!pending && access.applicationStatus !== "approved") {
        setActiveTab("yard");
      }
      setSignInOpen(false);
    } catch (error) {
      console.error("Could not resolve portal access", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not check your VroomLink access.",
      );
    } finally {
      setAuthBusy(false);
    }
  }, [resolveAccess, session]);

  useEffect(() => {
    if (!session?.user.id) return;
    const savedDraft = sessionStorage.getItem("yard-registration-draft");
    if (!savedDraft) return;
    let draft: unknown;
    try {
      draft = JSON.parse(savedDraft);
    } catch (error) {
      console.error("Could not restore the saved yard registration", error);
      sessionStorage.removeItem("yard-registration-draft");
      return;
    }
    if (typeof draft !== "object" || draft === null || Array.isArray(draft)) {
      sessionStorage.removeItem("yard-registration-draft");
      return;
    }
    for (const [name, value] of Object.entries(draft)) {
      if (typeof value !== "string") continue;
      const field = applicationForm.current?.elements.namedItem(name);
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLSelectElement ||
        field instanceof HTMLTextAreaElement
      ) {
        field.value = value;
      }
    }
    sessionStorage.removeItem("yard-registration-draft");
  }, [session?.user.id]);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId || sessionPending) return;
    if (session.user.mustChangePassword) {
      lastResolvedUser.current = userId;
      setSignInOpen(true);
      return;
    }
    if (lastResolvedUser.current === userId) return;
    lastResolvedUser.current = userId;
    void checkPortalAccess();
  }, [
    checkPortalAccess,
    session?.user.id,
    session?.user.mustChangePassword,
    sessionPending,
  ]);

  async function signInWithEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthBusy(true);
    try {
      const result = await authClient.signIn.email({
        email: resolveStaffLoginEmail(email),
        password,
      });
      if (result.error)
        throw new Error(result.error.message ?? "Email sign-in failed.");
      setPassword("");
      setSignInOpen(false);
    } catch (error) {
      console.error("Email sign-in failed", error);
      toast.error(
        error instanceof Error ? error.message : "Email sign-in failed.",
      );
    } finally {
      setAuthBusy(false);
    }
  }

  async function signInWithGoogle() {
    setAuthBusy(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });
      if (result.error)
        throw new Error(result.error.message ?? "Google sign-in failed.");
    } catch (error) {
      console.error("Google sign-in failed", error);
      toast.error(
        error instanceof Error ? error.message : "Google sign-in failed.",
      );
      setAuthBusy(false);
    }
  }

  async function signOut() {
    setAuthBusy(true);
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message ?? "Sign-out failed.");
      setAvailableYards([]);
      setIsDeveloper(false);
      setAccountMessage("");
      setApplicationMessage("");
      setSignInOpen(false);
      lastResolvedUser.current = "";
      toast.success("Signed out.");
    } catch (error) {
      console.error("Sign-out failed", error);
      toast.error(error instanceof Error ? error.message : "Sign-out failed.");
    } finally {
      setAuthBusy(false);
    }
  }

  function openWorkspace() {
    if (isDeveloper) {
      window.location.assign("/developer");
    } else if (availableYards.length === 1) {
      window.location.assign(portalUrl(availableYards[0]!));
    } else if (availableYards.length > 1) {
      setYardPickerOpen(true);
    }
  }

  async function submitTemporaryPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthBusy(true);
    try {
      await changePassword({
        data: {
          currentPassword: temporaryPassword,
          newPassword,
        },
      });
      setTemporaryPassword("");
      setNewPassword("");
      toast.success("Password updated. You can now open your yard portal.");
      window.location.reload();
    } catch (error) {
      console.error("Could not change temporary password", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update your password.",
      );
      setAuthBusy(false);
    }
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setApplicationBusy(true);
    setApplicationMessage("");
    try {
      const requestType =
        activeTab === "yard"
          ? "yard_registration"
          : String(form.get("partnershipType"));
      if (requestType === "yard_registration") {
        if (!session || session.user.mustChangePassword) {
          if (!session) setEmail(String(form.get("email")));
          sessionStorage.setItem(
            "yard-registration-draft",
            JSON.stringify({
              yardName: String(form.get("yardName")),
              location: String(form.get("location")),
              fullName: String(form.get("fullName")),
              phone: String(form.get("phone")),
              selectedPlanTier: String(form.get("selectedPlanTier")),
              notes: String(form.get("notes")),
            }),
          );
          setSignInOpen(true);
          setAccountMessage(
            session
              ? "Update your temporary password before submitting your yard registration."
              : "Sign in with Google before submitting. Your application will be linked to that account so you can check its progress later.",
          );
          return;
        }
        await submitYardApplication({
          data: {
            fullName: String(form.get("fullName")),
            phone: String(form.get("phone")),
            yardName: String(form.get("yardName")),
            location: String(form.get("location")),
            selectedPlanTier: String(form.get("selectedPlanTier")) as
              "growth" | "pro" | "enterprise",
            notes: String(form.get("notes")) || null,
          },
        });
      } else {
        await submitApplication({
          data: {
            requestType: requestType as
              "independent_broker" | "referral_partner",
            fullName: String(form.get("fullName")),
            email: String(form.get("email")),
            phone: String(form.get("phone")),
            location: String(form.get("location")),
            notes: String(form.get("notes")) || null,
          },
        });
      }
      sessionStorage.removeItem("yard-registration-draft");
      formElement.reset();
      setApplicationMessage(
        "Thanks for applying. Your request is saved, and our team will be in touch shortly.",
      );
      setAccountMessage("");
    } catch (error) {
      console.error("Could not submit the VroomLink application", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your request. Please try again.",
      );
    } finally {
      setApplicationBusy(false);
    }
  }

  function openApplication(tab: ApplicationTab) {
    setActiveTab(tab);
    document
      .getElementById("apply")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10";
  const labelClass = "block space-y-2 text-sm font-semibold text-slate-700";
  return (
    <div className="min-h-screen bg-[#f7faf9] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight"
          >
            Vroom<span className="text-[#14b8a6]">Link</span>
          </a>
          <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a className="transition hover:text-teal-700" href="#how-it-works">
              How It Works
            </a>
            <a className="transition hover:text-teal-700" href="#tiers">
              Tiers
            </a>
            <a className="transition hover:text-teal-700" href="#partnerships">
              Partnerships
            </a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <InstallAppButton />
            {session && (isDeveloper || availableYards.length > 0) && (
              <button
                type="button"
                onClick={openWorkspace}
                className="hidden h-11 rounded-xl bg-teal-300 px-4 text-sm font-bold text-[#092d32] shadow-[0_0_24px_rgba(94,234,212,0.35)] transition hover:bg-teal-200 sm:inline-flex sm:items-center"
              >
                Open Workspace →
              </button>
            )}
            <button
              type="button"
              onClick={() => openApplication("partner")}
              className="hidden h-11 rounded-xl border border-teal-600 px-4 text-sm font-bold text-teal-700 transition hover:bg-teal-50 sm:inline-flex"
            >
              Partner With Us
            </button>
            {session ? (
              <button
                type="button"
                onClick={() => setSignInOpen(true)}
                aria-label={`Account menu for ${session.user.email ?? session.user.name ?? "signed-in user"}`}
                title={session.user.email ?? session.user.name ?? "Account"}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-teal-800 shadow-sm outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Avatar className="h-full w-full">
                  <AvatarImage
                    src={session.user.image ?? undefined}
                    alt=""
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback className="bg-teal-100">
                    {session.user.email?.trim().charAt(0).toUpperCase() ||
                      session.user.name?.trim().charAt(0).toUpperCase() ||
                      "U"}
                  </AvatarFallback>
                </Avatar>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSignInOpen(true)}
                className="h-11 rounded-xl bg-[#14b8a6] px-5 text-sm font-bold text-white shadow-sm shadow-teal-900/10 transition hover:bg-teal-700"
              >
                Sign In
              </button>
            )}
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="relative overflow-hidden bg-[#092d32] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(20,184,166,0.22),transparent_38%),linear-gradient(120deg,transparent_45%,rgba(255,255,255,0.035)_45%,transparent_45.2%)]" />
          <div
            aria-hidden="true"
            className="showroom-ambient pointer-events-none absolute inset-0"
          >
            <div className="showroom-grid absolute inset-0" />
            <div className="showroom-orb showroom-orb-teal absolute rounded-full blur-3xl" />
            <div className="showroom-orb showroom-orb-amber absolute rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-200">
                The operating system for car yards
              </p>
              <h1 className="mt-7 font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-6xl">
                One Operating System for Your Entire Car Yard.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                Track imports from Japan to Mombasa, manage yard stock, empower
                brokers with QR links, and protect your profit margins—all in
                one place.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                {session && (isDeveloper || availableYards.length > 0) && (
                  <button
                    type="button"
                    onClick={openWorkspace}
                    className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-teal-300 px-6 text-sm font-bold text-[#092d32] shadow-[0_0_28px_rgba(94,234,212,0.38)] transition hover:bg-teal-200"
                  >
                    Open Workspace →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openApplication("yard")}
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-[#14b8a6] px-6 text-sm font-bold text-white transition hover:bg-teal-500"
                >
                  Register Your Car Yard <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSignInOpen(true)}
                  className="inline-flex h-13 items-center justify-center rounded-xl border border-white/25 px-6 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Sign In to Your Portal
                </button>
              </div>
              <div className="mt-8 flex items-center gap-2 text-sm text-slate-300">
                <Check className="h-4 w-4 text-teal-300" />
                Built for the way Kenya&apos;s car yards work
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="absolute -inset-5 rounded-[32px] bg-teal-400/10 blur-2xl" />
              <div className="relative rounded-[26px] border border-white/15 bg-[#103d42] p-5 shadow-2xl shadow-black/30 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-teal-200">
                      Yard overview
                    </p>
                    <h2 className="mt-2 text-xl font-bold">
                      Your stock, in motion
                    </h2>
                  </div>
                  <span className="rounded-full bg-teal-300/15 px-3 py-1 text-xs font-bold text-teal-200">
                    Preview
                  </span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/[0.07] p-4">
                    <p className="text-xs text-slate-300">
                      Vehicles in pipeline
                    </p>
                    <p className="mt-2 text-3xl font-bold">24</p>
                    <p className="mt-1 text-xs text-teal-200">
                      Across 4 import stages
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/[0.07] p-4">
                    <p className="text-xs text-slate-300">Deals to review</p>
                    <p className="mt-2 text-3xl font-bold">03</p>
                    <p className="mt-1 text-xs text-amber-200">
                      Owner approval queue
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl bg-white/[0.07] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold">Import pipeline</p>
                    <span className="text-xs text-slate-400">This month</span>
                  </div>
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {[
                      ["Purchased", "06"],
                      ["Ocean", "08"],
                      ["Port", "04"],
                      ["In Yard", "06"],
                    ].map(([label, count], index) => (
                      <div key={label} className="min-w-0">
                        <div className="flex h-2 overflow-hidden rounded-full bg-white/10">
                          <span
                            className="rounded-full bg-teal-400"
                            style={{ width: `${[70, 88, 42, 60][index]}%` }}
                          />
                        </div>
                        <p className="mt-3 text-lg font-bold">{count}</p>
                        <p className="truncate text-[10px] text-slate-300 sm:text-xs">
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-300/15 text-teal-200">
                      <QrCode className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">Your digital showroom</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Stock links, ready to share
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-teal-200" />
                </div>
              </div>
              <div className="absolute -bottom-6 -left-7 hidden rounded-2xl border border-white/15 bg-[#164a4c] p-4 shadow-xl sm:block">
                <p className="text-xs text-slate-300">
                  Every role, one source of truth
                </p>
                <div className="mt-2 flex -space-x-2">
                  {["O", "M", "B", "S"].map((item) => (
                    <span
                      key={item}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#164a4c] bg-teal-300 text-xs font-bold text-[#092d32]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-teal-700">
              One connected yard
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Built for every role
            </h2>
            <p className="mt-4 text-slate-600">
              Give every person the right tools and keep the whole operation in
              sync.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {roleCards.map(({ name, description, icon: Icon }, index) => (
              <article
                key={name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${index % 2 ? "bg-amber-50 text-amber-700" : "bg-teal-50 text-teal-700"}`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{name}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="tiers"
          className="scroll-mt-24 border-y border-slate-200 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-teal-700">
                Three plans, built for growth
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Choose your VroomLink plan
              </h2>
              <p className="mt-4 text-slate-600">
                Monthly subscriptions and one-time onboarding fees in Kenyan
                shillings.
              </p>
            </div>
            <div className="mt-12">
              <BillingPlans onSelect={() => openApplication("yard")} />
            </div>
          </div>
        </section>

        <section
          id="partnerships"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="pt-4">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-teal-700">
                Let&apos;s work together
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Join the VroomLink network
              </h2>
              <p className="mt-5 leading-7 text-slate-600">
                Register your yard, sell stock as an independent broker, or help
                more yards get online as a referral partner.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  [
                    "For car yards",
                    "Bring your stock, team, and showroom together.",
                  ],
                  [
                    "For independent brokers",
                    "Connect buyers with approved yard stock.",
                  ],
                  [
                    "For referral partners",
                    "Help yards onboard and grow their digital reach.",
                  ],
                ].map(([title, detail]) => (
                  <div key={title} className="flex gap-3">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">{title}</h3>
                      <p className="mt-1 text-sm text-slate-600">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div
              id="apply"
              className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8"
            >
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("yard");
                    setApplicationMessage("");
                  }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold ${activeTab === "yard" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  Register a Yard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("partner");
                    setApplicationMessage("");
                  }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold ${activeTab === "partner" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  Become a Partner
                </button>
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-bold">
                  {activeTab === "yard"
                    ? "Register a Car Yard"
                    : "Partner With VroomLink"}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Share a few details and our team will follow up with you.
                </p>
              </div>
              {accountMessage && (
                <p
                  role="status"
                  className="mt-5 whitespace-pre-line rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-900"
                >
                  {accountMessage}
                </p>
              )}
              {applicationMessage ? (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm leading-6 text-teal-900"
                >
                  <p className="font-bold">Request received</p>
                  <p className="mt-1">{applicationMessage}</p>
                </div>
              ) : (
                <form
                  ref={applicationForm}
                  onSubmit={submitForm}
                  className="mt-6 grid gap-4 sm:grid-cols-2"
                >
                  {activeTab === "yard" ? (
                    <>
                      <label className={labelClass}>
                        Yard Name
                        <input
                          name="yardName"
                          required
                          minLength={2}
                          maxLength={120}
                          className={inputClass}
                          placeholder="e.g., Riverside Motors"
                        />
                      </label>
                      <label className={labelClass}>
                        Location
                        <input
                          name="location"
                          required
                          minLength={2}
                          maxLength={160}
                          className={inputClass}
                          placeholder="Kiambu Rd, Mombasa Rd, Nakuru"
                        />
                      </label>
                      <label className={labelClass}>
                        Contact Person
                        <input
                          name="fullName"
                          required
                          minLength={2}
                          maxLength={160}
                          className={inputClass}
                          autoComplete="name"
                          placeholder="Your full name"
                        />
                      </label>
                      <label className={labelClass}>
                        Phone / WhatsApp
                        <input
                          name="phone"
                          type="tel"
                          required
                          minLength={7}
                          maxLength={24}
                          className={inputClass}
                          autoComplete="tel"
                          placeholder="+254 7XX XXX XXX"
                        />
                      </label>
                      <label className={labelClass}>
                        Email
                        <input
                          ref={formEmail}
                          name="email"
                          type="email"
                          required
                          maxLength={254}
                          className={inputClass}
                          autoComplete="email"
                          value={session?.user.email ?? email}
                          readOnly={Boolean(session)}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@youryard.co.ke"
                        />
                      </label>
                      <label className={labelClass}>
                        Selected Billing Plan
                        <select
                          name="selectedPlanTier"
                          className={inputClass}
                          defaultValue="growth"
                        >
                          <option value="growth">Growth</option>
                          <option value="pro">Pro Yard</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </label>
                      <label className={`${labelClass} sm:col-span-2`}>
                        Notes (optional)
                        <textarea
                          name="notes"
                          maxLength={1000}
                          rows={3}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                          placeholder="Anything our onboarding team should know?"
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label className={`${labelClass} sm:col-span-2`}>
                        Partnership Type
                        <select
                          name="partnershipType"
                          className={inputClass}
                          defaultValue="independent_broker"
                        >
                          <option value="independent_broker">
                            Independent Car Broker (Sell Yard Stock)
                          </option>
                          <option value="referral_partner">
                            Referral / Onboarding Partner (Refer Car Yards)
                          </option>
                        </select>
                      </label>
                      <label className={labelClass}>
                        Full Name
                        <input
                          name="fullName"
                          required
                          minLength={2}
                          maxLength={160}
                          className={inputClass}
                          autoComplete="name"
                          placeholder="Your full name"
                        />
                      </label>
                      <label className={labelClass}>
                        Phone / WhatsApp
                        <input
                          name="phone"
                          type="tel"
                          required
                          minLength={7}
                          maxLength={24}
                          className={inputClass}
                          autoComplete="tel"
                          placeholder="+254 7XX XXX XXX"
                        />
                      </label>
                      <label className={labelClass}>
                        Email
                        <input
                          name="email"
                          type="email"
                          required
                          maxLength={254}
                          className={inputClass}
                          autoComplete="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                        />
                      </label>
                      <label className={labelClass}>
                        City / Area
                        <input
                          name="location"
                          required
                          minLength={2}
                          maxLength={160}
                          className={inputClass}
                          placeholder="Nairobi, Nakuru, Mombasa..."
                        />
                      </label>
                      <label className={`${labelClass} sm:col-span-2`}>
                        Brief Experience / Notes
                        <textarea
                          name="notes"
                          maxLength={1000}
                          rows={3}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                          placeholder="Tell us a little about your experience or network."
                        />
                      </label>
                    </>
                  )}
                  <button
                    type="submit"
                    disabled={applicationBusy}
                    className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#14b8a6] px-5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
                  >
                    {applicationBusy
                      ? "Submitting..."
                      : activeTab === "yard"
                        ? "Submit Yard Application"
                        : "Submit Partner Application"}
                    {!applicationBusy && <ArrowRight className="h-4 w-4" />}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-display text-lg font-bold text-slate-900">
            Vroom<span className="text-[#14b8a6]">Link</span>
          </p>
          <p>One connected platform for Kenya&apos;s car yards.</p>
          <a
            href="#top"
            className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
          >
            Back to top <ArrowDown className="h-4 w-4 rotate-180" />
          </a>
        </div>
      </footer>

      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {session
                ? "Your VroomLink account"
                : "Sign in to your VroomLink portal"}
            </DialogTitle>
            <DialogDescription>
              {session
                ? "Manage your signed-in account and continue to your portal."
                : "Sign in with Google to submit a yard registration. New applicants can create an account with Google."}
            </DialogDescription>
          </DialogHeader>
          {session?.user.mustChangePassword ? (
            <form onSubmit={submitTemporaryPassword} className="space-y-3">
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-900">
                Your temporary password must be replaced before you continue.
              </p>
              <label className={labelClass}>
                Temporary password
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={temporaryPassword}
                  onChange={(event) => setTemporaryPassword(event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className={inputClass}
                />
              </label>
              <button
                type="submit"
                disabled={authBusy}
                className="h-11 w-full rounded-xl bg-[#14b8a6] font-bold text-white disabled:opacity-50"
              >
                {authBusy ? "Updating password..." : "Update password"}
              </button>
            </form>
          ) : session ? (
            <div className="space-y-4">
              <div className="flex min-w-0 items-center gap-3 rounded-xl bg-slate-50 p-3">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage
                    src={session.user.image ?? undefined}
                    alt=""
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback className="bg-teal-100 text-teal-800">
                    {session.user.email?.trim().charAt(0).toUpperCase() ||
                      session.user.name?.trim().charAt(0).toUpperCase() ||
                      "U"}
                  </AvatarFallback>
                </Avatar>
                <p className="truncate text-sm text-slate-700">
                  {session.user.email ?? session.user.name ?? "Signed in"}
                </p>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void checkPortalAccess()}
                className="h-11 w-full rounded-xl bg-[#14b8a6] font-bold text-white disabled:opacity-50"
              >
                {authBusy ? "Checking access..." : "Continue to your portal"}
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOut()}
                className="h-11 w-full rounded-xl border border-slate-200 font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                {authBusy ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Continue with Google
              </button>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                or use email or username
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <form onSubmit={signInWithEmail} className="space-y-3">
                <label className={labelClass}>
                  Email or Username
                  <input
                    type="text"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Password
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClass}
                  />
                </label>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="h-11 w-full rounded-xl bg-[#14b8a6] font-bold text-white disabled:opacity-50"
                >
                  {authBusy ? "Signing in..." : "Sign in"}
                </button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={yardPickerOpen} onOpenChange={setYardPickerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Choose a yard portal</DialogTitle>
            <DialogDescription>
              You have approved access to more than one yard. Select the yard
              and role you want to open.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {availableYards.map((yard) => (
              <button
                key={`${yard.dealerId}-${yard.role}`}
                type="button"
                onClick={() => window.location.assign(portalUrl(yard))}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-teal-500 hover:bg-teal-50"
              >
                <span>
                  <span className="block font-bold text-slate-900">
                    {yard.yardName}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {yard.role.replaceAll("_", " ").toLowerCase()}
                  </span>
                  {yard.subscriptionLocked && (
                    <span className="mt-1 block text-xs font-semibold text-red-700">
                      Subscription expired · workspace locked
                    </span>
                  )}
                </span>
                <ArrowRight className="h-4 w-4 text-teal-700" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
