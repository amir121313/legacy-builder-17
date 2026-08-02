import { z } from "zod";

/** UK Beacon Pipeline configuration. */
export const MAILCHIMP_LIST_ID = "c210925626";
export const MAILCHIMP_DC = "us15";
export const REGION_TAG = "REGION-UK";
export const PROGRAM_TAG = "LEGACY-PROGRAM";

export const BEACON_ACTIONS = {
  guide_download: "LEGACY-GUIDE-DOWNLOAD",
  sample_form_complete: "LEGACY-SAMPLE-FORM-COMPLETE",
  callback_request: "LEGACY-CALLBACK-REQUEST",
} as const;

export type BeaconAction = keyof typeof BEACON_ACTIONS;

export const SOURCE_TAGS = [
  "SOURCE-META",
  "SOURCE-GOOGLE",
  "SOURCE-EMAIL",
  "SOURCE-ORGANIC",
  "SOURCE-REFERRAL",
  "SOURCE-EVENT",
  "SOURCE-STAFF",
] as const;

export const SubscribeInput = z.object({
  email: z.string().email(),
  firstName: z.string().trim().max(100).optional().default(""),
  lastName: z.string().trim().max(100).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  action: z.enum(["guide_download", "sample_form_complete", "callback_request"]),
  sourceTag: z.enum(SOURCE_TAGS).optional().default("SOURCE-ORGANIC"),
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
