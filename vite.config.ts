// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    build: {
      /*
       * Never inline assets as base64 data URIs.
       *
       * Vite's 4KB default was inlining the smallest variant of every responsive
       * image directly into srcset, which is actively harmful here:
       *
       *   - It added roughly 12.7KB of base64 to the rendered HTML, on every page
       *     view, growing the document by about 18 per cent.
       *   - Those bytes were for images marked loading="lazy" and sitting below
       *     the fold, so inlining forced exactly the payload that lazy loading
       *     exists to defer.
       *   - A data URI cannot be cached separately, so the same bytes were re-sent
       *     with every HTML response instead of being served once and reused.
       *
       * Emitting real files makes them hashed, immutable and cacheable, which is
       * what the immutable Cache-Control header on /assets/* is for.
       */
      assetsInlineLimit: 0,
    },
  },
});
