import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BrokerDashboard } from "@/routes/broker";
import { DealerWorkspace } from "@/routes/dealer";
import { SalespersonWorkspace } from "@/components/SalespersonWorkspace";
import { SubscriptionExpiredScreen } from "@/components/SubscriptionExpiredScreen";
import { YardMaintenanceScreen } from "@/components/MaintenanceScreen";
import { resolveYardPortalAccess } from "@/lib/railway-admin.functions";

const portalRoles = z.enum(["owner", "manager", "sales", "broker"]);

export const Route = createFileRoute("/y/$slug/$role")({
  loader: ({ params }) =>
    resolveYardPortalAccess({
      data: { slug: params.slug, role: portalRoles.parse(params.role) },
    }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.yardName} ${loaderData.role.replaceAll("_", " ")} Portal`
          : "Yard Portal",
      },
    ],
  }),
  component: YardPortal,
});

function YardPortal() {
  const { slug } = Route.useParams();
  const {
    dealerId,
    role,
    yardName,
    subscriptionLocked,
    isShutDown,
  } = Route.useLoaderData();
  if (isShutDown)
    return <YardMaintenanceScreen yardName={yardName} />;
  if (subscriptionLocked) {
    return (
      <SubscriptionExpiredScreen
        owner={role === "OWNER"}
        yardName={yardName}
        yardSlug={slug}
      />
    );
  }
  if (role === "OWNER" || role === "YARD_MANAGER") {
    return <DealerWorkspace expectedRole={role} dealerId={dealerId} />;
  }
  if (role === "SALESPERSON") {
    return <SalespersonWorkspace yardId={dealerId} />;
  }
  return <BrokerDashboard initialYardId={dealerId} />;
}
