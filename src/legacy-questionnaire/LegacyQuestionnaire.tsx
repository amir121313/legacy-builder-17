import { useEffect, useState } from "react";
import { QuestionnaireApp } from "./QuestionnaireApp";
import "./styles/questionnaire.css";

/**
 * Drop-in entry point for the Legacy of Zahra (sa) questionnaire.
 *
 *   import { LegacyQuestionnaire } from "./loveable-export/LegacyQuestionnaire";
 *
 *   export default function App() {
 *     return <LegacyQuestionnaire />;
 *   }
 *
 * The questionnaire reads localStorage while it renders (draft recovery), so the
 * first paint is gated behind a mount flag. This keeps it safe under
 * server-side rendering, the server and the first client render produce nothing,
 * then the real UI swaps in on the client, without using any SSR-specific APIs.
 * In a plain client-only app the mount happens on the first tick, so the gate is
 * effectively invisible.
 */
export function LegacyQuestionnaire() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return <QuestionnaireApp />;
}

export default LegacyQuestionnaire;
