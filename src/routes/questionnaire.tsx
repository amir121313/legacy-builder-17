import { createFileRoute, redirect } from "@tanstack/react-router";
import { LegacyQuestionnaire } from "../legacy-questionnaire/LegacyQuestionnaire";
import { questionnaireLive } from "@/config/flags";

export const Route = createFileRoute("/questionnaire")({
  // Gated, not deleted. While questionnaireLive is false any inbound link
  // lands back on the landing page instead of erroring.
  beforeLoad: () => {
    if (!questionnaireLive) {
      throw redirect({ to: "/" });
    }
  },
  head: () => ({
    meta: [
      { title: "Your Islamic Will questionnaire | The Zahra Trust" },
      {
        name: "description",
        content:
          "A calm, guided questionnaire that gathers what your solicitor needs to prepare your Islamic Will. Your answers are saved as you go.",
      },
      /*
       * noindex is REQUIRED and stays until final sign off, alongside the
       * netlify.toml header and robots.txt. Enumerated per-crawler as well as
       * generically because the generic `robots` tag is honoured inconsistently.
       *
       * This is also a page people reach mid-task with their family details in
       * a draft. It has no business appearing in a search result.
       */
      { name: "robots", content: "noindex, nofollow, noarchive, nosnippet" },
      { name: "googlebot", content: "noindex, nofollow" },
      { property: "og:title", content: "Your Islamic Will questionnaire | The Zahra Trust" },
      {
        property: "og:description",
        content:
          "Continue the tradition of the Ahlulbayt (as). Gather what your solicitor needs, in one place.",
      },
    ],
  }),
  component: QuestionnaireRoute,
});

function QuestionnaireRoute() {
  return <LegacyQuestionnaire />;
}
