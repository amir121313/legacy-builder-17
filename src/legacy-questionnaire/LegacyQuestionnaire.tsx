import { useEffect, useState } from "react";
import { Img } from "@/components/img";
import { QuestionnaireApp } from "./QuestionnaireApp";
import "./styles/questionnaire.css";

/**
 * Entry point for the Legacy of Zahra (sa) questionnaire.
 *
 * The questionnaire reads localStorage while it renders, to recover a saved
 * draft, so the real UI is gated behind a mount flag. That keeps it safe under
 * server-side rendering without using any SSR-specific API: the server and the
 * first client render produce the shell below, then the form swaps in.
 *
 * The shell is not decoration. This component used to `return null` until
 * mounted, which meant the server sent a page with an empty body and the
 * visitor looked at plain white until a 122KB client bundle arrived and
 * hydrated. Arriving at a blank page after pressing a button on a finished
 * landing page is the single most "this is a different application" moment in
 * the whole journey, and it happens at the point of the biggest commitment we
 * ask for. Rendering the real header and a quiet placeholder means the page
 * arrives already looking like the site, and hydration only fills in the middle.
 */
export function LegacyQuestionnaire() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <QuestionnaireShell />;

  return <QuestionnaireApp />;
}

/**
 * Server-rendered frame, matching StepShell's header and progress strip so the
 * swap to the live form is not a jolt.
 *
 * Deliberately contains no question text and no form controls. Anything real
 * here would either be wrong (we do not know which step the saved draft is on
 * until localStorage is read) or would need duplicating from the step registry,
 * which is how two sources of truth start.
 */
function QuestionnaireShell() {
  return (
    <div className="legacy-questionnaire min-h-screen flex flex-col bg-ivory">
      <header className="tzt-topbar" data-scrolled>
        <div className="tzt-wrap tzt-nav-row">
          <a
            href="/"
            aria-label="Legacy of Zahra (sa) home page"
            style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}
          >
            <span className="tzt-logo-box">
              <Img image="zahraTrustLogo" sizes="150px" priority />
            </span>
          </a>
        </div>
      </header>

      <div className="lq-progress-strip">
        <div className="lq-wrap">
          <div className="h-1.5 w-full rounded-full bg-teal-deep/10" />
        </div>
      </div>

      {/* role=status so a screen reader is told the form is coming rather than
          landing on an apparently empty page. */}
      <main className="flex-1">
        <div className="lq-wrap lq-main">
          <p role="status" className="lq-intro">
            Loading your questionnaire&hellip;
          </p>
        </div>
      </main>
    </div>
  );
}

export default LegacyQuestionnaire;
