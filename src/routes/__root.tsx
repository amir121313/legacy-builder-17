import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
// Imported so Vite hashes them and returns the built URL. Preloading a
// hand-written path would 404 the moment the file content changed.
import latin900 from "../assets/fonts/lato-900-latin.woff2?url";
import openSansVariable from "../assets/fonts/open-sans-variable-latin.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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
          Something went wrong on our end. You can try refreshing or head back home.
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

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Islamic Will Guide | Legacy of Zahra | The Zahra Trust" },
      {
        name: "description",
        content:
          "Request the Islamic Will guide from The Zahra Trust. General information on Shia inheritance, the charitable third, and leaving a gift in your Will. This is not legal advice.",
      },
      { name: "author", content: "The Zahra Trust" },
      { property: "og:site_name", content: "The Zahra Trust" },
      {
        property: "og:title",
        content: "Islamic Will Guide | Legacy of Zahra | The Zahra Trust",
      },
      {
        property: "og:description",
        content:
          "General information for the Shia community on Islamic Wills and leaving a gift in your Will. The Zahra Trust does not draft Wills and does not give legal advice.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Islamic Will Guide | Legacy of Zahra | The Zahra Trust",
      },
      {
        name: "twitter:description",
        content:
          "General information for the Shia community on Islamic Wills and leaving a gift in your Will. The Zahra Trust does not draft Wills and does not give legal advice.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      /*
       * Fonts are self-hosted. See src/styles/tzt-fonts.css for why: the Google
       * Fonts CDN transmits the visitor's IP to a third party on every page view,
       * which is a poor trade for a UK charity page that collects personal data,
       * and it also put two extra DNS lookups and TLS handshakes in front of
       * first paint. The preconnects it needed are gone with it.
       *
       * Only the two faces used above the fold are preloaded. Preloading all six
       * would compete with the hero image for bandwidth and make LCP worse, which
       * is the usual way this optimisation backfires.
       */
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: latin900,
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: openSansVariable,
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
