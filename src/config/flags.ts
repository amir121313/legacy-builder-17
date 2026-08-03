/**
 * Approval gates for the Legacy of Zahra UK build.
 *
 * These are compliance gates, not feature toggles. While a flag is false the
 * gated surface must not render at all: no softer copy, no "coming soon"
 * state, no orphaned heading. Flip the flag to true once the relevant
 * approval is in hand and the surface returns exactly as authored.
 */

/**
 * Covers the online Will writing service: the service CTA card, the service
 * section, any claim that the output is legally valid in England and Wales,
 * any duration claim, the "Reviewed by qualified Shia scholars" line, and the
 * /questionnaire route.
 */
export const willServiceApproved = false;

/** Covers the supporter testimonial (quote, attribution and location). */
export const testimonialApproved = false;

/**
 * Covers every rendered narration and its citation. While false, neither the
 * narration text nor the citation renders anywhere on the page.
 */
export const hadithCitationApproved = false;

/**
 * Covers the named contact section (portrait, name, role and contact
 * mechanisms). While false the section does not render, except under the
 * client side ?preview=contact override.
 */
export const namedContactApproved = true;

/**
 * True when every supplied value is a resolved, non-placeholder string.
 * Placeholders are written in the codebase as "AWAITING ... FROM ARJ".
 */
export function isResolved(...values: (string | undefined | null)[]): boolean {
  return values.every(
    (v) => typeof v === "string" && v.trim().length > 0 && !/^AWAITING\b/i.test(v.trim()),
  );
}

/** Names of the unresolved placeholders among the given labelled values. */
export function unresolvedPlaceholders(
  entries: Record<string, string | undefined | null>,
): string[] {
  return Object.entries(entries)
    .filter(([, v]) => !isResolved(v ?? ""))
    .map(([k]) => k);
}

/**
 * Covers any claim that content has been reviewed by scholars.
 */
export const scholarReviewClaimApproved = false;

/**
 * Covers every quantified factual or impact claim on the page.
 *
 * ARJ's compliance review was about legal, tax and investment wording, but the
 * same exposure applies to numbers: CAP 3.1 and the Fundraising Code both
 * require that factual claims be substantiated, and unsupported impact figures
 * are the most commonly upheld complaint category against charity advertising.
 *
 * While this is false, each affected surface renders WITHOUT the number rather
 * than disappearing, so the page reads correctly either way. Three claims are
 * gated and each needs a source and a period before the flag flips:
 *
 *   1. "91% of every pound reaches those we serve"
 *        needs: financial year, and the published accounts it comes from.
 *   2. "Holds ECOSOC consultative status with the United Nations"
 *        needs: year granted. The status itself is a matter of public record.
 *   3. "a water well that serves 200+ families for decades"
 *        needs: the programme figure this is drawn from.
 */
export const impactClaimsApproved = false;
