import { useState, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const CONTACT_INFORMATION = {
  company: "Freeman Innovatech Solutions (VroomLink Kenya)",
  location: "Nairobi, Kenya",
  phone: "+254 7XX XXX XXX",
  email: "support@vroomlink.co.ke",
  hours: "Monday – Saturday, 8:00 AM – 6:00 PM EAT",
} as const;

type FooterSection = "about" | "contact" | "terms" | "privacy";

const footerSections: Array<{
  id: FooterSection;
  label: string;
  title: string;
  description: string;
}> = [
  {
    id: "about",
    label: "About Us",
    title: "About VroomLink",
    description:
      "Built in Nairobi for Kenya's dealerships and vehicle importers.",
  },
  {
    id: "contact",
    label: "Contact Us",
    title: "Contact Information",
    description:
      "Speak with the Freeman Innovatech Solutions team for support or onboarding.",
  },
  {
    id: "terms",
    label: "Terms & Conditions",
    title: "Terms & Conditions",
    description:
      "SaaS terms for using VroomLink Kenya dealership workspaces.",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    title: "Privacy Policy",
    description:
      "How VroomLink collects, uses, protects, and retains personal data.",
  },
];

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 text-base font-bold text-slate-900">{children}</h3>
  );
}

function SectionParagraph({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 text-sm leading-6 text-slate-700">{children}</p>
  );
}

