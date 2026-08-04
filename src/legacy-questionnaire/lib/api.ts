import { NETLIFY_FORM_NAME } from "./fields";
import { subscribeToMailchimp } from "@/lib/mailchimp.functions";
import type { FormValues } from "../steps/types";

/**
 * Questionnaire submission. Two destinations, deliberately.
 *
 * 1. NETLIFY FORMS holds the full intake record: every answer, as text, in an
 *    inbox the TZT team can read and export. No backend, no secrets. Netlify
 *    registers the form and its field list from the static public/__forms.html
 *    at deploy time, and this POSTs to that file's path. That file is generated
 *    from FIELD_NAMES (`npm run gen:forms`) because Netlify silently drops any
 *    field the static form did not declare.
 *
 * 2. MAILCHIMP / BEACON gets the person: email, name, phone, and the
 *    LEGACY-WILL-FORM-COMPLETE tag. Per the Farzan workflow call, that tag is
 *    what syncs to Beacon and creates the call task for Fatima. Without it a
 *    completed questionnaire sits in a forms inbox and nobody is prompted to
 *    follow up, which for the highest value action on the site is the whole
 *    point of collecting it.
 *
 * The two are independent on purpose, and the intake record is the one that must
 * not be lost. They run concurrently and are reported separately, so a
 * Mailchimp outage cannot cost us the answers and a Netlify Forms problem
 * cannot cost us the lead. The user sees an error only if the intake record
 * itself failed.
 *
 * Local dev: /__forms.html is served as an ordinary static asset, so the POST
 * returns 200 and nothing is recorded. `captured` reports which is which so a
 * developer is never misled into thinking a submission was stored.
 */

const SUBMIT_ENDPOINT = "/__forms.html";

const encode = (data: Record<string, string>) =>
  Object.keys(data)
    .map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(data[k]))
    .join("&");

export interface SubmitResult {
  /** The intake record was accepted. This is what gates the thank-you screen. */
  ok: boolean;
  /** True only when a real Netlify deployment stored the submission. */
  captured: boolean;
  /** Whether the Beacon tag was applied. A false here is recoverable by hand. */
  crmSynced: boolean;
}

/** Netlify Forms stores text, so every value is flattened to a string. */
function buildIntakePayload(values: FormValues): Record<string, string> {
  const source =
    (import.meta as unknown as { env?: { VITE_SOURCE_TAG?: string } }).env?.VITE_SOURCE_TAG ||
    "legacy-of-zahra-website";

  const regionCode = values.submissionRegion ?? values.region ?? "UK";

  const flat: Record<string, string> = {
    "form-name": NETLIFY_FORM_NAME,
    source,
    submissionRegion: regionCode,
    // TODO: confirm per-region destination / mailing list / legacy inbox with
    // Sarah + Mehak before launch. Tagged so the Netlify inbox can be filtered
    // by region in the meantime.
    notifyInbox: "legacy@zahratrust.com",
    // Prominent follow-up flag when the supporter picked "more information first".
    wantsMoreInfo: values.wantsMoreInfo === "yes" ? "yes" : "no",
  };

  Object.entries(values).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    flat[k] = String(v);
  });

  return flat;
}

async function sendIntakeRecord(flat: Record<string, string>): Promise<SubmitResult["captured"]> {
  const res = await fetch(SUBMIT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: encode(flat),
  });
  if (!res.ok) throw new Error(`Netlify Forms responded ${res.status}`);
  // In dev this is a static 200 with no capture. A real capture is a redirect
  // or a 200 from Netlify's form handler; we cannot tell them apart from the
  // client, so treat a same-origin dev server as uncaptured.
  return import.meta.env?.PROD === true;
}

async function syncToBeacon(values: FormValues): Promise<boolean> {
  const email = (values.applicantEmail ?? "").trim();
  // No email means nothing to attach a tag to. The intake record still stands.
  if (!email) return false;

  const firstName = (values.firstNames ?? "").trim().split(/\s+/)[0] ?? "";
  const phone = (values.applicantPhone ?? "").trim();

  try {
    const result = await subscribeToMailchimp({
      data: {
        email,
        firstName,
        phone,
        action: "will_form_complete",
        region: (values.submissionRegion ?? values.region ?? "UK") as "UK" | "CA" | "US",
      },
    });
    return result.ok === true;
  } catch {
    return false;
  }
}

export async function submitWillIntake(values: FormValues): Promise<SubmitResult> {
  const flat = buildIntakePayload(values);

  const [intake, crm] = await Promise.allSettled([sendIntakeRecord(flat), syncToBeacon(values)]);

  if (intake.status === "rejected") {
    // A genuine network failure in dev (no server at all) should not block
    // development, but on a real deployment this is a lost submission and the
    // user must be told so they can retry.
    if (!import.meta.env?.PROD) {
      console.info("[dev] would submit to Netlify Forms:", flat);
      return { ok: true, captured: false, crmSynced: false };
    }
    console.error("Questionnaire intake submission failed", intake.reason);
    return { ok: false, captured: false, crmSynced: crm.status === "fulfilled" && crm.value };
  }

  const crmSynced = crm.status === "fulfilled" && crm.value;
  if (!crmSynced) {
    // Not fatal: the answers are safe. Logged loudly because it means no call
    // task was created for Fatima and the follow-up has to be picked up by hand
    // from the Netlify Forms inbox.
    console.warn(
      "Questionnaire saved but the Beacon tag was not applied. Follow up manually from " +
        "the Netlify Forms inbox.",
    );
  }

  return { ok: true, captured: intake.value, crmSynced };
}
