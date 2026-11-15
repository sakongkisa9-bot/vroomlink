import { createFileRoute } from "@tanstack/react-router";
import { DealerWorkspace } from "./dealer";

export const Route = createFileRoute("/manager")({
  head: () => ({ meta: [{ title: "Yard Manager Workspace | VroomLink" }] }),
  component: () => <DealerWorkspace expectedRole="YARD_MANAGER" />,
});