function FooterDialogContent({ section }: { section: FooterSection }) {
  if (section === "about") {
    return (
      <div>
        <SectionParagraph>
          VroomLink is built in Nairobi, Kenya by Freeman Innovatech Solutions
          to help car dealerships and vehicle importers operate with clarity from
          sourcing to final yard sale.
        </SectionParagraph>
        <SectionHeading>One connected import journey</SectionHeading>
        <SectionParagraph>
          Track every vehicle from Japan or overseas sourcing through Mombasa
          port clearance and final sale from your yard. VroomLink gives teams a
          shared view of inventory status, costs, ownership, and sales progress.
        </SectionParagraph>
        <SectionHeading>True landed-cost visibility</SectionHeading>
        <SectionParagraph>
          Calculate the true landed cost using CIF + KRA Duty + Port Fees, so
          dealership teams can make informed pricing and margin decisions with
          fewer surprises.
        </SectionParagraph>
        <SectionHeading>Clearer commissions and safer logbooks</SectionHeading>
        <SectionParagraph>
          Keep broker commissions documented to prevent disputes, and protect
          sensitive vehicle logbooks with OTP security for authorised access.
        </SectionParagraph>
      </div>
    );
  }

  if (section === "contact") {
    return (
      <dl className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
        {[
          ["Company", CONTACT_INFORMATION.company],
          ["Location", CONTACT_INFORMATION.location],
          ["Phone / WhatsApp", CONTACT_INFORMATION.phone],
          ["Support & Onboarding Email", CONTACT_INFORMATION.email],
          ["Business Hours", CONTACT_INFORMATION.hours],
        ].map(([label, value]) => (
          <div
            key={label}
            className="grid gap-1 px-4 py-3 sm:grid-cols-[180px_1fr]"
          >
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {label}
            </dt>
            <dd className="text-sm font-medium text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  if (section === "terms") {
    return (
      <div>
        <SectionHeading>1. Subscription and billing</SectionHeading>
        <SectionParagraph>
          VroomLink offers Growth, Pro Yard, and Enterprise subscription tiers.
          A one-time setup or onboarding fee may apply to the selected plan or
          workspace configuration. Monthly subscriptions are billed on their
          monthly billing cycle through M-Pesa Paybill 1455016 or Card. Fees,
          taxes, and applicable setup charges are shown before purchase.
        </SectionParagraph>
        <SectionHeading>2. Non-payment and account suspension</SectionHeading>
        <SectionParagraph>
          If payment is not received by the billing period expiry, the workspace
          may be suspended and access to paid features restricted. Data is
          retained for a stated grace period after suspension, after which it
          may be archived or deleted in line with the Privacy Policy and
          applicable law.
        </SectionParagraph>
        <SectionHeading>3. Yard responsibilities</SectionHeading>
        <SectionParagraph>
          Each yard is responsible for the accuracy of its vehicle listings,
          prices, costs, buyer information, and sales records. The yard must
          have the legal right to upload, store, and share each logbook and any
          other ownership or identification document it adds to VroomLink.
        </SectionParagraph>
        <SectionHeading>4. Acceptable use and liability</SectionHeading>
        <SectionParagraph>
          You must not use VroomLink for fraud, unlawful data collection,
          unauthorised access, infringement, or any activity that violates the
          Laws of Kenya. VroomLink is provided as a business software service;
          to the extent permitted by law, Freeman Innovatech Solutions is not
          liable for indirect losses, unauthorised user conduct, or decisions
          made solely from data supplied by a yard.
        </SectionParagraph>
      </div>
    );
  }

  return (
    <div>
      <SectionHeading>1. Data we collect</SectionHeading>
      <SectionParagraph>
        VroomLink processes yard staff profiles, buyer inquiry and KYC details,
        vehicle records, sales and commission records, and encrypted logbook
        files. We collect only the information needed to operate the relevant
        dealership workspace and provide the requested service.
      </SectionParagraph>
      <SectionHeading>2. How we use data</SectionHeading>
      <SectionParagraph>
        Personal data is used strictly to operate the dealership workspace,
        manage authorised access, send OTP security alerts, process billing
        receipts, provide support, and meet legal or regulatory requirements.
        We do not use workspace data for unrelated marketing.
      </SectionParagraph>
      <SectionHeading>3. Security safeguards</SectionHeading>
      <SectionParagraph>
        VroomLink applies role-based access control, HMAC-hashed OTPs, audit
        logs, TLS encryption in transit, and other reasonable organisational
        and technical safeguards. Access is limited to authorised users and
        purposes.
      </SectionParagraph>
      <SectionHeading>4. Controller, processor, and your rights</SectionHeading>
      <SectionParagraph>
        A yard is the data controller for the customer, buyer, vehicle, and
        logbook data it submits, while Freeman Innovatech Solutions acts as a
        data processor for the VroomLink service. Subject to the Kenya Data
        Protection Act, 2019 and applicable exceptions, you may request access,
        correction, deletion, restriction, or an explanation of processing of
        your personal data by contacting support@vroomlink.co.ke.
      </SectionParagraph>
    </div>
  );
}

export function VroomLinkFooter() {
  const [activeSection, setActiveSection] = useState<FooterSection | null>(
    null,
  );
  const activeDetails = footerSections.find(
    (section) => section.id === activeSection,
  );

  return (
    <>
      <footer className="border-t border-slate-800 bg-[#071c19] text-slate-300">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
            <div className="max-w-xl">
              <p className="font-display text-xl font-bold text-white">
                Vroom<span className="text-[#14b8a6]">Link</span>
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                VroomLink Kenya — Dealership &amp; Import Operations Software
                for Kenyan Car Yards.
              </p>
            </div>
            <nav aria-label="Footer navigation">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-400">
                Quick links
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {footerSections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className="text-left text-sm font-semibold text-slate-300 transition hover:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </nav>
          </div>
          <div className="mt-8 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2026 VroomLink Kenya (Freeman Innovatech Solutions). All rights
              reserved.
            </p>
            <a
              href="#top"
              className="inline-flex items-center gap-1 font-semibold text-teal-400 hover:text-teal-300"
            >
              Back to top <ArrowDown className="h-4 w-4 rotate-180" />
            </a>
          </div>
        </div>
      </footer>

      <Dialog
        open={activeSection !== null}
        onOpenChange={(open) => {
          if (!open) setActiveSection(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto bg-white text-slate-900">
          {activeDetails && (
            <>
              <DialogHeader>
                <DialogTitle className="pr-8 text-xl">
                  {activeDetails.title}
                </DialogTitle>
                <DialogDescription className="text-slate-600">
                  {activeDetails.description}
                </DialogDescription>
              </DialogHeader>
              <FooterDialogContent section={activeDetails.id} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
