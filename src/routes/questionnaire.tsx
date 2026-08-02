import { createFileRoute, redirect } from "@tanstack/react-router";
import { LegacyQuestionnaire } from "../legacy-questionnaire/LegacyQuestionnaire";
import { willServiceApproved } from "@/config/flags";

export const Route = createFileRoute("/questionnaire")({
  // Gated, not deleted. While willServiceApproved is false any inbound link
  // lands back on the landing page instead of erroring.
  beforeLoad: () => {
    if (!willServiceApproved) {
      throw redirect({ to: "/" });
    }
  },
  head: () => ({

    meta: [
      { title: "Begin your Legacy Journey | The Zahra Trust" },
      {
        name: "description",
        content:
          "A calm, guided questionnaire to begin your Legacy of Zahra journey. Your answers are saved as you go.",
      },
      { property: "og:title", content: "Begin your Legacy Journey | The Zahra Trust" },
      {
        property: "og:description",
        content:
          "Continue the tradition of the Ahlulbayt (as). Share what you would like our team to know about your Legacy of Zahra journey.",
      },
    ],
  }),
  component: QuestionnaireRoute,
});

function QuestionnaireRoute() {
  return <LegacyQuestionnaire />;
}
