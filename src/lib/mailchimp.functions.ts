import { createServerFn } from "@tanstack/react-start";
import { createHash } from "crypto";
import {
  MAILCHIMP_LIST_ID,
  SubscribeInput,
  buildBeaconTags,
  parseDataCenter,
} from "./mailchimp.server";

/**
 * Beacon Pipeline subscribe endpoint (UK).
 *
 * Preserves: upsert by MD5 email hash, duplicate prevention, double opt-in
 * (status_if_new: "pending"), server-side API key handling, error handling.
 * Tags are applied additively through the /tags endpoint so previously applied
 * Beacon tags are never removed.
 */
export const subscribeToMailchimp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => SubscribeInput.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.MAILCHIMP_API_KEY;
    if (!apiKey) {
      console.error("MAILCHIMP_API_KEY missing");
      return { ok: false, error: "server_misconfigured" as const };
    }

    const dc = parseDataCenter(apiKey);
    if (!dc) {
      console.error("MAILCHIMP_API_KEY missing data-center suffix");
      return { ok: false, error: "server_misconfigured" as const };
    }

    const emailLower = data.email.toLowerCase();
    const subscriberHash = createHash("md5").update(emailLower).digest("hex");
    const auth = `Basic ${Buffer.from(`anystring:${apiKey}`).toString("base64")}`;
    const base = `https://${dc}.api.mailchimp.com/3.0/lists/${MAILCHIMP_LIST_ID}/members/${subscriberHash}`;

    const merge_fields: Record<string, unknown> = {};
    if (data.firstName) merge_fields.FNAME = data.firstName;
    if (data.lastName) merge_fields.LNAME = data.lastName;
    if (data.phone) merge_fields.PHONE = data.phone;
    /*
     * Postal address, only present when a printed guide was requested.
     *
     * Mailchimp's ADDRESS merge field takes a structured object rather than a
     * string, hence the shape below. It is sent only when an address is supplied,
     * so an audience without an ADDRESS merge field is unaffected while the
     * postal option stays gated off.
     */
    if (data.address) {
      merge_fields.ADDRESS = {
        addr1: data.address.address1,
        addr2: data.address.address2 ?? "",
        city: data.address.city,
        state: "",
        zip: data.address.postcode,
        // Follows the selected region rather than a hardcoded "GB", which would
        // have filed a Canadian or US address as a British one.
        country: { UK: "GB", CA: "CA", US: "US" }[data.region],
      };
    }

    try {
      const res = await fetch(base, {
        method: "PUT",
        headers: { Authorization: auth, "Content-Type": "application/json" },
        body: JSON.stringify({
          email_address: emailLower,
          status_if_new: "pending",
          merge_fields,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        console.error(`Mailchimp upsert failed [${res.status}]: ${errBody}`);
        return { ok: false, error: "mailchimp_error" as const, status: res.status };
      }

      const tags = buildBeaconTags(data.action, data.sourceTag, data.region);
      const tagRes = await fetch(`${base}/tags`, {
        method: "POST",
        headers: { Authorization: auth, "Content-Type": "application/json" },
        body: JSON.stringify({
          tags: tags.map((name) => ({ name, status: "active" })),
        }),
      });

      if (!tagRes.ok) {
        const errBody = await tagRes.text();
        console.error(`Mailchimp tagging failed [${tagRes.status}]: ${errBody}`);
        return { ok: false, error: "mailchimp_error" as const, status: tagRes.status };
      }

      return { ok: true as const, tags };
    } catch (err) {
      console.error("Mailchimp request threw", err);
      return { ok: false, error: "network_error" as const };
    }
  });
