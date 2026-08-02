import { ReviewMeta } from "../steps/types";

/**
 * Questionnaire-level constants and the central internal review map.
 *
 * Keeping all review metadata in one file makes it easy for Khalil to see, at a
 * glance, every question that still needs scholar / legal / regional sign-off,
 * and keeps that concern out of the step UI code.
 */

/** Rough time to complete with details to hand. Shown on the welcome + review. */
export const ESTIMATED_MINUTES = 20;

/**
 * Canonical section order (for display and counts). Guardians is conditional
 * (only when there are children), so the live count can be one fewer.
 */
export const CANONICAL_SECTIONS = [
  "Introduction",
  "Contact Details",
  "Family",
  "Executors",
  "Guardians",
  "Assets",
  "Bequests",
  "Legacy Gift",
  "Review",
  "Consent",
  "Confirmation",
] as const;

/**
 * Internal review flags per step id. Surfaced only in review mode
 * (dev build or ?review=1), never to public users. See QUESTIONNAIRE_REVIEW.md
 * for the full rationale behind each flag.
 */
export const REVIEW_META: Record<string, ReviewMeta> = {
  // Introduction
  intro_welcome: { scholar: true, note: "Welcome framing, du'a and honorifics." },
  intro_region: { regional: true, note: "Drives ALL regional wording, universal backbone." },
  intro_before_you_start: {
    scholar: true,
    legal: true,
    note: "'Does not calculate shares' promise; solicitor/lawyer term.",
  },

  // Contact Details
  details_first_names: {
    scholar: true,
    note: "Gender is relevant to Ja'fari shares, keep here, move to Family, or drop?",
  },
  details_revoke_note: { legal: true, note: "Revocation-of-earlier-wills statement." },

  // Family
  family_intro: { scholar: true, note: "'Counts only / no calculator' framing." },
  family_marriage_details: { scholar: true, note: "Multiple-spouse handling." },
  family_expect_marriage: { note: "Discuss: candidate to REMOVE for MVP (low signal)." },
  family_grandchildren: {
    scholar: true,
    note: "Both lines required under Ja'fari, keep daughters' line.",
  },
  family_sibling_counts: {
    scholar: true,
    note: "Is the full/paternal/maternal split needed at intake, or later?",
  },
  family_non_muslim_relatives: { scholar: true, note: "Necessity + sensitive wording." },

  // Executors
  executors_one: {
    legal: true,
    regional: true,
    note: "'Executor' term + role wording per region.",
  },

  // Guardians
  guardians_details: {
    legal: true,
    regional: true,
    note: "'Guardian' usage / minors law per region.",
  },

  // Bequests
  gift_intro: { scholar: true, note: "'Up to one third' limit + sadaqah jariyah framing." },

  // Legacy Gift
  gift_wording: {
    legal: true,
    regional: true,
    note: "Bequest wording per region, from regions.ts.",
  },
  gift_legacy_circle: { note: "Discuss with Khalil: in the form, or a post-submission flow?" },

  // Consent / Confirmation
  consent: { legal: true, note: "Privacy policy URL + data-use consent." },
  thank_you: { legal: true, note: "Handoff process + 'we will email a copy' promise." },
};
