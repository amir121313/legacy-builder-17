/**
 * Single source of truth for the field names captured by the form.
 *
 * Used both by the React submit handler and by the hidden static Netlify form
 * in index.vite.html. Keep the two in sync, Netlify detects fields from the
 * static HTML at deploy time, so every name here must also appear there.
 */
export const NETLIFY_FORM_NAME = "legacy-of-zahra";

export const FIELD_NAMES = [
  "region",
  "submissionRegion",
  "wantsMoreInfo",
  "source",
  // Applicant contact (captured first, Khalil change 1)
  "applicantEmail",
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
] as const;

export type FieldName = (typeof FIELD_NAMES)[number];
