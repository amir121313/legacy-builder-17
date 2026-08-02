/**
 * Beacon Pipeline source detection (client-safe).
 *
 * Mirrors the US, Canada and Australia builds. Detects the acquisition source
 * once per visitor, persists it, and returns a canonical SOURCE-* tag.
 */

export type BeaconSourceTag =
  | "SOURCE-META"
  | "SOURCE-GOOGLE"
  | "SOURCE-EMAIL"
  | "SOURCE-ORGANIC"
  | "SOURCE-REFERRAL"
  | "SOURCE-EVENT"
  | "SOURCE-STAFF";

const STORAGE_KEY = "beacon-source";
const VALID: BeaconSourceTag[] = [
  "SOURCE-META",
  "SOURCE-GOOGLE",
  "SOURCE-EMAIL",
  "SOURCE-ORGANIC",
  "SOURCE-REFERRAL",
  "SOURCE-EVENT",
  "SOURCE-STAFF",
];

function classify(url: URL, referrer: string): BeaconSourceTag | null {
  const q = url.searchParams;
  const utmSource = (q.get("utm_source") ?? "").toLowerCase();
  const utmMedium = (q.get("utm_medium") ?? "").toLowerCase();
  const explicit = (q.get("source") ?? q.get("beacon_source") ?? "").toLowerCase();

  // Explicit override, e.g. ?source=staff or ?source=event
  if (explicit) {
    const direct = `SOURCE-${explicit.toUpperCase()}` as BeaconSourceTag;
    if (VALID.includes(direct)) return direct;
  }

  if (q.get("fbclid")) return "SOURCE-META";
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) return "SOURCE-GOOGLE";

  if (/facebook|instagram|meta|fb|ig/.test(utmSource)) return "SOURCE-META";
  if (/google|youtube|gdn|adwords/.test(utmSource)) return "SOURCE-GOOGLE";
  if (/mailchimp|newsletter|email|klaviyo/.test(utmSource)) return "SOURCE-EMAIL";
  if (/event|conference|webinar|fundraiser/.test(utmSource)) return "SOURCE-EVENT";
  if (/staff|team|internal/.test(utmSource)) return "SOURCE-STAFF";

  if (utmMedium === "email") return "SOURCE-EMAIL";
  if (/cpc|ppc|paid|display|social/.test(utmMedium)) {
    if (/facebook|instagram|meta/.test(utmSource)) return "SOURCE-META";
    return "SOURCE-GOOGLE";
  }
  if (utmMedium === "referral") return "SOURCE-REFERRAL";
  if (utmMedium === "event") return "SOURCE-EVENT";

  if (referrer) {
    try {
      const host = new URL(referrer).hostname.toLowerCase();
      if (host.includes(url.hostname)) return null;
      if (/facebook|instagram|fb\.com|threads/.test(host)) return "SOURCE-META";
      if (/google|youtube|bing|duckduckgo|yahoo/.test(host)) return "SOURCE-GOOGLE";
      if (/mail\.|outlook|gmail/.test(host)) return "SOURCE-EMAIL";
      return "SOURCE-REFERRAL";
    } catch {
      return null;
    }
  }

  return null;
}

/** Canonical SOURCE-* tag for this visitor. Defaults to SOURCE-ORGANIC. */
export function getBeaconSource(): BeaconSourceTag {
  if (typeof window === "undefined") return "SOURCE-ORGANIC";

  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }

  const detected = classify(new URL(window.location.href), document.referrer || "");

  if (detected) {
    try {
      window.localStorage.setItem(STORAGE_KEY, detected);
    } catch {
      /* storage unavailable */
    }
    return detected;
  }

  if (stored && VALID.includes(stored as BeaconSourceTag)) return stored as BeaconSourceTag;
  return "SOURCE-ORGANIC";
}
