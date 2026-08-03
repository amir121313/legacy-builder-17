import { z } from "zod";

/** UK Beacon Pipeline configuration. */
export const MAILCHIMP_LIST_ID = "c210925626";
export const MAILCHIMP_DC = "us15";
export const REGION_TAG = "REGION-UK";
export const PROGRAM_TAG = "LEGACY-PROGRAM";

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
});

export type SubscribeInputType = z.infer<typeof SubscribeInput>;

/** Beacon tag set for a submission. Always additive, never removes tags. */
export function buildBeaconTags(action: BeaconAction, sourceTag: string): string[] {
  return [PROGRAM_TAG, BEACON_ACTIONS[action], REGION_TAG, sourceTag];
}

export function parseDataCenter(apiKey: string): string | null {
  const m = apiKey.match(/-(us\d+)$/);
  return m ? m[1] : MAILCHIMP_DC;
}
