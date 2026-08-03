import type { ImageKey } from "@/assets/images";

/**
 * The named legacy contact for the UK region.
 *
 * This exists as its own module because the person changes and the page must
 * not have to change with it.
 *
 * Background, from the TZT weekly status call of 29 July 2026:
 *
 *   Mehak Raza: "Fatma and Gulamali will be available after the 17th of August."
 *   Ali Jaffar: "We can send the stuff to Azhar."
 *
 * The launch slipped from 3 August to the end of the following week, which puts
 * it before 17 August. Naming a contact who cannot answer is worse than naming
 * no one, so the page ships with Azhar as the named contact and swaps back on
 * 17 August 2026.
 *
 * Two other constraints are load bearing and should not be edited away:
 *
 *   - The role must not read as legal or advisory. ARJ's central objection was
 *     that the flow "channelled to a fundraiser whose interest is for the donor
 *     to leave something in their will". The scope sentence below is what keeps
 *     this section on the right side of that line: the team talks about TZT's
 *     work and programmes, and Will, estate and tax questions go to the donor's
 *     own solicitor.
 *   - portraitAvailable gates the photograph independently of the name, because
 *     an approved portrait exists for Fatima and not for a substitute. A named
 *     contact with no portrait is fine; a name with the wrong face is not.
 */

export type NamedContact = {
  /** Full name as it should appear. */
  name: string;
  /** Job title. Must not imply legal, tax or financial advice. */
  role: string;
  /** Mailbox for legacy enquiries. */
  email: string;
  /**
   * True only when an approved portrait of THIS person exists. False falls back
   * to a monogram, which is the right outcome: a monogram is neutral, whereas one
   * person's face above another person's name is a misrepresentation.
   */
  portraitAvailable: boolean;
  /**
   * Key into src/assets/images.ts. Tied to the person rather than to the page so
   * the portrait cannot be shown next to the wrong name.
   */
  portrait?: ImageKey;
};

/** Cover arrangement in place until 17 August 2026. No portrait in the pack. */
const AZHAR: NamedContact = {
  name: "Azhar",
  role: "Donor Relations, The Zahra Trust",
  email: "legacy@zahratrust.com",
  portraitAvailable: false,
};

/** Resumes 17 August 2026. Portrait supplied in the official TZT asset pack. */
const FATIMA: NamedContact = {
  name: "Fatima Gulamali",
  role: "Donor Relations, The Zahra Trust",
  email: "legacy@zahratrust.com",
  portraitAvailable: true,
  portrait: "fatimaCircle320",
};

/**
 * The live named contact.
 *
 * Switched to FATIMA on 2026-08-03 on instruction, ahead of the 17 August date
 * the cover arrangement had assumed. The whole section now renders her name, role,
 * portrait and the "Send Fatima a message" call to action, because every one of
 * those reads from this object rather than being written out in the page.
 *
 * AZHAR is retained directly above, not deleted. If Fatima is unavailable again,
 * changing this one line moves the entire section back to the cover contact and
 * swaps her portrait for a monogram automatically, which is the correct behaviour:
 * a name with the wrong face is a misrepresentation, not a placeholder.
 */
export const NAMED_CONTACT: NamedContact = FATIMA;

/**
 * The one mailbox for legacy enquiries.
 *
 * The build previously told successful submitters to allow-list
 * info@zahratrust.com while the form error path asked them to email
 * legacy@zahratrust.com. Two addresses for one journey costs replies.
 */
export const LEGACY_EMAIL = "legacy@zahratrust.com";

/** Where the privacy notice lives. Linked at every point of collection. */
export const PRIVACY_POLICY_URL = "https://zahratrust.com/privacy-policy/";

/* ============================================================
   The contact contract
   ============================================================ */

/**
 * What we promise to do with someone's details, stated on the form itself.
 *
 * The single largest source of abandonment on a legacy form is fear of being
 * pursued by a fundraiser. Naming the limit removes it, and it costs one line.
 * This is also the honest description of the journey after ARJ's review: email
 * follow-up only, telephone strictly on request.
 *
 * Keep this in sync with what the MailChimp automation actually does. A promise
 * the automation breaks is worse than no promise.
 */
export const CONTACT_CONTRACT =
  "The guide arrives in a couple of minutes. We will email once more about a week later. That is all, unless you ask us for more.";

/* ============================================================
   The named legacy circle (gated by legacyCircleApproved)
   ============================================================ */

/**
 * Membership is what makes the For Lebanon page work, and this page has no
 * equivalent. Both fields below are decisions rather than copy: the name belongs
 * to ARJ, and every line of `receives` is an operational commitment that somebody
 * has to own before it is printed on a page.
 *
 * Footsteps already runs this pattern for monthly donors, so the promise should
 * be modelled on what that programme actually delivers rather than invented here.
 */
export const LEGACY_CIRCLE: {
  name: string;
  description: string;
  receives: string[];
} = {
  name: "AWAITING CIRCLE NAME FROM ARJ",
  description: "AWAITING CIRCLE DESCRIPTION FROM ARJ",
  receives: [],
};

/* ============================================================
   Video slot (gated by videoApproved)
   ============================================================ */

/**
 * What the video slot expects. A hosted MP4 or a privacy-respecting embed, a
 * poster image, a duration, and a caption naming the speaker.
 *
 * Captions are not optional: this page is read by people in their sixties and
 * seventies, often with sound off, and an uncaptioned video is inaccessible
 * under WCAG 1.2.2.
 */
export const LEGACY_VIDEO: {
  src: string;
  poster: string;
  durationLabel: string;
  speaker: string;
  captionsSrc: string;
} = {
  src: "AWAITING VIDEO FROM ARJ",
  poster: "AWAITING VIDEO POSTER FROM ARJ",
  durationLabel: "AWAITING DURATION FROM ARJ",
  speaker: "AWAITING SPEAKER NAME FROM ARJ",
  captionsSrc: "AWAITING CAPTIONS FROM ARJ",
};

/* ============================================================
   Guide request count (gated by guideRequestCountApproved)
   ============================================================ */

/**
 * Social proof by volume. Needs a real number, a date it was true, and a stated
 * refresh cadence. An invented or stale figure is a Fundraising Code accuracy
 * problem.
 */
export const GUIDE_REQUEST_COUNT: { count: string; asAt: string } = {
  count: "AWAITING COUNT FROM LEGACY DASHBOARD",
  asAt: "AWAITING DATE FROM LEGACY DASHBOARD",
};

/* ============================================================
   Where general information is sourced from
   ============================================================ */

/**
 * Every general legal or tax statement on this page links to the government
 * source it is drawn from. This is the pattern ARJ asked for on tax ("reframe as
 * general information ... and signpost"), applied consistently: the reader can
 * verify the claim, and the claim is visibly not ours.
 */
export const GOV_LINKS = {
  intestacy: "https://www.gov.uk/inherits-someone-dies-without-will",
  makingAWill: "https://www.gov.uk/make-will",
  charityInWill: "https://www.gov.uk/donating-to-charity/leaving-gifts-to-charity-in-your-will",
  lawSociety: "https://solicitors.lawsociety.org.uk/",
  sraRegister: "https://www.sra.org.uk/consumers/register/",
} as const;
