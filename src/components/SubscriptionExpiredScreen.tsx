import { BillingPanel } from "@/components/BillingPanel";
import { PortalShell } from "@/components/PortalShell";

export function SubscriptionExpiredScreen({
  owner,
  yardName,
  yardSlug,
}: {
  owner: boolean;
  yardName?: string;
  yardSlug?: string;
}) {
  return (
    <PortalShell
      yardSlug={yardSlug}
      title={
        owner ? "Subscription Ended — Choose a Plan & Pay" : "Workspace locked"
      }
      description={yardName ? `${yardName} workspace` : "Yard workspace"}
    >
      <section
        role="status"
        className="mx-auto max-w-3xl space-y-4 border border-red-200 bg-red-50 p-6 text-red-950"
      >
        <h2 className="text-xl font-bold">Subscription Ended</h2>
        <p>
          {owner
            ? "Your yard workspace is locked. Choose any plan and pay by M-Pesa or card to restore access."
            : "This yard workspace is locked because its subscription is inactive. Ask the owner to renew the subscription."}
        </p>
        {owner ? (
          <BillingPanel paymentOnly />
        ) : (
          <p className="text-sm">
            Workspace data and actions will be available again after payment is
            confirmed.
          </p>
        )}
      </section>
    </PortalShell>
  );
}
