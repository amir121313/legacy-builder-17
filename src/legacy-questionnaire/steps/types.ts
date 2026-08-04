import { ReactNode } from "react";
import { UseFormReturn } from "react-hook-form";
import { RegionConfig } from "../config/regions";

/** The shape of the flat values object the router holds. */
export interface FormValues {
  region: "UK" | "CA" | "US";

  // Captured on the very first screen so we can follow up even if the
  // supporter abandons the form part-way through (Khalil change 1).
  applicantEmail?: string;
  /**
   * Optional phone number. Leaving one is the callback consent: the 3 Aug
   * standup asked for "have Fatima call me" rather than a message form, and
   * this is the field that makes the Beacon call task possible. Absent means
   * email only, which is what the landing page promises.
   */
  applicantPhone?: string;

  // Your details
  firstNames?: string;
  gender?: "male" | "female";
  /** Legacy free-text address, kept for backward compatibility with old drafts. */
  address?: string;
  /** Structured, region-aware address (Khalil change 2). */
  addressLine1?: string;
  addressLine2?: string;
  addressCity?: string;
  /** County (UK, optional) / Province (CA) / State (US). */
  addressRegion?: string;
  /** Postcode (UK) / Postal code (CA) / ZIP code (US). */
  addressPostcode?: string;
  /** Region tag echoed on the submission payload for per-region routing. */
  submissionRegion?: "UK" | "CA" | "US";
  /** True when the user picked "more information first" on the legacy-gift question. */
  wantsMoreInfo?: "yes" | "no";

  // Your family
  married?: "yes" | "no";
  spouseName?: string;
  hasMultipleSpouses?: "yes" | "no";
  spouseCount?: number | "";
  otherSpouseNames?: string;
  expectMarriageSoon?: "yes" | "no";
  childrenCount?: number | "";
  sonsCount?: number | "";
  daughtersCount?: number | "";
  hasGrandchildrenThroughSons?: "yes" | "no";
  grandchildrenThroughSonsCount?: number | "";
  hasGrandchildrenThroughDaughters?: "yes" | "no";
  grandchildrenThroughDaughtersCount?: number | "";
  fatherLiving?: "yes" | "no";
  motherLiving?: "yes" | "no";
  hasSiblings?: "yes" | "no";
  fullBrothersCount?: number | "";
  fullSistersCount?: number | "";
  paternalBrothersCount?: number | "";
  paternalSistersCount?: number | "";
  maternalBrothersCount?: number | "";
  maternalSistersCount?: number | "";
  nonMuslimRelatives?: "yes" | "no";
  nonMuslimRelativesDetail?: string;

  // Your assets
  banks?: string;
  pensions?: string;
  otherAssets?: string;

  // Executors
  executor1Name?: string;
  executor1Email?: string;
  executor2?: string;

  // Guardians
  guardianName?: string;
  guardianEmail?: string;

  // A message to your loved ones
  messageToLovedOnes?: string;

  // Gift and bequests
  bequests?: string;
  leaveGiftToTzt?: "yes" | "more_info" | "no";
  giftUnit?: "percent" | "amount";
  giftValue?: number | "";
  joinLegacyCircle?: "yes" | "no";

  // Inheritance tax (UK only)
  homeValue?: number | "";
  beneficiariesOnBenefits?: "yes" | "no";

  // Make a gift now
  giveNowAmount?: number | "";
  giftAid?: "yes" | "no";

  // Consent
  privacyAccepted?: boolean;
  termsAccepted?: boolean;
}

export interface StepContext {
  form: UseFormReturn<FormValues>;
  region: RegionConfig;
  goNext: () => void;
  goBack: () => void;
  /** Jump directly to a step by id (used by the review screen's Edit links). */
  jumpTo: (stepId: string) => void;
  canBack: boolean;
  current: number;
  total: number;
  /**
   * Number of sections in the CURRENTLY VISIBLE flow.
   *
   * Not the same as CANONICAL_SECTIONS.length, and that difference was visible
   * on screen: the welcome screen advertised "11 short sections" from the
   * canonical list while the progress bar directly above it said "Section 1 of
   * 10", because Guardians only appears once there are children. Any screen
   * quoting a section count must take it from here so the two cannot disagree.
   */
  sectionCount: number;
}

/**
 * Internal review metadata for a question/step. Surfaced ONLY in review mode
 * (dev build or ?review=1) via <ReviewBadges>, never to public donors.
 * The canonical map lives in src/config/questionnaire.ts (REVIEW_META).
 */
export interface ReviewMeta {
  /** Needs scholar (ARJ / fiqh) sign-off. */
  scholar?: boolean;
  /** Needs legal / solicitor sign-off. */
  legal?: boolean;
  /** Needs regional wording review (UK / Canada / US). */
  regional?: boolean;
  /** Short internal note shown next to the badges in review mode. */
  note?: string;
}

export interface StepDef {
  id: string;
  /** Section eyebrow shown above the heading. */
  eyebrow?: string;
  /** Label used in the progress bar (the section group). */
  sectionLabel: string;
  /** Render the screen body. */
  render: (ctx: StepContext) => ReactNode;
  /** Optional condition, if it returns false, the router skips this step. */
  when?: (values: FormValues) => boolean;
  /** Optional per-step validation. Returns an error message or null. */
  validate?: (values: FormValues) => string | null;
}
