import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { FormField } from "../components/FormField";
import { StepDef } from "./types";

/**
 * Section: Assets. Free-text capture only, we do not value, total, or allocate
 * anything. If the supporter does not know, they may type PLACEHOLDER.
 *
 * REVIEW NOTES (for Khalil / Sarah, see QUESTIONNAIRE_REVIEW.md):
 *  - Universal section. Currency only appears in the (parked) tax screens, so
 *    nothing here needs regional wording.
 *  - Three free-text screens (banks / pensions / other) could be MERGED into
 *    one "your assets" screen with three fields to cut taps. Kept separate for
 *    now so each prompt is clear on mobile.
 *  - All three are already optional / skippable.
 */

const SECTION = "Assets";

const HELPER =
  "If you do not know an answer, type PLACEHOLDER and email legacy@zahratrust.com within three days. We will help.";

export const assetsSteps: StepDef[] = [
  {
    id: "assets_intro",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          A short note on your assets.
        </h1>
        <p className="mt-5 text-ink/75 leading-relaxed">
          These help your legal adviser understand your estate. You do not need exact figures. A
          list is enough. Nothing here is valued or calculated.
        </p>
        <div className="mt-6">
          <Disclaimer>{HELPER}</Disclaimer>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },
  {
    id: "assets_banks",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Which banks do you hold accounts with?
        </h1>
        <div className="mt-6">
          <FormField label="Banks" help={HELPER}>
            {(id) => (
              <textarea
                id={id}
                rows={4}
                className="input-base resize-y"
                placeholder="One bank per line"
                {...form.register("banks")}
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
  {
    id: "assets_pensions",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Do you have any pensions or policies held in your name?
        </h1>
        <div className="mt-6">
          <FormField label="Pensions or policies held in your name" help={HELPER}>
            {(id) => (
              <textarea
                id={id}
                rows={4}
                className="input-base resize-y"
                placeholder="Provider and type, if known"
                {...form.register("pensions")}
              />
            )}
          </FormField>
          <p className="mt-2 text-sm text-ink/70">
            We record this so your solicitor has a full picture. We do not advise on insurance or
            investments.
          </p>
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
    id: "assets_other",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Any other financial assets not already mentioned?
        </h1>
        <p className="mt-3 text-ink/65">
          For example property, business interests, shares, or savings. Optional.
        </p>
        <div className="mt-6">
          <FormField label="Other assets" help={HELPER}>
            {(id) => (
              <textarea
                id={id}
                rows={4}
                className="input-base resize-y"
                placeholder="One per line"
                {...form.register("otherAssets")}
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
