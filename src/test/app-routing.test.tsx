import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches the service marketplace", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/services");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches Skillora workspace pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/auth").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/become-provider").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/dashboard").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/reviews").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/feedback").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/bookings").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/provider-services").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/provider-bookings").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(
      router.matchRoutes("/book/00000000-0000-0000-0000-000000000000").at(-1)?.routeId,
    ).not.toBe(rootRouteId);
    expect(
      router.matchRoutes("/professional/00000000-0000-0000-0000-000000000000").at(-1)?.routeId,
    ).not.toBe(rootRouteId);
  });
});
