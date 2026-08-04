/**
 * Approval gates for the Legacy of Zahra UK build.
 *
 * These are compliance gates, not feature toggles. While a flag is false the
 * gated surface must not render at all: no softer copy, no "coming soon"
 * state, no orphaned heading. Flip the flag to true once the relevant
 * approval is in hand and the surface returns exactly as authored.
 */

/**
 * Covers the online Will WRITING SERVICE: the service CTA card, the service
 * section, any claim that the output is legally valid in England and Wales, any
 * duration claim, and the "Reviewed by qualified Shia scholars" line.
 *
 * These are unapproved marketing claims about a product that does not exist
 * yet. Nothing here may render while this is false.
 */
export const willServiceApproved = false;

/**
 * Covers the /questionnaire route.
 *
 * SPLIT OUT of willServiceApproved deliberately. The two were one flag, which
 * conflated an unapproved claim ("your Will will be legally valid in England
 * and Wales") with a capture-only intake form that makes no claim at all: it
 * gathers answers, calculates nothing, and tells the supporter on every single
 * screen that their own solicitor prepares the Will. Bundling them meant the
 * questionnaire was unreachable, which is how a submission endpoint that had
 * never worked went unnoticed for as long as it did.
 *
 * True so ARJ can review the questionnaire in place, as part of the website.
 * What still holds it back from a public launch is NOT this flag:
 *   - the route stays noindex (meta + netlify.toml header + robots.txt),
 *   - the "in review" banner stays on the page,
 *   - the copy stays PLACEHOLDER pending scholar and solicitor sign off,
 *   - Netlify form notifications must be pointed at TZT's real destination.
 * Do not remove any of those on the strength of this flag being true.
 */
export const questionnaireLive = true;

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

/**
 * Covers the printed-guide-by-post option on the request form.
 *
 * A postal option raises both conversion and lead value on a legacy page: the
 * audience skews older, print gets kept and taken to a solicitor where a PDF
 * does not, a postal address is a materially more valuable capture than an
 * email, and "did it arrive?" is a legitimate follow-up reason that is not a
 * sales call.
 *
 * It is gated because it is an operational commitment, not a copy change. Before
 * flipping this to true:
 *   1. the printed guide must exist (currently with TZT's design team);
 *   2. someone must own fulfilment and a turnaround time;
 *   3. postal address fields mean a UK GDPR review of retention for a new field
 *      category.
 *
 * While false, the format chooser does not render at all and the form behaves
 * exactly as an email-only form. No "coming soon" state.
 */
export const postalGuideAvailable = false;

/**
 * Covers the named legacy circle: its name, and the promise of what a member
 * receives.
 *
 * This is the device that carries the For Lebanon page. Lebanon's engine is not
 * its imagery, it is membership: give once and you are a Friend of Lebanon, part
 * of a permanent community, written to every quarter. Belonging outperforms
 * transaction because it converts a single act into an identity.
 *
 * Gated because both halves are business decisions, not copy:
 *   1. the circle's name is a branding decision for ARJ;
 *   2. the promise is an operational commitment. Do not promise a quarterly
 *      update until someone owns sending it. Footsteps already does exactly this
 *      for monthly donors, so the muscle exists.
 *
 * See LEGACY_CIRCLE in src/config/contact.ts.
 */
export const legacyCircleApproved = false;

/**
 * Covers a video on the page.
 *
 * The organisation has evidence that video works: the twelve creatives cut from
 * the Muqib piece-to-camera content were reported as the best performing assets
 * across nearly every market. Sixty seconds of a scholar or a named team member
 * would outperform any static tile here.
 *
 * Gated because it needs an asset that does not exist yet. See LEGACY_VIDEO in
 * src/config/contact.ts for what the slot expects.
 */
export const videoApproved = false;

/**
 * Covers a count of guide requests to date, used as social proof.
 *
 * Needs a real number from a real source, refreshed on a stated cadence, which
 * in practice means the legacy dashboard existing. A stale or invented figure is
 * a Fundraising Code accuracy problem, so this stays false until the number can
 * be sourced and kept current.
 */
export const guideRequestCountApproved = false;

/**
 * The exit-intent offer.
 *
 * Not an urgency device: it offers the example wording, which is genuinely
 * useful to somebody leaving, and asks for nothing. Set false to remove it
 * entirely if it ever reads as a hard sell next to the subject matter.
 */
export const exitOfferEnabled = true;
