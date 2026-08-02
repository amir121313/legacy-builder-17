/**
 * Internal "review mode" flag.
 *
 * Returns true when the build is a dev build, OR when the page is opened with
 * ?review=1 (which we remember in localStorage). This lets Khalil and Sarah see
 * the internal review badges on the deployed (noindex) preview by appending
 * ?review=1 to the URL, while public donors never see them. Use ?review=0 to
 * turn it back off.
 */
export function isReviewMode(): boolean {
  try {
    // import.meta.env.DEV is true under a Vite dev server, false in a build.
    // Guarded so the file also works under bundlers without import.meta.env.
    if ((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("review") === "1") window.localStorage.setItem("loz-review", "1");
    if (params.get("review") === "0") window.localStorage.removeItem("loz-review");
    return window.localStorage.getItem("loz-review") === "1";
  } catch {
    return false;
  }
}
