import { WillIntakeForm } from "./WillIntakeForm";

/**
 * Questionnaire page body, the "In review" banner plus the multi-step form.
 *
 * The "In review" banner is intentional: it stays until the scholar and
 * solicitor sign off on the copy and submissions point to The Zahra Trust's
 * real destination. Remove the banner div below once that is done.
 *
 * The outer `legacy-questionnaire` class scopes the questionnaire's typography
 * (see styles/questionnaire.css), so the headings render in the serif face
 * even if the host project has not configured a `font-serif` family.
 */
export function QuestionnaireApp() {
  return (
    <div className="legacy-questionnaire min-h-screen bg-ivory">
      <WillIntakeForm />
    </div>
  );
}
