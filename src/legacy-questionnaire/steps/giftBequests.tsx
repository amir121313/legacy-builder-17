import { useState } from "react";
import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { ChoicePills, FormField } from "../components/FormField";
import { StepDef } from "./types";

/**
 * Sections: Bequests, then Legacy Gift.
 *
 * Split per Khalil's section order:
 *  - BEQUESTS  = general bequests the supporter wants to make to anyone.
 *  - LEGACY    = the specific gift to The Zahra Trust, plus the Legacy Circle.
 *
 * TODO: ARJ fiqh approval, the "up to one third" bequest limit and the
 *   sadaqah jariyah framing.
 * TODO: solicitor wording review, bequest mechanics.
 * TODO: regional legal wording, the suggested gift wording is region-specific
 *   and comes from src/config/regions.ts (UK / Canada / US). This is the ONLY
 *   part of these sections that changes by region; the questions are universal.
 *
 * REVIEW NOTES (for Khalil / Sarah, see QUESTIONNAIRE_REVIEW.md):
 *  - The "lasting intention" intro screen could be merged into the first
 *    bequests question to save a tap.
 *  - "Legacy Circle" opt-in is a fundraising/relationship question, confirm it
 *    belongs in the MVP questionnaire vs. a later thank-you flow.
 */

const BEQUESTS = "Bequests";
const LEGACY = "Legacy gift";

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          window.setTimeout(() => setDone(false), 2000);
        } catch {
          /* no-op */
        }
      }}
      className="text-sm font-medium text-teal-deep underline underline-offset-4 hover:text-teal"
    >
      {done ? "Copied" : "Copy wording"}
    </button>
  );
}

/* ----------------------------- Bequests ----------------------------- */

