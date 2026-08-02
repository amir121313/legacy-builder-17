import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { ChoicePills, FormField } from "../components/FormField";
import { StepDef, FormValues } from "./types";
import { REGIONS } from "../config/regions";

/**
 * PARKED, NOT IN THE MVP FLOW.
 *
 * "Make a gift now" is an immediate-donation ask (plus UK-only Gift Aid) inside
 * a will-intake questionnaire. It is not in Khalil's recommended section order,
 * mixes fundraising into the MVP, and the Gift Aid step is UK-specific (Task 3).
 * Removed from the active flow (not imported by WillIntakeForm.tsx). Retained
 * for review, see QUESTIONNAIRE_REVIEW.md.
 *
 * Make a gift now (optional, skippable). Gift Aid step is UK only
 * (region.flags.giftAid).
 *
 * PLACEHOLDER: Gift Aid declaration wording must be confirmed against the
 * current HMRC declaration before launch.
 */

const SECTION = "Make a gift now";
const giftAidApplies = (v: FormValues) => REGIONS[v.region].flags.giftAid;

const yesNo = [
  { value: "yes" as const, label: "Yes" },
  { value: "no" as const, label: "No" },
];

export const giveNowSteps: StepDef[] = [
  {
    id: "give_now_amount",
    sectionLabel: SECTION,
    eyebrow: "Make a gift now",
    render: ({ form, goNext, region }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Would you like to make a gift to The Zahra Trust now?
        </h1>
        <p className="mt-3 text-ink/65">
          Entirely optional, and quite separate from your Will. Leave blank to skip.
        </p>
        <div className="mt-6 max-w-sm">
          <FormField label={`Amount (${region.currencySymbol})`}>
            {(id) => (
              <div className="relative">
                <input
                  id={id}
                  type="number"
                  min={0}
                  className="input-base pr-12"
                  placeholder="e.g. 50"
                  {...form.register("giveNowAmount", { valueAsNumber: true })}
                />
                <span aria-hidden className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/50">
                  {region.currencySymbol}
                </span>
              </div>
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
  {
    id: "give_now_gift_aid",
    sectionLabel: SECTION,
    eyebrow: "Make a gift now",
    // UK only AND only meaningful if they entered an amount.
    when: (v) => giftAidApplies(v) && typeof v.giveNowAmount === "number" && v.giveNowAmount > 0,
    render: ({ form, goNext }) => {
      const value = form.watch("giftAid");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Would you like to add Gift Aid to your donation?
          </h1>
          <p className="mt-3 text-ink/65">
            Gift Aid lets us reclaim 25p for every £1 you give, at no cost to you, if you are a UK
            taxpayer.
          </p>
          <div className="mt-4">
            <Disclaimer>
              {/* PLACEHOLDER: replace with the current HMRC Gift Aid declaration wording. */}
              PLACEHOLDER: the full Gift Aid declaration wording will appear here, confirmed against
              the current HMRC declaration before launch.
            </Disclaimer>
          </div>
          <div className="mt-6">
            <ChoicePills
              name="giftAid"
              value={value}
              onChange={(v) => form.setValue("giftAid", v, { shouldDirty: true })}
              options={yesNo}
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
