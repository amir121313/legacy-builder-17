import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { FormField, ChoicePills } from "../components/FormField";
import { StepDef, StepContext } from "./types";
import { REGIONS, RegionCode } from "../config/regions";
import { ESTIMATED_MINUTES } from "../config/questionnaire";

function WelcomeStep({ ctx }: { ctx: StepContext }) {
  const { goNext, region, sectionCount } = ctx;

  return (
    <div>
      {/*
        The same question the landing page hero asks.

        Repeating it is the point: someone arrives here by pressing a button on
        that hero, and meeting the identical question on the first screen of the
        form is what makes the two surfaces read as one journey rather than a
        website and an application. PLACEHOLDER pending ARJ tone sign off.
      */}
      {/* Title case, matching the landing hero exactly. The echo only works if
          the two read as the same sentence. */}
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
        What Will You Leave Behind?
      </h1>
      <p className="mt-5 text-ink/75 text-base sm:text-lg leading-relaxed">
        A Will protects the people you love, settles your duties, and sets a legacy in motion. This
        questionnaire gathers your answers in one place, so you arrive at your own{" "}
        {region.legalProfessional} prepared.
      </p>
      <p className="mt-3 text-ink/75 leading-relaxed">
        Your answers are saved on this device as you go, so you can leave and return any time.
        Nothing is sent to us until you choose to submit.
      </p>
      <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-teal-deep">
        <span className="rounded-full bg-teal-deep/5 px-3 py-1">
          About {ESTIMATED_MINUTES} minutes
        </span>
        {/* From the live flow, not CANONICAL_SECTIONS. See StepContext.sectionCount. */}
        <span className="rounded-full bg-teal-deep/5 px-3 py-1">{sectionCount} short sections</span>
        <span className="rounded-full bg-teal-deep/5 px-3 py-1">Saved as you go</span>
      </div>
      {/* TODO: ARJ fiqh approval, du'a and honorific framing below. */}
      <p className="mt-4 text-ink/75 leading-relaxed">
        Bismillah ir-Rahman ir-Raheem. May this be sadaqah jariyah for you and your loved ones,
        Insha&apos;Allah.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={goNext}>Begin</Button>
      </div>
    </div>
  );
}

/**
 * Email (required) plus phone (optional, and the phone IS the callback consent).
 *
 * Position matters here. This screen used to be the FIRST thing in the flow,
 * asking for an email address and acceptance of the terms and conditions before
 * the visitor had been told what the questionnaire was for. Two problems with
 * that: it is the highest-friction possible opening for a page reached from a
 * landing-page button, and the same terms tick was then asked for a second time
 * on the consent screen before submitting.
 *
 * Contact now sits after the welcome, the region and the name, which is still
 * early enough to follow up on a part-finished form, and the terms are accepted
 * once, at the point of submission, where accepting them actually means
 * something. The trade-off is real and worth stating: someone who leaves on
 * screen two or three is now anonymous. The autosaved draft means they resume
 * where they left off if they come back on the same device.
 */
function ContactStep({ ctx }: { ctx: StepContext }) {
  const { form, goNext } = ctx;
  const email = (form.watch("applicantEmail") ?? "").trim();
  const valid = EMAIL_RE.test(email);

  return (
    <div>
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
        How can we reach you?
      </h1>
      <p className="mt-3 text-ink/75 leading-relaxed">
        So our team can confirm your answers were received, and help if anything needs completing.
      </p>

      <div className="mt-6 grid gap-6">
        <FormField label="Email address">
          {(id) => (
            <input
              id={id}
              type="email"
              inputMode="email"
              autoComplete="email"
              className="input-base"
              placeholder="you@example.com"
              {...form.register("applicantEmail")}
            />
          )}
        </FormField>
        <FormField
          label="Phone number"
          help="Optional. Add your number only if you would like a call from our team about your answers. We will not telephone you otherwise."
        >
          {(id) => (
            <input
              id={id}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className="input-base"
              placeholder="Optional"
              {...form.register("applicantPhone")}
            />
          )}
        </FormField>
      </div>

      {/*
        Honest about what the email is used for. An earlier version of this
        screen said "we use your email only to send you a copy of your sample
        Will", but per the Farzan workflow call that email does not exist in
        MailChimp yet, so it promised something the system cannot do.
      */}
      <p className="mt-5 text-sm text-ink/75">
        We use your details to confirm your answers and to help you finish the form. Your
        information is stored securely and is not shared with other organisations.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={goNext} disabled={!valid}>
          Continue
        </Button>
      </div>
    </div>
  );
}

