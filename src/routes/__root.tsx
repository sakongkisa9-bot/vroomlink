import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type CSSProperties, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import {
  getSystemStatus,
  resolveCustomDomainYard,
} from "../lib/catalog.functions";
import { MaintenanceScreen } from "../components/MaintenanceScreen";
import { PortalAccessGate } from "../components/PortalAccessGate";
import { PwaInstallProvider } from "../hooks/use-pwa-install";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#14b8a6" },
        { title: "VroomLink — Cars in Kenya" },
        {
          name: "description",
          content:
            "Browse cars in yards and on the ocean from trusted Kenyan dealers.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        {
          rel: "manifest",
          href: "/manifest.webmanifest",
        },
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
        { rel: "icon", href: "/icon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/icon-192.png" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@600;700&display=swap",
        },
      ],
    }),
    // Global kill-switch gate: every page checks the system flag before rendering.
    beforeLoad: async () => {
      const { active } = await getSystemStatus();
      const customDomainYard = active ? await resolveCustomDomainYard() : null;
      return { systemActive: active, customDomainYard };
    },
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <PwaInstallProvider>{children}</PwaInstallProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient, systemActive, customDomainYard } =
    Route.useRouteContext();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    void navigator.serviceWorker
      .register("/firebase-messaging-sw.js")
      .catch((error: unknown) => {
        console.error("Could not register the service worker", error);
      });
  }, []);

  const isPublicMarketPath =
    pathname === "/" ||
    pathname.startsWith("/cars/") ||
    pathname.startsWith("/yard/") ||
    pathname.startsWith("/y/");

  if (!systemActive && pathname !== "/developer") {
    return isPublicMarketPath ? (
      <MaintenanceScreen />
    ) : (
      <QueryClientProvider client={queryClient}>
        <PortalAccessGate>
          <MaintenanceScreen />
        </PortalAccessGate>
        <Toaster richColors />
      </QueryClientProvider>
    );
  }

  const brandStyle = customDomainYard
    ? ({ "--brand-primary": customDomainYard.brandColor } as CSSProperties)
    : undefined;

  return (
    <QueryClientProvider client={queryClient}>
      <div
        className={customDomainYard ? "white-label-theme" : undefined}
        style={brandStyle}
      >
        {isPublicMarketPath ? (
          <Outlet />
        ) : (
          <PortalAccessGate>
            <Outlet />
          </PortalAccessGate>
        )}
      </div>
      <Toaster richColors />
    </QueryClientProvider>
  );
}
