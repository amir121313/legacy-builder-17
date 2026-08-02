import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { ChoicePills, FormField } from "../components/FormField";
import { Interstitial } from "../components/Interstitial";
import { StepDef, FormValues } from "./types";

/**
 * Section: Family. Capture only, we do not calculate any share or allocation.
 *
 * Ja'fari aware: grandchildren through daughters AND through sons; full,
 * paternal and maternal sibling counts.
 *
 * TODO: ARJ fiqh approval, confirm the family data points needed for Imami
 * Ja'fari shares (which relatives, which distinctions), and the wording of the
 * non-Muslim relatives question.
 *
 * REVIEW NOTES (for Khalil / Sarah, see QUESTIONNAIRE_REVIEW.md):
 *  - This is the longest section. Two screens were merged to cut taps:
 *    spouse name + multiple-spouse counts, and grandchildren (both lines).
 *  - "Do you expect to marry soon?" is a candidate to REMOVE or make optional.
 *  - Sibling detail (6 counts) is a candidate to make OPTIONAL for MVP.
 *  - All family questions are UNIVERSAL (no regional wording needed).
 */

const SECTION = "Family";
const yesNo = [
  { value: "yes" as const, label: "Yes" },
  { value: "no" as const, label: "No" },
];

const hasChildren = (v: FormValues) =>
  typeof v.childrenCount === "number" ? v.childrenCount > 0 : false;

