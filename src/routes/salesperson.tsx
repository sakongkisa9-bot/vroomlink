import { createFileRoute } from "@tanstack/react-router";
import { SalespersonWorkspace } from "@/components/SalespersonWorkspace";

export const Route = createFileRoute("/salesperson")({
  head: () => ({ meta: [{ title: "Salesperson Workspace | VroomLink" }] }),
  component: SalespersonWorkspace,
});
