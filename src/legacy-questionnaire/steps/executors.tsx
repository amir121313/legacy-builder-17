import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { StepDef } from "./types";

/**
 * Section: Executors. Executor 1 name is the only required field.
 *
 * REVIEW NOTES (for Khalil / Sarah, see QUESTIONNAIRE_REVIEW.md):
 *  - Universal section, "executor" is the right term in UK, CA and US.
 *    (TODO: solicitor wording review to confirm for CA/US.)
 *  - The standalone "executors intro" screen could be merged into the first
 *    executor question to save a tap.
 *  - Executor 2 is optional and could be hidden behind an "add another" link.
 */

const SECTION = "Executors";

export const executorsSteps: StepDef[] = [
  {
    id: "executors_intro",
    sectionLabel: SECTION,
    eyebrow: "Executors",
    render: ({ goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Who will carry out your wishes?
        </h1>
        <p className="mt-5 text-ink/75 leading-relaxed">
          Executors carry out your Will and look after your estate until it is distributed. Most
          people choose someone they trust deeply, such as a family member, a close friend, or a
          professional.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={goNext}>Continue</Button>
        </div>
      </div>
    ),
  },
  {
    id: "executors_one",
    sectionLabel: SECTION,
    eyebrow: "Executors",
    render: ({ form, goNext }) => {
      const name = form.watch("executor1Name") ?? "";
      return (
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
            Your first executor.
          </h1>
          <div className="mt-6 grid gap-5">
            <FormField label="Full name">
              {(id) => (
                <input
                  id={id}
                  type="text"
                  className="input-base"
                  placeholder="e.g. Husayn ibn Ali"
                  {...form.register("executor1Name")}
                />
              )}
            </FormField>
            <FormField label="Email, if you have it" help="Optional">
              {(id) => (
                <input
                  id={id}
                  type="email"
                  autoComplete="email"
                  className="input-base"
                  placeholder="name@example.com"
                  {...form.register("executor1Email")}
                />
              )}
            </FormField>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={goNext} disabled={name.trim().length === 0}>
              Continue
            </Button>
          </div>
        </div>
      );
    },
    validate: (v) =>
      v.executor1Name && v.executor1Name.trim().length > 0 ? null : "Please name your executor.",
  },
  {
    id: "executors_two",
    sectionLabel: SECTION,
    eyebrow: "Executors",
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          A second executor, if you wish.
        </h1>
        <p className="mt-3 text-ink/65">
          Many people name a second executor as a safeguard. Their full name and address. Optional.
        </p>
        <div className="mt-6">
          <FormField label="Second executor: name and address">
            {(id) => (
              <textarea
                id={id}
                rows={4}
                className="input-base resize-y"
                placeholder="Full name and address"
                {...form.register("executor2")}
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
