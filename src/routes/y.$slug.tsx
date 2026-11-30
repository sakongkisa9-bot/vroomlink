import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/y/$slug")({
  component: () => <Outlet />,
});
