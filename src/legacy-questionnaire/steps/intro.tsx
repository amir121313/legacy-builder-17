import { useState } from "react";
import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { FormField, ChoicePills } from "../components/FormField";
import { StepDef, StepContext } from "./types";
import { REGIONS, RegionCode } from "../config/regions";
import { ESTIMATED_MINUTES, CANONICAL_SECTIONS } from "../config/questionnaire";

function TermsModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-terms-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="intro-terms-title" className="font-serif text-2xl text-teal-deep leading-tight">
            Terms and Conditions of use of the example Will form
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-2xl leading-none text-ink/60 hover:text-ink"
          >
            &times;
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm text-ink/80 leading-relaxed">
          <p>
            The information in the Legacy of Zahra Will section of this website, which does not
            purport to be a comprehensive or complete answer to any specific inheritance scenario,
            has been provided by The Zahra Trust (hereinafter referred to as &ldquo;the
            Organisation&rdquo;), and has not been independently verified for compliance with UK
            laws on inheritance or taxation, or the laws of any other country. While the contents
            of this website have been prepared in good faith, no representation, warranty,
            assurance or undertaking (express or implied) is made, and no responsibility or
            liability is or will be accepted by the Organisation or by its officers, employees,
            members or agents in relation to the adequacy, accuracy, completeness or
            reasonableness of the contents of this website. All and any such responsibility and
            liability is expressly disclaimed. The recipient acknowledges and agrees that no
            person has, nor is held out as having, any authority to give any statement, warranty,
            representation, assurance or undertaking on behalf of the Organisation in connection
            with the content of this website.
          </p>
          <p>
            No information set out, or referred to, in this website shall form the basis of any
            contract.
          </p>
          <p>
            The Organisation gives no undertaking to provide any recipient with access to any
            additional information or to update the contents of this website or to give any
            additional information, or to correct any inaccuracies in it which may become
            apparent.
          </p>
          <p>
            By ticking the terms and conditions box you confirm that you have read and accept
            these terms.
          </p>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

function TermsCheckbox({
  accepted,
  onToggle,
  onOpen,
}: {
  accepted: boolean;
  onToggle: (v: boolean) => void;
  onOpen: () => void;
}) {
  return (
    <label className="mt-6 flex items-start gap-3 rounded-xl border border-ink/15 bg-white p-4 cursor-pointer">
      <input
        type="checkbox"
        className="mt-1 h-5 w-5 rounded border-ink/30 text-teal-deep focus:ring-teal"
        checked={accepted}
        onChange={(e) => onToggle(e.target.checked)}
      />
      <span className="text-sm text-ink/80">
        I agree to the{" "}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onOpen();
          }}
          className="text-teal-deep underline"
        >
          terms and conditions
        </button>{" "}
        of use of the example Will form.
      </span>
    </label>
  );
}

function EmailStep({ ctx }: { ctx: StepContext }) {
  const { form, goNext } = ctx;
  const value = (form.watch("applicantEmail") ?? "").trim();
  const valid = EMAIL_RE.test(value);
  const [accepted, setAccepted] = useState<boolean>(!!form.getValues("termsAccepted"));
  const [termsOpen, setTermsOpen] = useState(false);

  return (
    <div>
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
        Let&rsquo;s begin. What&rsquo;s your email address?
      </h1>
      <p className="mt-5 text-ink/75 leading-relaxed">
        Bismillah ir-Rahman ir-Raheem. By completing this form, you will receive a sample Will.
        Your personal information will be stored securely.
        Information will not be shared with other organisations.
      </p>

      <div className="mt-6 max-w-md">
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
      </div>
      <p className="mt-4 text-sm text-ink/55">
        We use your email only to send you a copy of your sample Will and to help you complete
        the form. Your personal information will be stored securely and will not be shared with
        other organisations.
      </p>
      <p className="mt-3 text-sm text-ink/55">
        Disclaimer: the sample Will has not been independently verified for every UK, US, or
        Canadian legal and tax situation.
      </p>

      <TermsCheckbox
        accepted={accepted}
        onToggle={(v) => {
          setAccepted(v);
          form.setValue("termsAccepted", v, { shouldDirty: true });
        }}
        onOpen={() => setTermsOpen(true)}
      />

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={goNext} disabled={!valid || !accepted}>
          Continue
        </Button>
      </div>

      {termsOpen ? <TermsModal onClose={() => setTermsOpen(false)} /> : null}
    </div>
  );
}

