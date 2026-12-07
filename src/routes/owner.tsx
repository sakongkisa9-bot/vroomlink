import { createFileRoute, redirect } from "@tanstack/react-router";
import { DealerWorkspace } from "./dealer";

export const Route = createFileRoute("/owner")({
  beforeLoad: ({ context }) => {
    if (!context.customDomainYard) throw redirect({ to: "/dealer" });
  },
  head: () => ({ meta: [{ title: "Owner Workspace" }] }),
  component: () => <DealerWorkspace expectedRole="OWNER" />,
});