/**
 * Section: Introduction + Contact Details.
 *
 * PLACEHOLDER: all welcome and disclaimer copy below is provisional and must
 * be confirmed by ARJ, the scholars, and a solicitor before launch.
 * TODO: ARJ fiqh approval, welcome framing, honorifics, du'a wording.
 * TODO: solicitor wording review, "revoke earlier Wills" note.
 *
 * REVIEW NOTES (Khalil pass):
 *  - Address is a structured, region-aware block (Khalil change 2) not one
 *    free-text box, so the data is ready for a donor profile.
 *  - "Will" (the document) is capitalised throughout (Khalil change 5).
 *  - Contact moved OFF the first screen, see ContactStep above for why. The
 *    first screen is now the landing page's own question, which is what makes
 *    the click from the hero feel continuous.
 */

const SECTION = "Introduction";
const CONTACT = "Contact details";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const introSteps: StepDef[] = [
  {
    id: "intro_welcome",
    sectionLabel: SECTION,
    eyebrow: "Legacy of Zahra (sa)",
    render: (ctx) => <WelcomeStep ctx={ctx} />,
  },

  {
    id: "intro_region",
    sectionLabel: SECTION,
    eyebrow: "Where are you?",
    render: ({ form, goNext }) => {
      const value = form.watch("region");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Which country are you in?
          </h1>
          <p className="mt-3 text-ink/65">
            This sets the correct charity details and wording for your Will.
          </p>
          <div className="mt-6">
            <ChoicePills
              name="region"
              value={value}
              onChange={(v) => {
                form.setValue("region", v as RegionCode, { shouldDirty: true });
                // Mirror region onto the payload tag for per-region routing.
                form.setValue("submissionRegion", v as RegionCode, { shouldDirty: true });
              }}
              options={(Object.keys(REGIONS) as RegionCode[]).map((code) => ({
                value: code,
                label: REGIONS[code].label,
              }))}
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!value}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },
  {
    id: "intro_before_you_start",
    sectionLabel: SECTION,
    eyebrow: "Before you start",
    render: ({ goNext, region }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          What this form does, and what it does not.
        </h1>
        <p className="mt-5 text-ink/75 leading-relaxed">
          The Zahra Trust offers guidance, not legal or religious rulings. This form gathers your
          family, executor, guardian, asset, and bequest details.
        </p>
        <p className="mt-3 text-ink/75 leading-relaxed">
          <strong>It does not calculate your inheritance shares.</strong> Those are set according to
          the Imami Ja&apos;fari school, with the help of a qualified {region.legalProfessional} and
          qualified Shia scholarly guidance.
        </p>
        {/* Was: "type PLACEHOLDER in the field and email us within three days."
            That put a deadline on the supporter and used our internal review
            word as user-facing copy. Not knowing an answer should not feel like
            a failure state with a clock on it. */}
        <p className="mt-4 text-ink/75 leading-relaxed">
          If you are unsure of an answer, leave it blank or type <em>NOT SURE</em>. You can email{" "}
          <a className="text-teal-deep underline" href="mailto:legacy@zahratrust.com">
            legacy@zahratrust.com
          </a>{" "}
          at any time and our team will help you complete it.
        </p>

        {/* Revocation note, merged in from what used to be its own screen. It
            was a tap-only interstitial in the middle of the contact section,
            which cost a step and separated a legal point from the screen that
            makes every other legal point. PLACEHOLDER pending solicitor sign
            off. */}
        <div className="mt-6 rounded-2xl bg-teal-deep text-ivory p-6 sm:p-7 shadow-soft">
          <div className="uppercase tracking-[0.18em] text-xs font-semibold text-gold mb-2">
            One thing to note
          </div>
          <p className="text-ivory/90 leading-relaxed">
            A new Will normally revokes any earlier Wills you have made. Your{" "}
            {region.legalProfessional} will confirm this with you when your Will is prepared.
          </p>
        </div>

        <div className="mt-6">
          <Disclaimer>
            Information only. This is not legal or religious advice. Please consult a qualified{" "}
            {region.legalProfessional}, and your marja or scholar, before finalising your Will.
          </Disclaimer>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },

  {
    id: "details_first_names",
    sectionLabel: CONTACT,
    eyebrow: CONTACT,
    render: ({ form, goNext }) => {
      const value = form.watch("firstNames") ?? "";
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            What are your first names, including any middle names?
          </h1>
          <div className="mt-6">
            <FormField label="First names">
              {(id) => (
                <input
                  id={id}
                  type="text"
                  autoComplete="given-name"
                  className="input-base"
                  placeholder="e.g. Fatima Zahra"
                  {...form.register("firstNames")}
                />
              )}
            </FormField>
          </div>
          <div className="mt-6">
            <FormField label="Gender">
              {() => (
                <ChoicePills
                  name="gender"
                  value={form.watch("gender")}
                  onChange={(v) => form.setValue("gender", v, { shouldDirty: true })}
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                  ]}
                />
              )}
            </FormField>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={value.trim().length === 0}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
    validate: (v) =>
      v.firstNames && v.firstNames.trim().length > 0 ? null : "Please enter your first names.",
  },

  {
    id: "details_contact",
    sectionLabel: CONTACT,
    eyebrow: CONTACT,
    render: (ctx) => <ContactStep ctx={ctx} />,
    validate: (v) =>
      v.applicantEmail && EMAIL_RE.test(v.applicantEmail.trim())
        ? null
        : "Please enter a valid email address.",
  },

  // Structured, region-aware address block (Khalil change 2). Fields adapt
  // per region: County (UK, optional) / Province (CA) / State (US), and
  // Postcode / Postal code / ZIP code.
  {
    id: "details_address",
    sectionLabel: CONTACT,
    eyebrow: CONTACT,
    render: ({ form, goNext, region }) => {
      const line1 = (form.watch("addressLine1") ?? "").trim();
      const city = (form.watch("addressCity") ?? "").trim();
      const postcode = (form.watch("addressPostcode") ?? "").trim();
      const canContinue = line1.length > 0 && city.length > 0 && postcode.length > 0;

      const regionLabel =
        region.code === "UK" ? "County (optional)" : region.code === "CA" ? "Province" : "State";
      const postcodeLabel =
        region.code === "UK" ? "Postcode" : region.code === "CA" ? "Postal code" : "ZIP code";

      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            What is your address?
          </h1>
          <p className="mt-2 text-ink/65">
            We keep this so your {region.legalProfessional} and our team can reach you.
          </p>
          <div className="mt-6 grid gap-5">
            <FormField label="Address line 1">
              {(id) => (
                <input
                  id={id}
                  type="text"
                  autoComplete="address-line1"
                  className="input-base"
                  placeholder="House or flat, street"
                  {...form.register("addressLine1")}
                />
              )}
            </FormField>
            <FormField label="Address line 2 (optional)">
              {(id) => (
                <input
                  id={id}
                  type="text"
                  autoComplete="address-line2"
                  className="input-base"
                  {...form.register("addressLine2")}
                />
              )}
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label={region.code === "US" ? "City" : "Town or city"}>
                {(id) => (
                  <input
                    id={id}
                    type="text"
                    autoComplete="address-level2"
                    className="input-base"
                    {...form.register("addressCity")}
                  />
                )}
              </FormField>
              <FormField label={regionLabel}>
                {(id) => (
                  <input
                    id={id}
                    type="text"
                    autoComplete="address-level1"
                    className="input-base"
                    {...form.register("addressRegion")}
                  />
                )}
              </FormField>
            </div>
            <div className="max-w-xs">
              <FormField label={postcodeLabel}>
                {(id) => (
                  <input
                    id={id}
                    type="text"
                    autoComplete="postal-code"
                    className="input-base"
                    {...form.register("addressPostcode")}
                  />
                )}
              </FormField>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!canContinue}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
    validate: (v) => {
      const l1 = (v.addressLine1 ?? "").trim();
      const city = (v.addressCity ?? "").trim();
      const pc = (v.addressPostcode ?? "").trim();
      if (!l1) return "Please enter the first line of your address.";
      if (!city) return "Please enter your town or city.";
      if (!pc) return "Please enter your postcode or ZIP.";
      return null;
    },
  },
];
