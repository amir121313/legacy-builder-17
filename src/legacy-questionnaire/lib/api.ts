import { NETLIFY_FORM_NAME } from "./fields";
import type { FormValues } from "../steps/types";

/**
 * Submit handler wired to Netlify Forms, no backend required.
 *
 * Netlify detects the form fields from the hidden static <form> in
 * public/__forms.html at deploy time. Here we POST the same form name with an
 * application/x-www-form-urlencoded body to that file's path, which Netlify
 * captures and shows under Site → Forms. Region and the Legacy Circle opt-in
 * travel as ordinary fields.
 *
 * Locally (vite dev) /__forms.html is served as a static asset (200) and no
 * submission is recorded, we still resolve so development is not blocked. On
 * the deployed site the same code captures the submission for real.
 */

const SUBMIT_ENDPOINT = "/__forms.html";

const encode = (data: Record<string, string>) =>
  Object.keys(data)
    .map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(data[k]))
    .join("&");

export interface SubmitResult {
  ok: boolean;
  captured: boolean;
}

export async function submitWillIntake(values: FormValues): Promise<SubmitResult> {
  const source =
    (import.meta as unknown as { env?: { VITE_SOURCE_TAG?: string } }).env?.VITE_SOURCE_TAG ||
    "legacy-of-zahra-form";

  const regionCode = values.submissionRegion ?? values.region ?? "UK";
  // TODO: confirm per-region destination / mailing list / legacy inbox with
  // Sarah + Mehak before launch (Khalil changes 3 + 7). For now we tag the
  // payload so submissions can be filtered by region in the Netlify inbox.
  const notifyInbox = "legacy@zahratrust.com";

  // Flatten to strings, Netlify Forms stores text fields.
  const flat: Record<string, string> = {
    "form-name": NETLIFY_FORM_NAME,
    source,
    submissionRegion: regionCode,
    notifyInbox,
    // Prominent follow-up flag when the supporter picked "more information first".
    wantsMoreInfo: values.wantsMoreInfo === "yes" ? "yes" : "no",
  };
  Object.entries(values).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    flat[k] = String(v);
  });

  try {
    const res = await fetch(SUBMIT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: encode(flat),
    });
    return { ok: res.ok, captured: res.ok };
  } catch {
    console.info("[dev] would submit to Netlify Forms:", flat);
    return { ok: true, captured: false };
  }
}