export const bequestsSteps: StepDef[] = [
  {
    id: "gift_intro",
    sectionLabel: BEQUESTS,
    eyebrow: BEQUESTS,
    render: ({ goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          A lasting intention.
        </h1>
        <p className="mt-4 text-ink/75 leading-relaxed">
          You may leave bequests within the portion permitted in your school of fiqh, commonly up to
          one third of your estate.
        </p>
        {/* TODO: ARJ fiqh approval, "up to one third" + sadaqah jariyah framing. */}
        <div className="mt-6">
          <Disclaimer>
            PLACEHOLDER: the &ldquo;up to one third&rdquo; limit and the sadaqah jariyah framing are
            provisional pending scholar sign off.
          </Disclaimer>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },

  // REVIEW: optional / skippable. Universal.
  {
    id: "gift_bequests_text",
    sectionLabel: BEQUESTS,
    eyebrow: BEQUESTS,
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Any specific bequests you would like to make?
        </h1>
        <p className="mt-2 text-ink/65">
          For example a sum to a relative, or a Qur&apos;an to a friend. Optional.
        </p>
        <div className="mt-6">
          <FormField label="Bequests">
            {(id) => (
              <textarea
                id={id}
                rows={5}
                className="input-base resize-y"
                placeholder="Describe each bequest on its own line"
                {...form.register("bequests")}
              />
            )}
          </FormField>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
          <Button variant="ghost" onClick={goNext}>
            Skip
          </Button>
        </div>
      </div>
    ),
  },
];

/* ---------------------------- Legacy Gift ---------------------------- */

export const legacyGiftSteps: StepDef[] = [
  // REVIEW: essential to the campaign. Universal question; regional wording
  // only appears on the "suggested wording" screen below.
  {
    id: "gift_leave_to_tzt",
    sectionLabel: LEGACY,
    eyebrow: LEGACY,
    render: ({ form, goNext }) => {
      const value = form.watch("leaveGiftToTzt");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Would you like to leave a gift to The Zahra Trust in your Will?
          </h1>
          <p className="mt-2 text-ink/65">
            Even a small portion can serve orphans, families, and the seminary, Insha&apos;Allah.
          </p>
          <div className="mt-6">
            <ChoicePills
              name="leaveGiftToTzt"
              value={value}
              onChange={(v) => {
                form.setValue("leaveGiftToTzt", v, { shouldDirty: true });
                // Flag follow-up if the supporter picked the middle option so
                // the submission clearly signals "please contact me" (Khalil
                // change 4).
                form.setValue("wantsMoreInfo", v === "more_info" ? "yes" : "no", {
                  shouldDirty: true,
                });
              }}
              options={[
                { value: "yes", label: "Yes, I\u2019d like to include a gift now" },
                {
                  value: "more_info",
                  label: "Yes, but I\u2019d like more information first",
                  hint: "Our legacy team will get in touch to answer your questions.",
                },
                { value: "no", label: "Not at this time" },
              ]}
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

  // TODO: regional legal wording, text comes from region config (UK/CA/US).
  // TODO: solicitor wording review for each region.
  {
    id: "gift_wording",
    sectionLabel: LEGACY,
    eyebrow: LEGACY,
    when: (v) => v.leaveGiftToTzt === "yes",
    render: ({ goNext, region }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Suggested wording for your {region.legalProfessional}.
        </h1>
        <p className="mt-2 text-ink/65">
          Copy this and share it with your {region.legalProfessional}. They will adapt it for your
          final Will.
        </p>
        <figure className="mt-6 rounded-2xl bg-white border border-ink/10 p-5 sm:p-6 shadow-sm">
          <blockquote className="text-ink/90 leading-relaxed italic">
            &ldquo;{region.bequestWording}&rdquo;
          </blockquote>
          <figcaption className="mt-4 flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.18em] text-gold font-semibold">
              {region.label} wording
            </span>
            <CopyButton text={region.bequestWording} />
          </figcaption>
        </figure>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },

  // REVIEW: essential if leaving a gift. Universal (currency from region config).
  {
    id: "gift_amount",
    sectionLabel: LEGACY,
    eyebrow: LEGACY,
    when: (v) => v.leaveGiftToTzt === "yes",
    render: ({ form, goNext, region }) => {
      const unit = form.watch("giftUnit");
      const value = form.watch("giftValue");
      const canContinue =
        !!unit && typeof value === "number" && value > 0 && (unit !== "percent" || value <= 100);
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            How much would you like to leave?
          </h1>
          <p className="mt-2 text-ink/65">
            A percentage of your estate, or a specific amount. You can change this later.
          </p>
          <div className="mt-6">
            <ChoicePills
              name="giftUnit"
              value={unit}
              onChange={(v) => form.setValue("giftUnit", v, { shouldDirty: true })}
              options={[
                { value: "percent", label: "A percentage of my estate" },
                { value: "amount", label: `A specific amount in ${region.currencyCode}` },
              ]}
            />
          </div>
          {unit ? (
            <div className="mt-6 max-w-sm">
              <FormField
                label={unit === "percent" ? "Percentage" : `Amount (${region.currencySymbol})`}
              >
                {(id) => (
                  <div className="relative">
                    <input
                      id={id}
                      type="number"
                      min={1}
                      max={unit === "percent" ? 100 : undefined}
                      step={unit === "percent" ? 1 : "any"}
                      className="input-base pr-12"
                      placeholder={unit === "percent" ? "e.g. 10" : "e.g. 5,000"}
                      {...form.register("giftValue", { valueAsNumber: true })}
                    />
                    <span
                      aria-hidden
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/50"
                    >
                      {unit === "percent" ? "%" : region.currencySymbol}
                    </span>
                  </div>
                )}
              </FormField>
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!canContinue}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },

  // REVIEW: relationship/fundraising opt-in. Confirm it belongs in the
  // questionnaire vs. a post-submission flow. Universal.
  {
    id: "gift_legacy_circle",
    sectionLabel: LEGACY,
    eyebrow: LEGACY,
    when: (v) => v.leaveGiftToTzt === "yes",
    render: ({ form, goNext }) => {
      const value = form.watch("joinLegacyCircle");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            May we welcome you to the Legacy Circle?
          </h1>
          <p className="mt-2 text-ink/65">
            Confidential, and recognition is always optional. We record your intention so we can
            keep you close and send our du&apos;a.
          </p>
          <div className="mt-6">
            <ChoicePills
              name="joinLegacyCircle"
              value={value}
              onChange={(v) => form.setValue("joinLegacyCircle", v, { shouldDirty: true })}
              options={[
                { value: "yes", label: "Yes, I would be honoured" },
                { value: "no", label: "Not at this time" },
              ]}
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
];
