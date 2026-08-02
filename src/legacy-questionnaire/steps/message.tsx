import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { StepDef } from "./types";

/**
 * PARKED, NOT IN THE MVP FLOW.
 *
 * "A message to your loved ones" is not part of Khalil's recommended section
 * order. It is an emotional extra rather than core will-intake data, so it has
 * been removed from the active questionnaire (it is not imported by
 * WillIntakeForm.tsx). This file is retained so the team can restore it after
 * review. See QUESTIONNAIRE_REVIEW.md.
 *
 * An optional message to loved ones, delivered after death.
 */

const SECTION = "A message to your loved ones";

export const messageSteps: StepDef[] = [
  {
    id: "message_loved_ones",
    sectionLabel: SECTION,
    eyebrow: "A message to your loved ones",
    render: ({ form, goNext }) => (
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
          Would you like to leave a message for your loved ones?
        </h1>
        <p className="mt-3 text-ink/65">
          To be delivered after your death. A few words of love, advice, or du&apos;a. This is
          entirely optional, and entirely yours.
        </p>
        <div className="mt-6">
          <FormField label="Your message">
            {(id) => (
              <textarea
                id={id}
                rows={7}
                className="input-base resize-y"
                placeholder="Write as much or as little as you wish"
                {...form.register("messageToLovedOnes")}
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
