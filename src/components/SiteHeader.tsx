import { useEffect, useState } from "react";
import { Link, useRouteContext } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { InstallAppButton } from "@/components/InstallAppButton";
import { PortalAuthControl } from "@/components/PortalAuthControl";
import { authClient } from "@/integrations/auth-client";
import { resolveAuthenticatedPortalAccess } from "@/lib/railway-admin.functions";

type WorkspaceDestination =
  | { kind: "developer" }
  | {
      kind: "yard";
      slug: string;
      role: "owner" | "manager" | "sales" | "broker";
    };

const workspaceRoleRoutes = {
  OWNER: "owner",
  YARD_MANAGER: "manager",
  SALESPERSON: "sales",
  BROKER: "broker",
} as const;

export function SiteHeader({
  q,
  onSearch,
  preferredYardSlug,
}: {
  q?: string | undefined;
  onSearch?: (q: string) => void;
  preferredYardSlug?: string | undefined;
}) {
  const { data: session } = authClient.useSession();
  const { customDomainYard } = useRouteContext({ from: "__root__" });
  const resolveAccess = useServerFn(resolveAuthenticatedPortalAccess);
  const [workspace, setWorkspace] = useState<WorkspaceDestination | null>(null);

  useEffect(() => {
    if (!session) {
      setWorkspace(null);
      return;
    }

    setWorkspace(null);
    let active = true;
    resolveAccess()
      .then((access) => {
        if (!active) return;
        const targetYardSlug = customDomainYard?.slug ?? preferredYardSlug;
        const preferredYard = targetYardSlug
          ? access.yards.find((item) => item.slug === targetYardSlug)
          : undefined;
        if (preferredYard) {
          setWorkspace({
            kind: "yard",
            slug: preferredYard.slug,
            role: workspaceRoleRoutes[preferredYard.role],
          });
          return;
        }

        if (access.isDeveloper) {
          setWorkspace({ kind: "developer" });
          return;
        }

        const yard = (
          ["OWNER", "YARD_MANAGER", "SALESPERSON", "BROKER"] as const
        )
          .map((role) => access.yards.find((item) => item.role === role))
          .find((item) => item !== undefined);
        setWorkspace(
          yard
            ? {
                kind: "yard",
                slug: yard.slug,
                role: workspaceRoleRoutes[yard.role],
              }
            : null,
        );
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Could not resolve workspace access", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load your workspace.",
        );
      });

    return () => {
      active = false;
    };
  }, [customDomainYard?.slug, preferredYardSlug, resolveAccess, session]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:gap-4 sm:py-0">
        {customDomainYard ? (
          <Link
            to="/"
            search={{}}
            className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-foreground"
          >
            {customDomainYard.logoUrl && (
              <img
                src={customDomainYard.logoUrl}
                alt=""
                className="h-9 w-9 rounded-full object-cover"
              />
            )}
            <span>{customDomainYard.name}</span>
          </Link>
        ) : (
          <Link
            to="/"
            search={{}}
            className="font-display text-xl font-bold tracking-tight text-foreground"
          >
            Vroom<span className="text-primary">Link</span>
          </Link>
        )}
        {onSearch && (
          <label className="relative order-last flex w-full basis-full items-center sm:order-none sm:ml-auto sm:w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
            <input
              defaultValue={q}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search make, model, year…"
              className="h-10 w-full rounded-full border bg-card pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
          {!customDomainYard && <InstallAppButton />}
          {workspace?.kind === "developer" && (
            <Link
              to="/developer"
              className="inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-3 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
            >
              My Workspace
            </Link>
          )}
          {workspace?.kind === "yard" &&
            (customDomainYard?.slug === workspace.slug ? (
              <Link
                to={`/${workspace.role}`}
                className="inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-3 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
              >
                My Workspace
              </Link>
            ) : (
              <Link
                to="/y/$slug/$role"
                params={{ slug: workspace.slug, role: workspace.role }}
                className="inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-3 py-2 text-sm font-semibold shadow-sm outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
              >
                My Workspace
              </Link>
            ))}
          <PortalAuthControl whiteLabel={Boolean(customDomainYard)} />
        </div>
      </div>
    </header>
  );
}
