import { useState } from "react";
import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { clearDraft } from "../lib/useAutosave";
import { submitWillIntake } from "../lib/api";
import { REGIONS } from "../config/regions";
import { StepDef, StepContext } from "./types";

/**
 * Consent + submit + confirmation.
 *
 * Submission goes to Netlify Forms (see lib/api.ts) AND triggers the
 * region-tagged notification to the legacy inbox (Khalil changes 3 + 7):
 *   - stored record: Netlify Forms captures every submission.
 *   - email notification: routed by region tag to the legacy@ inbox
 *     (TODO: confirm final legacy@zahratrust.com destination + per-region
 *     mailing list with Sarah / Mehak before launch).
 *
 * The confirmation screen returns a keepable summary the supporter can
 * print or save (Khalil change 8), including the region-appropriate
 * suggested bequest wording from regions.ts.
 *
 * PLACEHOLDER: confirm the real handoff process, partners, and the
 * "we will email you a copy" promise with ARJ and a solicitor before launch.
 */

const DRAFT_KEY = "legacy-of-zahra-draft";

function ConsentSubmit({ ctx }: { ctx: StepContext }) {
  const { form, goNext, region } = ctx;
  const [accepted, setAccepted] = useState<boolean>(!!form.getValues("privacyAccepted"));
  const [termsAccepted, setTermsAccepted] = useState<boolean>(
    !!form.getValues("termsAccepted"),
  );
  const [termsOpen, setTermsOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");

  const canSubmit = accepted && termsAccepted && status !== "submitting";

  const onSubmit = async () => {
    if (!canSubmit) return;
    form.setValue("privacyAccepted", true, { shouldDirty: true });
    form.setValue("termsAccepted", true, { shouldDirty: true });
    form.setValue("submissionRegion", region.code, { shouldDirty: true });
    setStatus("submitting");
    try {
      const values = form.getValues();
      const result = await submitWillIntake(values);
      if (!result.ok) {
        setStatus("error");
        return;
      }
      const email = String(values.applicantEmail ?? "").trim();
      if (email) {
        try {
          const { subscribeToMailchimp } = await import("@/lib/mailchimp.functions");
          const { getBeaconSource } = await import("@/lib/beacon");
          await subscribeToMailchimp({
            data: {
              email,
              firstName: String(values.firstNames ?? "").trim(),
              action: "sample_form_complete",
              sourceTag: getBeaconSource(),
            },
          });
        } catch {
          /* tagging must never block the supporter's submission */
        }
      }
      clearDraft(DRAFT_KEY);

      goNext();
    } catch {
      setStatus("error");
    }
  };

  return (
    <div>
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
        One last step.
      </h1>
      <p className="mt-3 text-ink/65">
        Please confirm we may hold your answers so our team and your {region.legalProfessional} can
        help.
      </p>

      <label className="mt-6 flex items-start gap-3 rounded-xl border border-ink/15 bg-white p-4 cursor-pointer">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 rounded border-ink/30 text-teal-deep focus:ring-teal"
          checked={accepted}
          onChange={(e) => {
            setAccepted(e.target.checked);
            form.setValue("privacyAccepted", e.target.checked, { shouldDirty: true });
          }}
        />
        <span className="text-sm text-ink/80">
          I confirm The Zahra Trust may use this information strictly in line with its{" "}
          <a
            href="https://zahratrust.com/privacy-policy/"
            target="_blank"
            rel="noreferrer"
            className="text-teal-deep underline"
          >
            privacy policy
          </a>
          .
        </span>
      </label>

      <label className="mt-4 flex items-start gap-3 rounded-xl border border-ink/15 bg-white p-4 cursor-pointer">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 rounded border-ink/30 text-teal-deep focus:ring-teal"
          checked={termsAccepted}
          onChange={(e) => {
            setTermsAccepted(e.target.checked);
            form.setValue("termsAccepted", e.target.checked, { shouldDirty: true });
          }}
        />
        <span className="text-sm text-ink/80">
          I agree to the{" "}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setTermsOpen(true);
            }}
            className="text-teal-deep underline"
          >
            terms and conditions
          </button>{" "}
          of use of the example Will form.
        </span>
      </label>

      <p className="mt-3 text-sm text-ink/65">
        Disclaimer: the sample Will has not been independently verified for every UK, US, or
        Canadian legal and tax situation.
      </p>

      <div className="mt-6">
        <Disclaimer>
          Information only. This is not legal or religious advice. A qualified{" "}
          {region.legalProfessional} will prepare your Will, and inheritance shares will be set
          according to the Imami Ja&apos;fari school with qualified Shia scholarly guidance.
        </Disclaimer>
      </div>

      {status === "error" ? (
        <p role="alert" className="mt-4 text-sm text-red-700">
          Something went wrong sending your answers. Please try again, or email
          legacy@zahratrust.com and we will help.
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={onSubmit} disabled={!canSubmit}>
          {status === "submitting" ? "Sending\u2026" : "Submit my answers"}
        </Button>
      </div>

      {termsOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setTermsOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="terms-title"
                className="font-serif text-2xl text-teal-deep leading-tight"
              >
                Terms and Conditions of use of the example Will form
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setTermsOpen(false)}
                className="text-2xl leading-none text-ink/60 hover:text-ink"
              >
                &times;
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-ink/80 leading-relaxed">
              <p>
                The information in the Legacy of Zahra Will section of this website, which does
                not purport to be a comprehensive or complete answer to any specific inheritance
                scenario, has been provided by The Zahra Trust (hereinafter referred to as
                &ldquo;the Organisation&rdquo;), and has not been independently verified for
                compliance with UK laws on inheritance or taxation, or the laws of any other
                country. While the contents of this website have been prepared in good faith, no
                representation, warranty, assurance or undertaking (express or implied) is made,
                and no responsibility or liability is or will be accepted by the Organisation or
                by its officers, employees, members or agents in relation to the adequacy,
                accuracy, completeness or reasonableness of the contents of this website. All and
                any such responsibility and liability is expressly disclaimed. The recipient
                acknowledges and agrees that no person has, nor is held out as having, any
                authority to give any statement, warranty, representation, assurance or
                undertaking on behalf of the Organisation in connection with the content of this
                website.
              </p>
              <p>
                No information set out, or referred to, in this website shall form the basis of
                any contract.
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
              <Button onClick={() => setTermsOpen(false)}>Close</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


function SummaryRow({ label, value }: { label: string; value: string }) {
  if (!value || value === "\u2014") return null;
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_1fr] gap-3 py-2 border-b border-ink/10 text-sm">
      <dt className="text-ink/55">{label}</dt>
      <dd className="text-ink/90 whitespace-pre-wrap break-words">{value}</dd>
    </div>
  );
}

function ThankYou({ ctx }: { ctx: StepContext }) {
  const v = ctx.form.getValues();
  const firstName = (v.firstNames ?? "").trim().split(/\s+/)[0];
  const joined = v.joinLegacyCircle === "yes";
  const region = REGIONS[v.region];
  const wantsMoreInfo = v.leaveGiftToTzt === "more_info";

  const addressParts = [
    v.addressLine1,
    v.addressLine2,
    v.addressCity,
    v.addressRegion,
    v.addressPostcode,
  ]
    .map((p) => (p ?? "").trim())
    .filter(Boolean);
  const address = addressParts.join(", ") || (v.address ?? "");

  const giftLine =
    v.leaveGiftToTzt === "yes"
      ? v.giftValue
        ? v.giftUnit === "percent"
          ? `${v.giftValue}% of my estate to The Zahra Trust`
          : `${region.currencySymbol}${v.giftValue} to The Zahra Trust`
        : "Gift intended to The Zahra Trust"
      : v.leaveGiftToTzt === "more_info"
        ? "Would like more information about leaving a gift"
        : "Not at this time";

  const executors =
    [v.executor1Name, v.executor2].filter((x) => x && x.trim()).join("; ") || "";

  return (
    <div>
      <div className="rounded-2xl bg-teal-deep text-ivory p-7 sm:p-10 shadow-soft print:hidden">
        <div className="uppercase tracking-[0.18em] text-xs font-semibold text-gold/90 mb-3">
          Thank you
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl leading-snug">
          {firstName ? `JazakAllah, ${firstName}.` : "JazakAllah."}
        </h2>
        {/* PLACEHOLDER: confirm the real handoff process and partners before launch. */}
        <p className="mt-4 text-ivory/85 leading-relaxed">
          We have your answers on file. A member of our team will be in touch with{" "}
          <strong>{v.applicantEmail}</strong> within one business day. A qualified{" "}
          {region.legalProfessional} will prepare your Will, and we can connect you with Shia
          scholarly guidance for your inheritance shares, set according to the Imami Ja&apos;fari
          school.
        </p>
        {wantsMoreInfo ? (
          <p className="mt-3 text-ivory/85 leading-relaxed">
            You asked for more information before deciding on a gift. Our legacy team will be in
            touch, Insha&apos;Allah.
          </p>
        ) : null}
        {joined ? (
          <p className="mt-3 text-ivory/85 leading-relaxed">
            Welcome to the Legacy Circle. We will hold your intention in confidence, and keep you in
            our du&apos;a, Insha&apos;Allah.
          </p>
        ) : null}
      </div>

      {/* Keepable Will summary, printable / save-as-PDF (Khalil change 8). */}
      <section
        aria-labelledby="will-summary-title"
        className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 sm:p-8 shadow-sm print:border-0 print:shadow-none print:p-0"
      >
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2
              id="will-summary-title"
              className="font-serif text-2xl sm:text-3xl text-teal-deep leading-tight"
            >
              Your Will summary
            </h2>
            <p className="mt-2 text-sm text-ink/60">
              A record of what you shared today. Your {region.legalProfessional} will use this
              information to prepare your final Will.
            </p>
          </div>
          <div className="flex gap-2 print:hidden">
            <Button variant="ghost" onClick={() => window.print()}>
              Print or save as PDF
            </Button>
          </div>
        </div>

        <dl className="mt-6">
          <SummaryRow label="Name" value={(v.firstNames ?? "").trim()} />
          <SummaryRow label="Email" value={(v.applicantEmail ?? "").trim()} />
          <SummaryRow label="Country" value={region.label} />
          <SummaryRow label="Address" value={address} />
          <SummaryRow
            label="Marital status"
            value={
              v.married === "yes"
                ? v.spouseName
                  ? `Married to ${v.spouseName}`
                  : "Married"
                : v.married === "no"
                  ? "Not married"
                  : ""
            }
          />
          <SummaryRow
            label="Children"
            value={
              typeof v.childrenCount === "number"
                ? `${v.childrenCount}${
                    typeof v.sonsCount === "number" || typeof v.daughtersCount === "number"
                      ? ` (${v.sonsCount ?? 0} sons, ${v.daughtersCount ?? 0} daughters)`
                      : ""
                  }`
                : ""
            }
          />
          <SummaryRow label="Executor(s)" value={executors} />
          <SummaryRow label="Guardian" value={(v.guardianName ?? "").trim()} />
          <SummaryRow label="Specific bequests" value={(v.bequests ?? "").trim()} />
          <SummaryRow label="Gift to The Zahra Trust" value={giftLine} />
        </dl>

        <div className="mt-8">
          <h3 className="font-serif text-lg text-teal-deep">
            Suggested wording for your {region.legalProfessional}
          </h3>
          <blockquote className="mt-3 rounded-xl border border-ink/10 bg-teal-deep/[0.04] p-4 text-ink/85 italic leading-relaxed text-sm">
            &ldquo;{region.bequestWording}&rdquo;
          </blockquote>
          <p className="mt-2 text-xs text-ink/50">
            {region.charity.registrationLine}
          </p>
        </div>

        <p className="mt-6 text-xs text-ink/55">
          This summary is the information you shared with The Zahra Trust. It is not the final legal
          Will. A qualified {region.legalProfessional} will prepare and witness your Will.
        </p>
      </section>

      <p className="mt-6 text-sm text-ink/60 print:hidden">
        This is not legal or religious advice. Please consult a qualified {region.legalProfessional}
        , and your marja or scholar, before finalising your Will. If anything needs changing, email{" "}
        <a className="text-teal-deep underline" href="mailto:legacy@zahratrust.com">
          legacy@zahratrust.com
        </a>
        .
      </p>
    </div>
  );
}

export const consentSteps: StepDef[] = [
  {
    id: "consent",
    sectionLabel: "Consent",
    eyebrow: "Consent",
    render: (ctx) => <ConsentSubmit ctx={ctx} />,
  },
];

export const thanksSteps: StepDef[] = [
  {
    id: "thank_you",
    sectionLabel: "Confirmation",
    eyebrow: "Confirmation",
    render: (ctx) => <ThankYou ctx={ctx} />,
  },
];
