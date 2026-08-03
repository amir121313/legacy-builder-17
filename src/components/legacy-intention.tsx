import { useState, type FormEvent } from "react";
import { CheckCircle, Loader2 } from "lucide-react";
import { LEGACY_CIRCLE, LEGACY_EMAIL, PRIVACY_POLICY_URL } from "@/config/contact";
import { isResolved, legacyCircleApproved } from "@/config/flags";
import { formTracking, track } from "@/lib/analytics";
import { suppressExitIntent } from "@/lib/tzt-page";

/**
 * The intention step: the missing rung on this page.
 *
 * The funnel is: paid click, guide request, guide read, solicitor conversation,
 * Will written naming TZT, and twenty years later a gift received. The page had
 * a mechanism for the first step and nothing at all between "give me your email
 * for a PDF" and "email a stranger".
 *
 * A guide request is a soft lead. Most PDFs are never opened, and a download
 * creates no obligation and leaves no trace. A recorded intention is worth
 * orders of magnitude more, because pledge to realisation rates in legacy
 * fundraising are high and a residuary share of an estate dwarfs any cash gift
 * this organisation will take this year.
 *
 * Two rules this component exists to enforce:
 *
 *   1. It is NOT binding and says so plainly, twice. A pledge form that feels
 *      like a contract does not get completed, and implying that it binds anyone
 *      would be its own compliance problem.
 *   2. It reports a distinct analytics event from the guide request and always
 *      will. They are different products with different values, and the moment
 *      they share a KPI the intention data becomes unreadable.
 */

export type IntentionStage = "already" | "intend" | "considering";

const STAGES: Array<{ value: IntentionStage; label: string; hint: string }> = [
  {
    value: "already",
    label: "I have already included The Zahra Trust in my Will",
    hint: "Thank you. Telling us means we can thank you properly and keep you updated.",
  },
  {
    value: "intend",
    label: "I intend to include The Zahra Trust when I write or update my Will",
    hint: "Nothing is binding. You can change your mind at any time and you need not tell us.",
  },
  {
    value: "considering",
    label: "I am considering it and would like to know more",
    hint: "We will send you what you need to talk it through with your own solicitor.",
  },
];

export function LegacyIntentionForm({
  formId = "legacy-intention",
  compact = false,
}: {
  formId?: string;
  compact?: boolean;
}) {
  const [stage, setStage] = useState<IntentionStage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);

  const selected = STAGES.find((s) => s.value === stage);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!stage || !agreed || submitting) return;
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("intentionEmail") ?? "").trim();
    const firstName = String(fd.get("intentionName") ?? "").trim();
    const phone = String(fd.get("intentionPhone") ?? "").trim();
    if (!email) return;

    setSubmitting(true);
    setError(null);
    try {
      const { subscribeToMailchimp } = await import("@/lib/mailchimp.functions");
      const { getBeaconSource } = await import("@/lib/beacon");
      const result = await subscribeToMailchimp({
        data: {
          email,
          firstName,
          phone,
          // Distinct action so this segments away from guide_download in
          // MailChimp and, once the sync lands, in Beacon.
          action: `legacy_intention_${stage}`,
          sourceTag: getBeaconSource(),
        },
      });
      if (!result.ok) {
        setError(`Something went wrong. Please try again or email ${LEGACY_EMAIL}.`);
        setSubmitting(false);
        return;
      }
      track("legacy_intention", { stage });
      suppressExitIntent();
      setSubmitted(true);
    } catch {
      setError(`Something went wrong. Please try again or email ${LEGACY_EMAIL}.`);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="tzt-intention-done" role="status">
        <span className="tzt-tick" aria-hidden>
          <CheckCircle size={26} strokeWidth={2.4} />
        </span>
        <h3 className="tzt-h3" style={{ fontSize: "1.3rem" }}>
          Thank you. That is recorded.
        </h3>
        <p>
          {stage === "already"
            ? "We are grateful, and we will not take it for granted. A member of the team will write to you to thank you properly."
            : "We have noted your intention. A member of the team will write to you with what you need to take to your own solicitor."}
        </p>
        <p className="tzt-intention-note">
          This is not binding and it changes nothing about your Will. You can tell us to remove it
          at any time by writing to {LEGACY_EMAIL}. Your Will is only ever changed by you and your
          solicitor.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`tzt-intention-form${compact ? " is-compact" : ""}`}
      {...formTracking(formId)}
    >
      <fieldset className="tzt-stage-set">
        <legend>Where are you up to?</legend>
        {STAGES.map((s) => (
          <label key={s.value} className="tzt-stage" data-selected={stage === s.value || undefined}>
            <input
              type="radio"
              name="intentionStage"
              value={s.value}
              checked={stage === s.value}
              onChange={() => setStage(s.value)}
              required
            />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>

      {/* The reassurance is tied to the choice, so it arrives at the moment the
          worry does rather than as generic small print. */}
      {selected ? (
        <p className="tzt-stage-hint" role="status">
          {selected.hint}
        </p>
      ) : null}

      <div className="tzt-intention-fields">
        <label className="tzt-field">
          <span>First name</span>
          <input type="text" name="intentionName" autoComplete="given-name" required />
        </label>
        <label className="tzt-field">
          <span>Email address</span>
          <input type="email" name="intentionEmail" autoComplete="email" required />
        </label>
        <label className="tzt-field">
          <span>Phone number (only if you would like us to call)</span>
          <input type="tel" name="intentionPhone" autoComplete="tel" />
        </label>
      </div>

      <label className="tzt-consent">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          required
        />
        <span>
          I understand this is a statement of intention, not a legal commitment, and that it does
          not change my Will. See our{" "}
          <a
            href={PRIVACY_POLICY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="tzt-inline-link"
          >
            privacy policy
          </a>
          .
        </span>
      </label>

      <button
        type="submit"
        className="tzt-btn tzt-btn-berry"
        data-cta="intention-submit"
        disabled={!stage || !agreed || submitting}
      >
        {submitting ? (
          <>
            <Loader2 size={18} className="tzt-spin" aria-hidden /> Recording…
          </>
        ) : (
          "Record my intention"
        )}
      </button>

      {error ? (
        <p role="alert" style={{ margin: 0, fontSize: 14, color: "#b3261e" }}>
          {error}
        </p>
      ) : null}

      <p className="tzt-form-note">
        The Zahra Trust does not draft Wills and does not give legal, tax or financial advice.
        Please speak to your own solicitor about making or changing your Will.
      </p>

      {/* The circle promise belongs here rather than in its own section: what a
          member receives is the reason to declare an intention, so it should sit
          next to the act, not several screens away. */}
      {legacyCircleApproved &&
      isResolved(LEGACY_CIRCLE.name, LEGACY_CIRCLE.description) &&
      LEGACY_CIRCLE.receives.length > 0 ? (
        <div className="tzt-circle">
          <p className="tzt-circle-name">{LEGACY_CIRCLE.name}</p>
          <p>{LEGACY_CIRCLE.description}</p>
          <ul>
            {LEGACY_CIRCLE.receives.map((r) => (
              <li key={r}>
                <CheckCircle size={16} strokeWidth={2.4} aria-hidden />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </form>
  );
}
