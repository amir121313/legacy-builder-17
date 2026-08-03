/**
 * Page instrumentation for the Legacy of Zahra landing page.
 *
 * Why this exists: the page already carried sixteen `data-cta` attributes and
 * nothing consumed any of them. The legacy funnel has no working measurement,
 * the Beacon integration and the MailChimp sync are both outstanding, and the
 * reporting the client sees is direct-UTM last click, which on a product with a
 * twenty year lag measures almost nothing. Buying traffic against that is a
 * spending plan rather than a growth plan.
 *
 * This module does not fix attribution. It makes the page emit the events an
 * analytics stack would need once one is connected, so no further page work is
 * required when Beacon and the legacy dashboard land.
 *
 * Deliberate design decisions:
 *
 *   - No network calls. Nothing here contacts a third party, sets a cookie or
 *     reads one, so it raises no consent question of its own. Consent gating is
 *     the tag manager's job, downstream of these events.
 *   - No personal data, ever. Field level events carry the field NAME only,
 *     never its value. Read `fieldAbandoned` before adding anything.
 *   - Two sinks, both passive: window.dataLayer for GTM or GA4, and a DOM
 *     CustomEvent on window for anything else. If neither is present the calls
 *     are inert.
 *   - Guide requests and legacy intentions are separate events and must stay
 *     separate. They are different products with different values, and the
 *     moment they share a KPI the intention data becomes unreadable.
 */

export type TztEventName =
  /** Any element carrying data-cta was activated. */
  | "cta_click"
  /** A section boundary passed the fold for the first time this pageview. */
  | "scroll_depth"
  /** An FAQ answer was opened. The single cheapest voice-of-customer signal here. */
  | "faq_open"
  /** First interaction with a form, once per form per pageview. */
  | "form_start"
  /** A required field was left empty after being focused. Abandonment proxy. */
  | "field_abandoned"
  /** The guide request succeeded. */
  | "guide_request"
  /** A legacy intention was recorded. The highest value action on the site. */
  | "legacy_intention"
  /** The team contact form was sent. */
  | "team_enquiry"
  /** The exit offer was shown, and separately whether it was used. */
  | "exit_offer_shown"
  | "exit_offer_used";

type Payload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Emits one event to both sinks. Never throws: instrumentation must not be able
 * to break a conversion path, so a failure here is swallowed deliberately.
 */
export function track(event: TztEventName, payload: Payload = {}): void {
  if (typeof window === "undefined") return;
  const detail = { event: `tzt_${event}`, ...payload };
  try {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push(detail);
    window.dispatchEvent(new CustomEvent("tzt:analytics", { detail }));
  } catch {
    /* instrumentation must never break the page */
  }
  if (import.meta.env.DEV) {
    console.debug("[tzt:analytics]", detail);
  }
}

/* ============================================================
   Delegated CTA tracking
   ============================================================ */

/**
 * One listener on the document rather than a handler per button. Reads the
 * data-cta already present on every call to action, so adding a CTA needs no
 * analytics change.
 */
export function installCtaTracking(): () => void {
  if (typeof document === "undefined") return () => {};
  const onClick = (e: Event) => {
    const target = e.target as Element | null;
    const el = target?.closest?.("[data-cta]");
    if (!el) return;
    track("cta_click", {
      cta: el.getAttribute("data-cta") ?? "unknown",
      section: el.closest("section")?.id || "none",
      label: (el.textContent ?? "").trim().slice(0, 60),
    });
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}

/* ============================================================
   Scroll depth by section
   ============================================================ */

/**
 * Reports the first time each section reaches the fold, which is what shows
 * where a reader actually leaves. Percentage-of-page depth cannot do that on a
 * page whose sections differ in height by a factor of ten.
 *
 * Uses one IntersectionObserver, and is therefore subject to the same
 * environments where observers do not run. That is acceptable here: losing an
 * analytics event degrades a report, it does not hide content.
 */
export function installScrollDepthTracking(): () => void {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return () => {};
  }
  const seen = new Set<string>();
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if (sections.length === 0) return () => {};

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        if (seen.has(id)) continue;
        seen.add(id);
        track("scroll_depth", {
          section: id,
          order: sections.indexOf(entry.target) + 1,
          of: sections.length,
        });
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.01 },
  );
  sections.forEach((s) => io.observe(s));
  return () => io.disconnect();
}

/* ============================================================
   Form instrumentation
   ============================================================ */

const startedForms = new Set<string>();

/** First interaction with a form, reported once per form per pageview. */
export function formStarted(formId: string): void {
  if (startedForms.has(formId)) return;
  startedForms.add(formId);
  track("form_start", { form: formId });
}

/**
 * A field was focused and left empty.
 *
 * Field NAME only. No value is read, passed or stored, and none should ever be
 * added: this page collects a name, an email address, a telephone number and
 * potentially a postal address, and none of that belongs in an analytics event.
 */
export function fieldAbandoned(formId: string, fieldName: string): void {
  track("field_abandoned", { form: formId, field: fieldName });
}

/**
 * Returns props to spread onto a form element for automatic start and
 * abandonment tracking, so a form gains instrumentation without any bespoke
 * handlers.
 */
export function formTracking(formId: string) {
  return {
    onFocus: () => formStarted(formId),
    onBlurCapture: (e: React.FocusEvent<HTMLFormElement>) => {
      // e.target is whichever descendant blurred, not the form itself, so it is
      // narrowed by shape rather than cast.
      const el: unknown = e.target;
      if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return;
      if (!el.name) return;
      if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) return;
      if (el.value.trim() === "") fieldAbandoned(formId, el.name);
    },
  };
}
