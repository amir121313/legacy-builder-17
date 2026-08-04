import { z } from "zod";

/** UK Beacon Pipeline configuration. */
export const MAILCHIMP_LIST_ID = "c210925626";
export const MAILCHIMP_DC = "us15";
export const PROGRAM_TAG = "LEGACY-PROGRAM";

/**
 * Region tags. The landing page is UK only, but the questionnaire asks the
 * supporter which country their will is being written in and offers UK, Canada
 * and the United States, so a completed questionnaire can legitimately be
 * non-UK. Tagging one of those as REGION-UK would put them into UK stewardship
 * and quote them UK charity numbers.
 */
export const REGION_TAGS = {
  UK: "REGION-UK",
  CA: "REGION-CA",
  US: "REGION-US",
} as const;

export type RegionTagCode = keyof typeof REGION_TAGS;

const REGION_CODES = Object.keys(REGION_TAGS) as [RegionTagCode, ...RegionTagCode[]];

/** @deprecated Prefer REGION_TAGS. Kept so existing UK-only callers still read clearly. */
export const REGION_TAG = REGION_TAGS.UK;

/**
 * Every action the page can submit, and the Beacon tag it applies.
 *
 * THIS OBJECT IS THE SINGLE SOURCE OF TRUTH. The zod enum below is derived from
 * its keys, so an action the client can send but the server would reject is now
 * a TypeScript error rather than a runtime failure.
 *
 * It is derived because it was previously duplicated, and the two copies drifted:
 * the enum listed three actions while the page had grown to five. Both
 * `legacy_intention_*` and `guide_request_post` were rejected by the validator, so
 * the intention step failed on submit with a generic error. It is the highest
 * value action on the page, and nothing about the failure was visible from the
 * page code.
 */
export const BEACON_ACTIONS = {
  guide_download: "LEGACY-GUIDE-DOWNLOAD",
  /** Printed guide by post. Higher value lead: it carries a postal address. */
  guide_request_post: "LEGACY-GUIDE-REQUEST-POST",
  sample_form_complete: "LEGACY-SAMPLE-FORM-COMPLETE",
  callback_request: "LEGACY-CALLBACK-REQUEST",
  /*
   * Recorded legacy intentions, split by stage.
   *
   * These are segmented separately from every other action on purpose: a
   * recorded intention is worth orders of magnitude more than a guide request,
   * and stewardship for someone who has already written us into their Will is a
   * different conversation from someone still considering it.
   */
  legacy_intention_already: "LEGACY-INTENTION-ALREADY",
  legacy_intention_intend: "LEGACY-INTENTION-INTEND",
  legacy_intention_considering: "LEGACY-INTENTION-CONSIDERING",
  /*
   * The questionnaire was completed and submitted.
   *
   * The highest value action on the site by a wide margin: this person has just
   * written down their family, their executors and their intention to leave a
   * gift. On the Farzan workflow call this is the trigger that creates the call
   * task for Fatima in Beacon, which is why it is tagged separately from
   * `sample_form_complete` (a partial walkthrough) and from the intention
   * actions (a stated intention with no detail behind it).
   */
  will_form_complete: "LEGACY-WILL-FORM-COMPLETE",
} as const;

export type BeaconAction = keyof typeof BEACON_ACTIONS;

const ACTION_KEYS = Object.keys(BEACON_ACTIONS) as [BeaconAction, ...BeaconAction[]];

export const SOURCE_TAGS = [
  "SOURCE-META",
  "SOURCE-GOOGLE",
  "SOURCE-EMAIL",
  "SOURCE-ORGANIC",
  "SOURCE-REFERRAL",
  "SOURCE-EVENT",
  "SOURCE-STAFF",
] as const;

/**
 * Postal address, sent only when a printed guide is requested.
 *
 * Optional as a whole: while `postalGuideAvailable` is false the page never
 * collects it, and nothing here should require it.
 *
 * NOTE FOR WHOEVER FLIPS postalGuideAvailable: Mailchimp will reject a merge field
 * the audience does not define. Confirm the audience has an ADDRESS merge field
 * before enabling the postal option, or the request will fail with a 400.
 */
export const PostalAddress = z.object({
  address1: z.string().trim().max(120),
  address2: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().max(80),
  postcode: z.string().trim().max(16),
});

export type PostalAddressType = z.infer<typeof PostalAddress>;

export const SubscribeInput = z.object({
  email: z.string().email(),
  firstName: z.string().trim().max(100).optional().default(""),
  lastName: z.string().trim().max(100).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  // Derived from BEACON_ACTIONS so the client and server can never disagree.
  action: z.enum(ACTION_KEYS),
  sourceTag: z.enum(SOURCE_TAGS).optional().default("SOURCE-ORGANIC"),
  address: PostalAddress.optional(),
  /** Which country's will this concerns. Defaults to UK for landing-page actions. */
  region: z.enum(REGION_CODES).optional().default("UK"),
});

export type SubscribeInputType = z.infer<typeof SubscribeInput>;

/** Beacon tag set for a submission. Always additive, never removes tags. */
export function buildBeaconTags(
  action: BeaconAction,
  sourceTag: string,
  region: RegionTagCode = "UK",
): string[] {
  return [PROGRAM_TAG, BEACON_ACTIONS[action], REGION_TAGS[region], sourceTag];
}

export function parseDataCenter(apiKey: string): string | null {
  const m = apiKey.match(/-(us\d+)$/);
  return m ? m[1] : MAILCHIMP_DC;
}