function WelcomeStep({ ctx }: { ctx: StepContext }) {
  const { goNext } = ctx;

  return (
    <div>
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
        Begin your Will, in the way of Sayyida Zahra (sa).
      </h1>
      <p className="mt-5 text-ink/75 text-base sm:text-lg leading-relaxed">
        This form gathers what your legal adviser and scholar will need to prepare your Will. It
        takes around 20 minutes.
      </p>
      <p className="mt-3 text-ink/75 leading-relaxed">
        Your answers are saved as you go, so you can leave and return any time.
      </p>
      <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-teal-deep/75">
        <span className="rounded-full bg-teal-deep/5 px-3 py-1">
          About {ESTIMATED_MINUTES} minutes
        </span>
        <span className="rounded-full bg-teal-deep/5 px-3 py-1">
          {CANONICAL_SECTIONS.length} short sections
        </span>
        <span className="rounded-full bg-teal-deep/5 px-3 py-1">Saved as you go</span>
      </div>
      <p className="mt-3 text-ink/70 leading-relaxed">
        May this be sadaqah jariyah for you and your loved ones, Insha&apos;Allah.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={goNext}>Begin</Button>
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
 *  - Email is captured on the very FIRST screen (Khalil change 1) so any
 *    partial/abandoned form still carries an address for follow-up.
 *  - Address is a structured, region-aware block (Khalil change 2) not one
 *    free-text box, so the data is ready for a donor profile.
 *  - "Will" (the document) is capitalised throughout (Khalil change 5).
 */

const SECTION = "Introduction";
const CONTACT = "Contact details";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const introSteps: StepDef[] = [
  // FIRST SCREEN, email up front so we can follow up even on drop-off.
  {
    id: "intro_email",
    sectionLabel: SECTION,
    eyebrow: "Legacy of Zahra (sa)",
    render: (ctx) => <EmailStep ctx={ctx} />,
    validate: (v) => {
      if (!v.applicantEmail || !EMAIL_RE.test(v.applicantEmail.trim())) {
        return "Please enter a valid email address.";
      }
      if (!v.termsAccepted) {
        return "Please agree to the terms and conditions to continue.";
      }
      return null;
    },
  },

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
        <p className="mt-4 text-ink/75 leading-relaxed">
          If you do not know an answer, type <em>PLACEHOLDER</em> in the field and email{" "}
          <a className="text-teal-deep underline" href="mailto:legacy@zahratrust.com">
            legacy@zahratrust.com
          </a>{" "}
          within three days. Our team will help.
        </p>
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
        region.code === "UK"
          ? "County (optional)"
          : region.code === "CA"
            ? "Province"
            : "State";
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

  {
    id: "details_revoke_note",
    sectionLabel: CONTACT,
    eyebrow: CONTACT,
    render: ({ goNext, region }) => (
      <div>
        <div className="rounded-2xl bg-teal-deep text-ivory p-7 sm:p-10 shadow-soft">
          <div className="uppercase tracking-[0.18em] text-xs font-semibold text-gold/90 mb-3">
            Good progress
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl leading-snug">
            One thing to note before we continue.
          </h2>
          <p className="mt-3 text-ivory/85 leading-relaxed">
            Your new Will is written to revoke any earlier Wills you may have made. Your{" "}
            {region.legalProfessional} will confirm this when your Will is prepared.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },
];
