import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches the owner and salesperson workspaces and yard marketplaces", () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    expect(router.matchRoutes("/y/example-yard").at(-1)?.routeId).toBe(
      "/y/$slug/",
    );
    expect(router.matchRoutes("/salesperson").at(-1)?.routeId).toBe(
      "/salesperson",
    );
    expect(router.matchRoutes("/dealer").at(-1)?.routeId).toBe("/dealer");
  });

  it("matches a role-specific yard portal", () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const ownerMatches = router.matchRoutes("/y/example-yard/owner");
    const brokerMatches = router.matchRoutes("/y/example-yard/broker");

    expect(ownerMatches.at(-1)?.routeId).toBe("/y/$slug/$role");
    expect(brokerMatches.at(-1)?.routeId).toBe("/y/$slug/$role");
    expect(ownerMatches.map((match) => match.routeId)).not.toContain(
      "/y/$slug/",
    );
  });
});
