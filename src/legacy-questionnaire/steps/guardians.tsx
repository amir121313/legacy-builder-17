import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { StepDef, FormValues } from "./types";

/**
 * Section: Guardians. Only shown if the supporter has children (childrenCount > 0).
 *
 * REVIEW NOTES (for Khalil / Sarah, see QUESTIONNAIRE_REVIEW.md):
 *  - Conditional routing is correct: this section is skipped entirely when
 *    there are no children. Keep.
 *  - Universal section. (TODO: solicitor wording review, "guardian" usage in
 *    CA/US.)
 *  - The intro screen could be merged into the guardian question to save a tap.
 */

const SECTION = "Guardians";
const hasChildren = (v: FormValues) =>
  typeof v.childrenCount === "number" ? v.childrenCount > 0 : false;

export const guardiansSteps: StepDef[] = [
  {
    id: "guardians_intro",
    sectionLabel: SECTION,
    eyebrow: "Guardians",
    when: hasChildren,
    render: ({ goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Who will care for your children?
        </h1>
        <p className="mt-5 text-ink/75 leading-relaxed">
          A guardian looks after your children if they are under age and you are no longer able to.
          Choosing someone now brings peace of mind, Insha&apos;Allah.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },
  {
    id: "guardians_details",
    sectionLabel: SECTION,
    eyebrow: "Guardians",
    when: hasChildren,
    render: ({ form, goNext }) => {
      const name = form.watch("guardianName") ?? "";
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Your chosen guardian.
          </h1>
          <div className="mt-6 grid gap-5">
            <FormField label="Full name of the guardian">
              {(id) => (
                <input
                  id={id}
                  type="text"
                  className="input-base"
                  placeholder="e.g. Zaynab bint Ali"
                  {...form.register("guardianName")}
                />
              )}
            </FormField>
            <FormField label="Guardian email, if you have it" help="Optional">
              {(id) => (
                <input
                  id={id}
                  type="email"
                  className="input-base"
                  placeholder="name@example.com"
                  {...form.register("guardianEmail")}
                />
              )}
            </FormField>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={name.trim().length === 0}>
              Continue
            </Button>
            <Button variant="ghost" onClick={goNext}>
              I&apos;ll decide later
            </Button>
          </div>
        </div>
      );
    },
  },
];
