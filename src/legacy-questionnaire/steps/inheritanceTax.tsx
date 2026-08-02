import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { ChoicePills, FormField } from "../components/FormField";
import { StepDef, FormValues } from "./types";
import { REGIONS } from "../config/regions";

/**
 * PARKED, NOT IN THE MVP FLOW.
 *
 * Inheritance tax is UK-specific tax planning, not core will-intake, and is not
 * in Khalil's recommended section order. Per Task 3 (do not fork the flow by
 * region) it has been removed from the active questionnaire (not imported by
 * WillIntakeForm.tsx). Retained for review, see QUESTIONNAIRE_REVIEW.md. If
 * restored, it should stay strictly regional (UK only).
 *
 * Inheritance tax. UK region only (region.flags.inheritanceTaxSection).
 * For Canada and the US we show a short neutral "seek local tax advice" line.
 *
 * PLACEHOLDER: all tax copy is provisional pending sign off by a solicitor /
 * qualified tax adviser. We collect information only; we do not compute any
 * tax liability.
 */

const SECTION = "Inheritance tax";
const isUK = (v: FormValues) => REGIONS[v.region].flags.inheritanceTaxSection;
const isNotUK = (v: FormValues) => !REGIONS[v.region].flags.inheritanceTaxSection;

const yesNo = [
  { value: "yes" as const, label: "Yes" },
  { value: "no" as const, label: "No" },
];

export const inheritanceTaxSteps: StepDef[] = [
  {
    id: "iht_home_value",
    sectionLabel: SECTION,
    eyebrow: "Inheritance tax",
    when: isUK,
    render: ({ form, goNext, region }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          If you own your family home, roughly what is it worth?
        </h1>
        <p className="mt-3 text-ink/65">
          An approximate figure is fine. This helps your legal adviser advise on inheritance tax.
          Optional.
        </p>
        <div className="mt-6 max-w-sm">
          <FormField label={`Approximate value (${region.currencySymbol})`}>
            {(id) => (
              <div className="relative">
                <input
                  id={id}
                  type="number"
                  min={0}
                  className="input-base pr-12"
                  placeholder="e.g. 350,000"
                  {...form.register("homeValue", { valueAsNumber: true })}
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
    id: "iht_benefits",
    sectionLabel: SECTION,
    eyebrow: "Inheritance tax",
    when: isUK,
    render: ({ form, goNext }) => {
      const value = form.watch("beneficiariesOnBenefits");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Are any of your beneficiaries receiving means-tested benefits?
          </h1>
          <p className="mt-3 text-ink/65">
            For example Council Tax Support. This helps your legal adviser protect their support.
          </p>
          <div className="mt-6">
            <ChoicePills
              name="beneficiariesOnBenefits"
              value={value}
              onChange={(v) => form.setValue("beneficiariesOnBenefits", v, { shouldDirty: true })}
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
  // Canada / US, a single short, neutral local-tax note instead.
  {
    id: "iht_local_note",
    sectionLabel: SECTION,
    eyebrow: "Tax",
    when: isNotUK,
    render: ({ goNext, region }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          A note on local tax.
        </h1>
        <div className="mt-6">
          <Disclaimer>
            {/* PLACEHOLDER: confirm wording with a local tax adviser. */}
            {region.localTaxNote ??
              "Tax treatment of charitable gifts differs by country. Please seek local tax advice from a qualified adviser."}
          </Disclaimer>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },
];