export const familySteps: StepDef[] = [
  {
    id: "family_intro",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          A little about your family.
        </h1>
        <p className="mt-4 text-ink/75 leading-relaxed">
          These details let your scholar prepare your inheritance under the Imami Ja&apos;fari
          school. We only record who is in your family.
        </p>
        {/* TODO: ARJ fiqh approval, "counts only / no calculator" framing. */}
        <div className="mt-6">
          <Disclaimer>Counts only. There is no inheritance calculator in this form.</Disclaimer>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },

  // REVIEW: essential. Universal.
  {
    id: "family_married",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => {
      const value = form.watch("married");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Are you married?
          </h1>
          <div className="mt-6">
            <ChoicePills
              name="married"
              value={value}
              onChange={(v) => form.setValue("married", v, { shouldDirty: true })}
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
    validate: (v) => (v.married ? null : "Please choose one."),
  },

  // MERGED (was family_spouse_name + family_multiple_spouses): spouse name and
  // the multiple-spouse counts now sit on one screen to cut a tap.
  // REVIEW: "more than one spouse" is relevant to some supporters only,
  // consider hiding behind a small "add another" link rather than a question.
  {
    id: "family_marriage_details",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    when: (v) => v.married === "yes",
    render: ({ form, goNext }) => {
      const name = form.watch("spouseName") ?? "";
      const has = form.watch("hasMultipleSpouses");
      const count = form.watch("spouseCount");
      const showCount = has === "yes";
      const canContinue =
        name.trim().length > 0 &&
        (has === "no" || (showCount && typeof count === "number" && count >= 2));
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            About your marriage.
          </h1>
          <div className="mt-6 grid gap-6">
            <FormField label="Your spouse's full name">
              {(id) => (
                <input
                  id={id}
                  type="text"
                  className="input-base"
                  placeholder="e.g. Ali ibn Husayn"
                  {...form.register("spouseName")}
                />
              )}
            </FormField>
            <FormField label="Do you have more than one spouse?">
              {() => (
                <ChoicePills
                  name="hasMultipleSpouses"
                  value={has}
                  onChange={(v) => form.setValue("hasMultipleSpouses", v, { shouldDirty: true })}
                  options={yesNo}
                />
              )}
            </FormField>
            {showCount ? (
              <div className="grid gap-5">
                <FormField label="How many spouses in total?">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={2}
                      className="input-base max-w-[12rem]"
                      {...form.register("spouseCount", { valueAsNumber: true })}
                    />
                  )}
                </FormField>
                <FormField label="Names of your other spouses">
                  {(id) => (
                    <textarea
                      id={id}
                      rows={3}
                      className="input-base resize-y"
                      placeholder="One name per line"
                      {...form.register("otherSpouseNames")}
                    />
                  )}
                </FormField>
              </div>
            ) : null}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!canContinue}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
    validate: (v) =>
      v.married === "yes" && !v.spouseName?.trim() ? "Please enter your spouse's full name." : null,
  },

  // REVIEW: candidate to REMOVE for MVP, or make clearly optional. Low signal.
  {
    id: "family_expect_marriage",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    when: (v) => v.married === "no",
    render: ({ form, goNext }) => {
      const value = form.watch("expectMarriageSoon");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Do you expect to marry soon?
          </h1>
          <p className="mt-2 text-ink/65">This helps your adviser plan ahead. Optional.</p>
          <div className="mt-6">
            <ChoicePills
              name="expectMarriageSoon"
              value={value}
              onChange={(v) => form.setValue("expectMarriageSoon", v, { shouldDirty: true })}
              options={yesNo}
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!value}>
              Continue
            </Button>
            {/* Optional question, allow skipping to reduce friction. */}
            <Button variant="ghost" onClick={goNext}>
              Skip
            </Button>
          </div>
        </div>
      );
    },
  },

  // REVIEW: essential. Universal. Ja'fari needs the son/daughter split below.
  {
    id: "family_children",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => {
      const count = form.watch("childrenCount");
      const canContinue = typeof count === "number" && count >= 0;
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            How many children do you have?
          </h1>
          <p className="mt-2 text-ink/65">If none, enter 0.</p>
          <div className="mt-6 max-w-[12rem]">
            <FormField label="Total children">
              {(id) => (
                <input
                  id={id}
                  type="number"
                  min={0}
                  className="input-base"
                  {...form.register("childrenCount", { valueAsNumber: true })}
                />
              )}
            </FormField>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!canContinue}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },

  {
    id: "family_sons_daughters",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    when: hasChildren,
    render: ({ form, goNext }) => {
      const sons = form.watch("sonsCount");
      const daughters = form.watch("daughtersCount");
      const total = form.watch("childrenCount");
      const sum =
        (typeof sons === "number" ? sons : 0) + (typeof daughters === "number" ? daughters : 0);
      const matches = typeof total === "number" && sum === total;
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            How many sons, and how many daughters?
          </h1>
          <div className="mt-6 grid grid-cols-2 gap-4 max-w-md">
            <FormField label="Sons">
              {(id) => (
                <input
                  id={id}
                  type="number"
                  min={0}
                  className="input-base"
                  {...form.register("sonsCount", { valueAsNumber: true })}
                />
              )}
            </FormField>
            <FormField label="Daughters">
              {(id) => (
                <input
                  id={id}
                  type="number"
                  min={0}
                  className="input-base"
                  {...form.register("daughtersCount", { valueAsNumber: true })}
                />
              )}
            </FormField>
          </div>
          {!matches && (typeof sons === "number" || typeof daughters === "number") ? (
            <p className="mt-3 text-sm text-red-700">
              Sons and daughters should add up to {total}.
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!matches}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },

  // MERGED (was family_grandchildren_sons + family_grandchildren_daughters):
  // both lines on one screen. Ja'fari aware, daughters' line is NOT omitted.
  // REVIEW: essential for Ja'fari shares; keep both lines.
  {
    id: "family_grandchildren",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    when: hasChildren,
    render: ({ form, goNext }) => {
      const throughSons = form.watch("hasGrandchildrenThroughSons");
      const sonsCount = form.watch("grandchildrenThroughSonsCount");
      const throughDaughters = form.watch("hasGrandchildrenThroughDaughters");
      const daughtersCount = form.watch("grandchildrenThroughDaughtersCount");
      const lineOk = (has: "yes" | "no" | undefined, count: number | "" | undefined) =>
        has === "no" || (has === "yes" && typeof count === "number" && count > 0);
      const canContinue =
        lineOk(throughSons, sonsCount) && lineOk(throughDaughters, daughtersCount);
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Do you have grandchildren?
          </h1>
          <p className="mt-2 text-ink/65">
            We ask about both lines because each matters under the Imami Ja&apos;fari school.
          </p>
          <div className="mt-6 grid gap-6">
            <FormField label="Through your sons?">
              {() => (
                <ChoicePills
                  name="hasGrandchildrenThroughSons"
                  value={throughSons}
                  onChange={(v) =>
                    form.setValue("hasGrandchildrenThroughSons", v, { shouldDirty: true })
                  }
                  options={yesNo}
                />
              )}
            </FormField>
            {throughSons === "yes" ? (
              <div className="max-w-[12rem]">
                <FormField label="How many through sons?">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={1}
                      className="input-base"
                      {...form.register("grandchildrenThroughSonsCount", { valueAsNumber: true })}
                    />
                  )}
                </FormField>
              </div>
            ) : null}
            <FormField label="Through your daughters?">
              {() => (
                <ChoicePills
                  name="hasGrandchildrenThroughDaughters"
                  value={throughDaughters}
                  onChange={(v) =>
                    form.setValue("hasGrandchildrenThroughDaughters", v, { shouldDirty: true })
                  }
                  options={yesNo}
                />
              )}
            </FormField>
            {throughDaughters === "yes" ? (
              <div className="max-w-[12rem]">
                <FormField label="How many through daughters?">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={1}
                      className="input-base"
                      {...form.register("grandchildrenThroughDaughtersCount", {
                        valueAsNumber: true,
                      })}
                    />
                  )}
                </FormField>
              </div>
            ) : null}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!canContinue}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },

  // REVIEW: essential. Universal.
  {
    id: "family_parents",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => {
      const father = form.watch("fatherLiving");
      const mother = form.watch("motherLiving");
      const canContinue = !!father && !!mother;
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Are your parents living?
          </h1>
          <div className="mt-6 grid gap-6">
            <FormField label="Is your father living?">
              {() => (
                <ChoicePills
                  name="fatherLiving"
                  value={father}
                  onChange={(v) => form.setValue("fatherLiving", v, { shouldDirty: true })}
                  options={yesNo}
                />
              )}
            </FormField>
            <FormField label="Is your mother living?">
              {() => (
                <ChoicePills
                  name="motherLiving"
                  value={mother}
                  onChange={(v) => form.setValue("motherLiving", v, { shouldDirty: true })}
                  options={yesNo}
                />
              )}
            </FormField>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!canContinue}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },

  // REVIEW: essential gate. Universal.
  {
    id: "family_siblings",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => {
      const value = form.watch("hasSiblings");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Do you have brothers or sisters?
          </h1>
          <div className="mt-6">
            <ChoicePills
              name="hasSiblings"
              value={value}
              onChange={(v) => form.setValue("hasSiblings", v, { shouldDirty: true })}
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

  // REVIEW: six counts is the heaviest screen in the form. Candidate to make
  // OPTIONAL for MVP, or to collect a single "siblings" count and let the
  // scholar gather the full/paternal/maternal split later. TODO: ARJ confirm
  // whether the full split is required at intake.
  {
    id: "family_sibling_counts",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    when: (v) => v.hasSiblings === "yes",
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          How many of each? Counts only.
        </h1>
        <p className="mt-2 text-ink/65">Enter 0 where you have none.</p>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 max-w-xl">
          <FormField label="Full brothers">
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                className="input-base"
                {...form.register("fullBrothersCount", { valueAsNumber: true })}
              />
            )}
          </FormField>
          <FormField label="Full sisters">
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                className="input-base"
                {...form.register("fullSistersCount", { valueAsNumber: true })}
              />
            )}
          </FormField>
          <FormField label="Paternal half brothers" help="same father">
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                className="input-base"
                {...form.register("paternalBrothersCount", { valueAsNumber: true })}
              />
            )}
          </FormField>
          <FormField label="Paternal half sisters" help="same father">
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                className="input-base"
                {...form.register("paternalSistersCount", { valueAsNumber: true })}
              />
            )}
          </FormField>
          <FormField label="Maternal half brothers" help="same mother">
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                className="input-base"
                {...form.register("maternalBrothersCount", { valueAsNumber: true })}
              />
            )}
          </FormField>
          <FormField label="Maternal half sisters" help="same mother">
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                className="input-base"
                {...form.register("maternalSistersCount", { valueAsNumber: true })}
              />
            )}
          </FormField>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },

  // REVIEW: relevant to Ja'fari (a non-Muslim heir may not inherit), but it is
  // a sensitive question. Consider softening wording or making optional.
  // TODO: ARJ fiqh approval, necessity and wording of this question.
  {
    id: "family_non_muslim_relatives",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => {
      const value = form.watch("nonMuslimRelatives");
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Are any of your blood relatives non-Muslim?
          </h1>
          <p className="mt-2 text-ink/65">
            This helps your scholar advise correctly. Details are optional.
          </p>
          <div className="mt-6">
            <ChoicePills
              name="nonMuslimRelatives"
              value={value}
              onChange={(v) => form.setValue("nonMuslimRelatives", v, { shouldDirty: true })}
              options={yesNo}
            />
          </div>
          {value === "yes" ? (
            <div className="mt-6">
              <FormField label="Optional: who, briefly?">
                {(id) => (
                  <textarea
                    id={id}
                    rows={3}
                    className="input-base resize-y"
                    placeholder="e.g. my mother, one of my brothers"
                    {...form.register("nonMuslimRelativesDetail")}
                  />
                )}
              </FormField>
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={!value}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
  },

  // REVIEW: pure interstitial (no input). Nice reassurance, but optional,
  // could be removed to shorten the flow. Copy updated for the new order.
  {
    id: "family_interstitial_halfway",
    sectionLabel: SECTION,
    eyebrow: "A short pause",
    render: ({ form, goNext }) => {
      const firstName = (form.watch("firstNames") ?? "").trim().split(/\s+/)[0];
      return (
        <div>
          <Interstitial
            eyebrow="A short pause"
            heading={firstName ? <>Thank you, {firstName}.</> : <>Thank you.</>}
            body="Next, a few practical details: your executors, guardians, and estate. Your answers are saved as you go."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext}>Continue</Button>
          </div>
        </div>
      );
    },
  },
];
