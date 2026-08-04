/**
 * Single source of truth for the field names captured by the form.
 *
 * Netlify detects a form's fields from static HTML at deploy time and SILENTLY
 * DROPS any field the POST body contains that the static form did not declare.
 * So this list and the hidden form must match exactly, and a mismatch is
 * invisible: the submission still succeeds, it just arrives incomplete.
 *
 * Rather than ask a human to keep two files in step, `npm run gen:forms`
 * generates public/__forms.html from this array and `npm run check:forms`
 * fails the build if the committed file has drifted. Add a field here and
 * nowhere else.
 */
export const NETLIFY_FORM_NAME = "legacy-of-zahra";

export const FIELD_NAMES = [
  "region",
  "submissionRegion",
  "wantsMoreInfo",
  "source",
  /** Set by api.ts so submissions can be routed per region in the inbox. */
  "notifyInbox",
  // Applicant contact (captured first, Khalil change 1)
  "applicantEmail",
  /*
   * Optional. Leaving a number IS the callback consent, and it is the only
   * field that lets the Beacon workflow create a call task for Fatima. The
   * standalone build captured this and the copy in this repo did not, so the
   * "have Fatima call me" path the 3 Aug standup asked for had nothing to call.
   */
  "applicantPhone",
  // Your details
  "firstNames",
  "gender",
  "address",
  // Structured, region-aware address (Khalil change 2)
  "addressLine1",
  "addressLine2",
  "addressCity",
  "addressRegion",
  "addressPostcode",
  // Your family
  "married",
  "spouseName",
  "hasMultipleSpouses",
  "spouseCount",
  "otherSpouseNames",
  "expectMarriageSoon",
  "childrenCount",
  "sonsCount",
  "daughtersCount",
  "hasGrandchildrenThroughSons",
  "grandchildrenThroughSonsCount",
  "hasGrandchildrenThroughDaughters",
  "grandchildrenThroughDaughtersCount",
  "fatherLiving",
  "motherLiving",
  "hasSiblings",
  "fullBrothersCount",
  "fullSistersCount",
  "paternalBrothersCount",
  "paternalSistersCount",
  "maternalBrothersCount",
  "maternalSistersCount",
  "nonMuslimRelatives",
  "nonMuslimRelativesDetail",
  // Your assets
  "banks",
  "pensions",
  "otherAssets",
  // Executors
  "executor1Name",
  "executor1Email",
  "executor2",
  // Guardians
  "guardianName",
  "guardianEmail",
  // Message
  "messageToLovedOnes",
  // Gift and bequests
  "bequests",
  "leaveGiftToTzt",
  "giftUnit",
  "giftValue",
  "joinLegacyCircle",
  // Inheritance tax (UK)
  "homeValue",
  "beneficiariesOnBenefits",
  // Give now
  "giveNowAmount",
  "giftAid",
  // Consent
  "privacyAccepted",
  /*
   * Acceptance of the example-Will terms and conditions.
   *
   * This was a required gate on two screens and was absent from this list, so
   * Netlify dropped it and no submission carried any record that the terms had
   * been accepted. Asking someone to accept terms and keeping no evidence of it
   * is worse than not asking.
   */
  "termsAccepted",
] as const;

export type FieldName = (typeof FIELD_NAMES)[number];
