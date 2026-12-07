import { createFileRoute, redirect } from "@tanstack/react-router";
import { SalespersonWorkspace } from "@/components/SalespersonWorkspace";

export const Route = createFileRoute("/sales")({
  beforeLoad: ({ context }) => {
    if (!context.customDomainYard) throw redirect({ to: "/salesperson" });
  },
  head: () => ({ meta: [{ title: "Salesperson Workspace" }] }),
  component: SalespersonWorkspace,
});
