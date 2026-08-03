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
   * True only when an approved portrait for THIS person is present in
   * src/assets. False falls back to a monogram.
   */
  portraitAvailable: boolean;
};

/** Cover arrangement in place until 17 August 2026. */
const AZHAR: NamedContact = {
  name: "Azhar",
  role: "Donor Relations, The Zahra Trust",
  email: "legacy@zahratrust.com",
  portraitAvailable: false,
};

/** Resumes 17 August 2026. Portrait already approved and in src/assets. */
const FATIMA: NamedContact = {
  name: "Fatima Gulamali",
  role: "Donor Relations, The Zahra Trust",
  email: "legacy@zahratrust.com",
  portraitAvailable: true,
};

/**
 * Swap to FATIMA on or after 17 August 2026. This is a deliberate one line
 * change rather than a date check: a date check would flip the page silently on
 * a day nobody is watching, and the return date can move.
 */
export const NAMED_CONTACT: NamedContact = AZHAR;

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
