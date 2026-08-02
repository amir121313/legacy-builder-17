import { z } from "zod";

/**
 * One zod schema for the whole form, split into per-section objects.
 *
 * Capture only. We collect family, asset, executor, guardian, and bequest
 * information. We do NOT calculate inheritance shares, that is the work of
 * a qualified solicitor with qualified Shia scholarly guidance.
 *
 * Where a field is genuinely unknown the supporter may type "PLACEHOLDER"
 * and the legacy team will follow up.
 */

const optionalText = z.string().trim().optional();
const nonNegInt = z
  .union([z.literal(""), z.coerce.number().int().nonnegative()])
  .transform((v) => (v === "" ? 0 : v));

export const applicantContactSchema = z.object({
  applicantEmail: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address."),
});
export type ApplicantContact = z.infer<typeof applicantContactSchema>;

export const yourDetailsSchema = z.object({
  firstNames: z.string().trim().min(1, "Please enter your first names."),
  gender: z.enum(["male", "female"], {
    required_error: "Please choose one.",
  }),
  // Legacy free-text address kept optional for old drafts.
  address: optionalText,
  addressLine1: z.string().trim().min(1, "Please enter the first line of your address."),
  addressLine2: optionalText,
  addressCity: z.string().trim().min(1, "Please enter your town or city."),
  addressRegion: optionalText,
  addressPostcode: z.string().trim().min(1, "Please enter your postcode or ZIP."),
});
export type YourDetails = z.infer<typeof yourDetailsSchema>;

/**
 * Family. Ja'fari aware, we capture grandchildren through daughters as well
 * as through sons, and full / paternal / maternal sibling counts. Counts only.
 */
export const yourFamilySchema = z
  .object({
    married: z.enum(["yes", "no"]),
    spouseName: optionalText,
    hasMultipleSpouses: z.enum(["yes", "no"]).optional(),
    spouseCount: nonNegInt.optional(),
    otherSpouseNames: optionalText,
    expectMarriageSoon: z.enum(["yes", "no"]).optional(),

    childrenCount: nonNegInt,
    sonsCount: nonNegInt.optional(),
    daughtersCount: nonNegInt.optional(),

    hasGrandchildrenThroughSons: z.enum(["yes", "no"]).optional(),
    grandchildrenThroughSonsCount: nonNegInt.optional(),
    hasGrandchildrenThroughDaughters: z.enum(["yes", "no"]).optional(),
    grandchildrenThroughDaughtersCount: nonNegInt.optional(),

    fatherLiving: z.enum(["yes", "no"]),
    motherLiving: z.enum(["yes", "no"]),

    hasSiblings: z.enum(["yes", "no"]),
    fullBrothersCount: nonNegInt.optional(),
    fullSistersCount: nonNegInt.optional(),
    paternalBrothersCount: nonNegInt.optional(),
    paternalSistersCount: nonNegInt.optional(),
    maternalBrothersCount: nonNegInt.optional(),
    maternalSistersCount: nonNegInt.optional(),

    nonMuslimRelatives: z.enum(["yes", "no"]),
    nonMuslimRelativesDetail: optionalText,
  })
  .superRefine((v, ctx) => {
    if (v.married === "yes" && !v.spouseName?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["spouseName"],
        message: "Please enter your spouse's full name.",
      });
    }
    if (v.childrenCount && v.childrenCount > 0) {
      const sons = v.sonsCount ?? 0;
      const daughters = v.daughtersCount ?? 0;
      if (sons + daughters !== v.childrenCount) {
        ctx.addIssue({
          code: "custom",
          path: ["sonsCount"],
          message: "Sons and daughters should add up to the total children.",
        });
      }
    }
  });
export type YourFamily = z.infer<typeof yourFamilySchema>;

export const yourAssetsSchema = z.object({
  banks: optionalText,
  pensions: optionalText,
  otherAssets: optionalText,
});
export type YourAssets = z.infer<typeof yourAssetsSchema>;

export const executorsSchema = z.object({
  executor1Name: z.string().trim().min(1, "Please name your executor."),
  executor1Email: z
    .union([z.literal(""), z.string().email("Please enter a valid email.")])
    .optional(),
  executor2: optionalText,
});
export type Executors = z.infer<typeof executorsSchema>;

export const guardiansSchema = z.object({
  guardianName: optionalText,
  guardianEmail: z
    .union([z.literal(""), z.string().email("Please enter a valid email.")])
    .optional(),
});
export type Guardians = z.infer<typeof guardiansSchema>;

export const messageSchema = z.object({
  messageToLovedOnes: optionalText,
});
export type Message = z.infer<typeof messageSchema>;

export const giftBequestsSchema = z.object({
  bequests: optionalText,
  leaveGiftToTzt: z.enum(["yes", "more_info", "no"]),
  giftUnit: z.enum(["percent", "amount"]).optional(),
  giftValue: z
    .union([z.literal(""), z.coerce.number().nonnegative()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
  joinLegacyCircle: z.enum(["yes", "no"]).optional(),
});
export type GiftBequests = z.infer<typeof giftBequestsSchema>;

export const inheritanceTaxSchema = z.object({
  homeValue: z
    .union([z.literal(""), z.coerce.number().nonnegative()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
  beneficiariesOnBenefits: z.enum(["yes", "no"]).optional(),
});
export type InheritanceTax = z.infer<typeof inheritanceTaxSchema>;

export const giveNowSchema = z.object({
  giveNowAmount: z
    .union([z.literal(""), z.coerce.number().nonnegative()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
  giftAid: z.enum(["yes", "no"]).optional(),
});
export type GiveNow = z.infer<typeof giveNowSchema>;

export const consentSchema = z.object({
  privacyAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please tick to continue." }),
  }),
});
export type Consent = z.infer<typeof consentSchema>;

// NOTE: messageSchema, inheritanceTaxSchema and giveNowSchema are retained for
// the PARKED sections (not in the MVP flow). Kept so those sections can be
// restored without re-deriving validation. See QUESTIONNAIRE_REVIEW.md.

/** Full draft is a deep partial, useful for autosave and resume. */
export const willDraftSchema = z.object({
  region: z.enum(["UK", "CA", "US"]),
  yourDetails: yourDetailsSchema.partial().optional(),
  yourFamily: z.any().optional(),
  yourAssets: yourAssetsSchema.partial().optional(),
  executors: executorsSchema.partial().optional(),
  guardians: guardiansSchema.partial().optional(),
  message: messageSchema.partial().optional(),
  giftBequests: z.any().optional(),
  inheritanceTax: inheritanceTaxSchema.partial().optional(),
  giveNow: giveNowSchema.partial().optional(),
  consent: consentSchema.partial().optional(),
});
export type WillDraft = z.infer<typeof willDraftSchema>;
