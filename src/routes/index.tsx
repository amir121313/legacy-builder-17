import { createFileRoute, Link } from "@tanstack/react-router";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  BookOpenText,
  CheckCircle,
  ClipboardCheck,
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  ScrollText,
  ShieldCheck,
  Sprout,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ExampleWordingBlock,
  exampleWordingAvailable,
  FooterEntityDetails,
  ImportantInformation,
  ImportantInformationSection,
  IndependentAdviceSection,
  ScholarAttribution,
  SolicitorHandoffDetails,
  SolicitorHandoffStrip,
  TEAM_QUOTE,
  teamQuoteAvailable,
} from "@/components/legacy-compliance";
import { LegacyIntentionForm } from "@/components/legacy-intention";
import {
  exitOfferEnabled,
  guideRequestCountApproved,
  hadithCitationApproved,
  impactClaimsApproved,
  isResolved,
  namedContactApproved,
  postalGuideAvailable,
  questionnaireLive,
  scholarReviewClaimApproved,
  testimonialApproved,
  videoApproved,
  willServiceApproved,
} from "@/config/flags";
import {
  CONTACT_CONTRACT,
  GOV_LINKS,
  GUIDE_REQUEST_COUNT,
  IMPACT_STATS,
  PENCE_IN_POUND,
  type ImpactStat,
  LEGACY_EMAIL,
  LEGACY_VIDEO,
  NAMED_CONTACT,
  PRIVACY_POLICY_URL,
} from "@/config/contact";
import {
  scrollToSection,
  suppressExitIntent,
  useCountUp,
  useExitIntent,
  useParallax,
  useReveal,
  useRevealRuntime,
  usePageScroll,
  useScrollProgress,
} from "@/lib/tzt-page";
import {
  formTracking,
  installCtaTracking,
  installScrollDepthTracking,
  track,
} from "@/lib/analytics";

import { Img } from "@/components/img";

/*
 * IMAGERY
 *
 * All images now come from the official TZT asset pack, bundled through
 * src/assets/images.ts. They previously came from Lovable CDN pointer files
 * (*.asset.json resolving to /__l5e/...), which resolve only inside Lovable, so
 * every one of the thirteen referenced images 404d in local development and in
 * any production build. Real imports work in both.
 *
 * Placement is chosen for what each photograph argues, not filled in arbitrarily.
 * The one decision worth recording is the hero.
 *
 * The hero was an aid-delivery photograph, which is an APPEAL image: it says
 * somebody needs help now. A legacy page is not an appeal. The reader is being
 * asked to think about their own death and what continues after it, so the hero
 * has to argue continuity, and the pack contains exactly one multi-generational
 * family photograph. It is also the largest file in the pack at 1600x1200, which
 * is the only one that survives full-bleed without upscaling. Both reasons point
 * the same way.
 *
 * Two photographs are used twice, at deliberately different treatments:
 *   - the family legacy image: full-bleed under a heavy dark scrim in the hero,
 *     and as a small square in the gift quad. At those two scales it reads as a
 *     motif rather than as repetition.
 *   - the aid-delivery image: gift quad and trust section.
 */

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Legacy of Zahra (sa) | Gifts in Wills | The Zahra Trust" },
      {
        name: "description",
        content:
          "Continue the tradition of the Ahlulbayt (as). Include The Zahra Trust in your Will as sadaqah jariyah.",
      },
      { property: "og:title", content: "Legacy of Zahra (sa) | The Zahra Trust" },
      {
        property: "og:description",
        content: willServiceApproved
          ? "Leave a legacy that outlives you. An Islamic Will service for the Shia community in the UK."
          : "Leave a legacy that outlives you. Include The Zahra Trust in your Will as sadaqah jariyah.",
      },
    ],
  }),
  component: LegacyPage,
});

/* ============================================================
   Colour access for inline styles.

   Canonical values live in src/styles/tzt-tokens.css, taken from the
   For Lebanon page. Nothing here redeclares a hex value: these are
   var() references, so a token change propagates without touching
   page code. The previous build kept its own hex palette in this file,
   which is how it drifted away from Lebanon on ink, slate, the soft
   background, and the warm accent.
   ============================================================ */
const T = {
  teal: "var(--tzt-teal)",
  tealDeep: "var(--tzt-teal-deep)",
  tealDark: "var(--tzt-teal-dark)",
  mint: "var(--tzt-mint)",
  mintSoft: "var(--tzt-mint-soft)",
  berry: "var(--tzt-berry)",
  /* The text-safe berry. #c02357 measures 4.3:1 on white, which misses AA for
     body text; berry-dark measures 5.6:1. Use this one for error copy. */
  berryDark: "var(--tzt-berry-dark)",
  amber: "var(--tzt-amber)",
  ink: "var(--tzt-ink)",
  slate: "var(--tzt-slate)",
  line: "var(--tzt-line)",
  white: "var(--tzt-paper)",
  onDark: "var(--tzt-on-dark)",
  onDarkSoft: "var(--tzt-on-dark-soft)",
  onDarkMint: "var(--tzt-on-dark-mint)",
  radius: "var(--tzt-r)",
  radiusLg: "var(--tzt-r-lg)",
} as const;

/** Sections tracked by the nav, in document order. */
const NAV_ITEMS: Array<[label: string, id: string]> = [
  ["The Guide", "guide"],
  ["Why a Will", "why-will"],
  ["Your Impact", "impact"],
  ["How It Works", "how"],
  /*
   * Conditional, because the entry must not exist when the section does not: a
   * nav link that scrolls to a missing id does nothing and looks broken, which
   * is worse than an absent link.
   *
   * It is in the nav at all because "where is the questionnaire?" was a
   * wayfinding complaint, and wayfinding is what a nav is for. Someone who
   * arrived intending to start, or who came back to finish, should not have to
   * scroll six sections to find it.
   */
  ...(questionnaireLive
    ? ([["Questionnaire", "questionnaire"]] as Array<[label: string, id: string]>)
    : []),
  ["Leave a Gift", "gift"],
  ["Questions", "faq"],
];
const NAV_SECTION_IDS = NAV_ITEMS.map(([, id]) => id);

const CHARITY_COMMISSION_URL =
  "https://register-of-charities.charitycommission.gov.uk/charity-search?p_p_id=uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet&_uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet_organisationNumber=1129501";

/* ============================================================
   Small shared pieces
   ============================================================ */

function Reveal({
  children,
  className = "",
  style,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "div" | "li";
}) {
  const ref = useReveal<HTMLElement>();
  const cls = `tzt-reveal ${className}`.trim();
  if (as === "li") {
    return (
      <li ref={ref as React.Ref<HTMLLIElement>} className={cls} style={style}>
        {children}
      </li>
    );
  }
  return (
    <div ref={ref as React.Ref<HTMLDivElement>} className={cls} style={style}>
      {children}
    </div>
  );
}

function Eyebrow({ children, centred = false }: { children: ReactNode; centred?: boolean }) {
  return (
    <p className="tzt-eyebrow" style={centred ? { justifyContent: "center" } : undefined}>
      {children}
    </p>
  );
}

function SectionHead({
  eyebrow,
  heading,
  intro,
  headingWidth = "24ch",
  light = false,
}: {
  eyebrow: string;
  heading: ReactNode;
  intro?: ReactNode;
  /**
   * Max width of the heading, as a text measure in `ch`.
   *
   * This now lands on the h2 itself, so `ch` resolves against the heading's own
   * font size and one `ch` really is one character of display type. It used to
   * sit on the wrapper, whose font-size is the body's 16px, which meant every
   * value was interpreted at roughly 9px per character while the heading
   * rendered at up to 42px: an error of about 2.6x in the same direction every
   * time. The visible result was section headings crushed into 220 to 310px
   * columns and breaking across four and five lines, which is what Mehak was
   * pointing at when she asked for headings to sit on one line.
   *
   * The values at the call sites were re-tuned once the unit started behaving.
   */
  headingWidth?: string;
  light?: boolean;
}) {
  return (
    <Reveal>
      <div className="tzt-sec-head">
        <Eyebrow centred>{eyebrow}</Eyebrow>
        <h2
          className="tzt-h2"
          style={{
            maxWidth: headingWidth,
            marginInline: "auto",
            ...(light ? { color: T.onDark } : {}),
          }}
        >
          {heading}
        </h2>
      </div>
      {intro ? <p className="tzt-lead tzt-sec-intro">{intro}</p> : null}
    </Reveal>
  );
}

/** Monogram used wherever an approved portrait is not available. */
function Monogram({ name, size = 160 }: { name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: T.mint,
        color: T.tealDeep,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 800,
        fontSize: Math.round(size * 0.3),
        letterSpacing: "0.04em",
        flexShrink: 0,
      }}
    >
      {initials}
    </span>
  );
}

/* ---------- Callback modal context (shared across page) ----------
 *
 * Two modes, one dialog.
 *
 *   "enquiry"  the default. A general question about the charity's work. Email
 *              is required, a phone number is optional, and nobody is rung
 *              unless they left one.
 *   "callback" someone has asked to be telephoned. The phone number is
 *              REQUIRED, because a callback request without a number is not a
 *              callback request, and the confirmation promises a call rather
 *              than an email.
 *
 * The "callback" mode exists because of the 3 Aug standup. Mehak: "we are
 * already doing the email, so instead of send Fatima a message we can say
 * request a callback." Khalil: "we keep her email there, but the button would be
 * a callback button, have Fatima call me." Note this REVERSES the "Send Fatima a
 * message" label specified for the contact section in the previous round of
 * work; the stakeholders changed their minds on the call, and her email address
 * stays on the section as the secondary route exactly as Khalil asked.
 */
type CallbackMode = "enquiry" | "callback";
const CallbackCtx = createContext<{ open: (mode?: CallbackMode) => void }>({
  open: () => {},
});

/* ============================================================
   Page
   ============================================================ */

function LegacyPage() {
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [callbackMode, setCallbackMode] = useState<CallbackMode>("enquiry");
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [callbackSending, setCallbackSending] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);

  const wantsCall = callbackMode === "callback";

  useRevealRuntime();
  useScrollProgress();
  // Drives --tzt-scroll-y for the hero parallax layer. No-ops under
  // prefers-reduced-motion.
  useParallax();

  /*
   * Instrumentation. The page already carried sixteen data-cta attributes and
   * nothing consumed any of them, while the legacy funnel itself has no working
   * measurement: Beacon and the MailChimp sync are both outstanding and the
   * reporting in use is direct-UTM last click, which measures almost nothing on
   * a product with a twenty year lag.
   *
   * This does not fix attribution. It makes the page emit what an analytics
   * stack will need, so no further page work is required once one is connected.
   */
  useEffect(() => {
    const teardown = [installCtaTracking(), installScrollDepthTracking()];
    return () => teardown.forEach((fn) => fn());
  }, []);

  /*
   * The exit offer gives away the example wording and asks for nothing, so it is
   * useful rather than extractive. It is suppressed for good once anybody
   * converts: nobody should be asked again after they have said yes.
   */
  useExitIntent(exitOfferEnabled && exampleWordingAvailable, () => {
    setExitOpen(true);
    track("exit_offer_shown");
  });

  /* Development only compliance guard. Read only, never alters output. */
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let cancelled = false;
    const id = window.setTimeout(() => {
      if (cancelled) return;
      void import("@/config/banned-copy").then(({ scanRenderedCopyForBannedTerms }) => {
        scanRenderedCopyForBannedTerms();
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, []);

  /*
   * Reports failure honestly.
   *
   * This used to call setCallbackSubmitted(true) before doing anything else and
   * swallow every error, on the stated grounds that "the request is already
   * captured for the team". It is not: there is no Netlify form behind this
   * dialog and Mailchimp is the only destination. So a failed request showed
   * "Thank you. We have your details." over a request nobody had. Someone asking
   * to be telephoned about their Will and never hearing back is the worst
   * outcome this page can produce, so the success state now waits for a real
   * success and a failure offers the email address instead.
   */
  async function onCallbackSubmit(e: FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("callbackEmail") ?? "").trim();
    const firstName = String(fd.get("callbackName") ?? "").trim();
    const phone = String(fd.get("callbackPhone") ?? "").trim();
    if (!email) return;

    setCallbackError(null);
    setCallbackSending(true);
    try {
      const { subscribeToMailchimp } = await import("@/lib/mailchimp.functions");
      const { getBeaconSource } = await import("@/lib/beacon");
      const result = await subscribeToMailchimp({
        data: {
          email,
          firstName,
          phone,
          action: "callback_request",
          sourceTag: getBeaconSource(),
        },
      });
      if (!result.ok) {
        setCallbackError(
          `We could not send that just now. Please email ${LEGACY_EMAIL} and we will come back to you.`,
        );
        return;
      }
      track("team_enquiry", { mode: callbackMode });
      suppressExitIntent();
      setCallbackSubmitted(true);
    } catch {
      setCallbackError(
        `We could not send that just now. Please email ${LEGACY_EMAIL} and we will come back to you.`,
      );
    } finally {
      setCallbackSending(false);
    }
  }

  return (
    <CallbackCtx.Provider
      value={{
        open: (mode: CallbackMode = "enquiry") => {
          setCallbackMode(mode);
          setCallbackError(null);
          setCallbackOpen(true);
        },
      }}
    >
      <a className="tzt-skip" href="#main">
        Skip to content
      </a>

      {/* Wayfinding, not urgency. The page is over twelve thousand pixels tall
          and previously gave no sense of how much was left, which on a high
          consideration decision is a reason to stop scrolling. */}
      <div className="tzt-progress" aria-hidden />

      <TopNav />

      {/*
        Section order follows the emotional sequence a legacy page needs, which
        is not the sequence For Lebanon uses. Lebanon is approach motivated:
        shock, scale, belonging, simplicity, conviction, proof. Legacy fights
        avoidance instead. People do not fail to write a Will because they are
        unconvinced, they fail because writing one means thinking about dying, so
        the job is to lower the cost of starting rather than raise the value of
        the outcome:

          recognition, relief, permission, meaning, belonging, proof, ease
      */}
      <main id="main">
        {/* Recognition and relief, with the form still in the first screen */}
        <HeroGuideSection onHandoff={() => setHandoffOpen(true)} />
        {/* The express lane, for the visitor who already has a solicitor */}
        <SolicitorHandoffStrip onOpen={() => setHandoffOpen(true)} />
        {/* Approved impact figures, counting up on scroll */}
        <StatsBand />
        {/* Permission: removes both disqualifiers before they form */}
        <PermissionSection />
        {/* Relief, stated as the four things a Will settles */}
        <WhyWillSection />
        {/* The cost of doing nothing, and its remedy, in one eyeful */}
        <WithWithoutWillSection />
        {/* Desire, before any mechanics */}
        <ImpactSection />
        {/* Meaning. Moved down from position three: a manifesto reads as
            branding before the reader has a reason to care, and as conviction
            once they do. Lebanon puts its own at position nine. */}
        <ManifestoBand />
        {/* Ease, with independent advice folded in as step two */}
        <HowItWorksSection />
        {/* Step one of what "How it works" just described. Mehak: "and where
            is the questionnaire?" */}
        <QuestionnaireSection />
        <WriteWillSection />
        {/* Mechanics, now that the reader wants them */}
        <GiftSection />
        {/* The missing rung: the highest value action on the page */}
        <IntentionSection />
        {/* Proof: will you still exist in thirty years */}
        <TrustSection />
        <VoicesSection />
        <NamedContactSection />
        <FAQSection />
        <ClosingCTASection />
        <ImportantInformationSection />
      </main>

      <SiteFooter />

      <StickyActionBar />

      <Dialog
        open={callbackOpen}
        onOpenChange={(open) => {
          setCallbackOpen(open);
          if (!open) {
            setCallbackSubmitted(false);
            setCallbackError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontSize: 21, fontWeight: 900, color: T.ink, lineHeight: 1.25 }}>
              {wantsCall
                ? `Ask ${NAMED_CONTACT.name.split(" ")[0]} to call you`
                : "Speak to Our Team About Leaving a Gift"}
            </DialogTitle>
            <DialogDescription style={{ fontSize: 15, lineHeight: 1.65, color: T.slate }}>
              {wantsCall ? (
                <>
                  Leave your number and {NAMED_CONTACT.name.split(" ")[0]} will call you back about
                  our work and the programmes your gift would support. For questions about your
                  Will, your estate or your tax position, please speak to your own solicitor or
                  adviser. The Zahra Trust does not draft Wills and does not give legal, tax or
                  financial advice.
                </>
              ) : (
                <>
                  Our team can answer questions about The Zahra Trust and the programmes your gift
                  would support. For questions about your Will, your estate or your tax position,
                  please speak to your own solicitor or adviser. The Zahra Trust does not draft
                  Wills and does not give legal, tax or financial advice.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          {callbackSubmitted ? (
            <div
              role="status"
              style={{
                marginTop: 8,
                padding: 20,
                background: T.mintSoft,
                border: `1px solid ${T.line}`,
                borderRadius: T.radius,
                color: T.ink,
                fontSize: 15,
                lineHeight: 1.65,
              }}
            >
              <strong style={{ display: "block", marginBottom: 8 }}>
                Thank you. We have your details.
              </strong>
              {wantsCall ? (
                <>
                  {NAMED_CONTACT.name.split(" ")[0]} will call you on the number you gave us. If it
                  is easier, you can email {LEGACY_EMAIL} instead. If your question is about your
                  Will, your estate or your tax position, please speak to your own solicitor or
                  adviser in the meantime.
                </>
              ) : (
                <>
                  A member of the team will reply by email. Nobody will telephone you unless you
                  asked us to. If your question is about your Will, your estate or your tax
                  position, please speak to your own solicitor or adviser in the meantime.
                </>
              )}
            </div>
          ) : (
            <form onSubmit={onCallbackSubmit} style={{ marginTop: 8, display: "grid", gap: 15 }}>
              <Input label="Full name" name="callbackName" autoComplete="name" required />
              <Input
                label="Email address"
                name="callbackEmail"
                type="email"
                autoComplete="email"
                required
              />
              {/*
                Required in callback mode. A callback request with no number is
                not a callback request, and asking for one "optionally" on a
                button that says "have Fatima call me" would collect requests
                nobody can act on.
              */}
              <Input
                label={wantsCall ? "Phone number" : "Phone number (optional)"}
                name="callbackPhone"
                type="tel"
                autoComplete="tel"
                required={wantsCall}
              />
              <Textarea
                label={
                  wantsCall
                    ? "Anything we should know before we call (optional)"
                    : "Your message (optional)"
                }
                name="callbackMessage"
              />
              <ConsentCheckbox name="callbackGiftConsent">
                {wantsCall
                  ? "Please call me about leaving a gift in my Will."
                  : "Please contact me about leaving a gift in my Will."}
              </ConsentCheckbox>
              <FormNote>This form is not a request for legal or financial advice.</FormNote>
              {callbackError ? (
                <p
                  role="alert"
                  style={{ margin: 0, fontSize: 14, color: T.berryDark, fontWeight: 600 }}
                >
                  {callbackError}
                </p>
              ) : null}
              <button
                type="submit"
                className="tzt-btn tzt-btn-berry"
                data-cta="callback-submit"
                disabled={callbackSending}
              >
                {callbackSending
                  ? "Sending…"
                  : wantsCall
                    ? "Request my callback"
                    : "Send my message"}
              </button>
              <FormNote>
                All conversations remain confidential. See our <PrivacyLink /> for how we handle
                your details.
              </FormNote>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/*
        The express lane, for the highest value visitor on the page.

        Somebody who already has a solicitor, possibly with an appointment this
        week, needs three facts and nothing else. Before this they had to scroll
        eleven screens to reach the example wording, and a person with a meeting
        on Thursday does not do that. Volume is tiny; value per visitor is the
        highest here, because they are closer to a completed bequest than anyone.
      */}
      <Dialog open={handoffOpen} onOpenChange={setHandoffOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>What your solicitor needs</DialogTitle>
            <DialogDescription>
              Three facts, and wording you can pass on. Nothing here is legal advice.
            </DialogDescription>
          </DialogHeader>
          <div style={{ marginTop: 8, maxHeight: "62vh", overflowY: "auto" }}>
            <SolicitorHandoffDetails />
          </div>
        </DialogContent>
      </Dialog>

      {/*
        The exit offer.

        Not an urgency device. It gives away the wording and asks for nothing, so
        somebody leaving still gets the useful part, and the guide is offered as a
        secondary rather than a toll. Shown once per session, never after anyone
        has converted, never on touch devices and never under reduced motion. See
        useExitIntent for why each of those limits exists.
      */}
      <Dialog
        open={exitOpen}
        onOpenChange={(open) => {
          setExitOpen(open);
          if (!open) suppressExitIntent();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Before you go, take the wording</DialogTitle>
            <DialogDescription>
              If you only ever use one thing from this page, use this. It is what your solicitor
              needs, and it costs you nothing.
            </DialogDescription>
          </DialogHeader>
          <div style={{ marginTop: 8, maxHeight: "58vh", overflowY: "auto" }}>
            <SolicitorHandoffDetails />
          </div>
          <div className="tzt-cta-row tzt-cta-row-start" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="tzt-btn tzt-btn-ghost"
              data-cta="exit-offer-guide"
              onClick={() => {
                track("exit_offer_used");
                setExitOpen(false);
                suppressExitIntent();
                scrollToSection("guide");
              }}
            >
              Send me the full guide as well
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </CallbackCtx.Provider>
  );
}

/* ============================================================
   Sticky action bar

   One action, not two. The previous bar carried a heading plus two
   equally weighted buttons plus a dismiss, which took roughly 140px of
   a 667px viewport permanently and offered a choice where a persistent
   bar should offer an action.
   ============================================================ */
function StickyActionBar() {
  const { showStickyBar } = usePageScroll(NAV_SECTION_IDS, "guide", "closing-cta");
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || !showStickyBar) return null;
  return (
    <div role="region" aria-label="Quick action" className="tzt-sticky">
      <div className="tzt-sticky-inner">
        <p className="tzt-sticky-copy">
          Shia inheritance rules, the charitable third, and what to take to your solicitor.
        </p>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
          <button
            type="button"
            className="tzt-btn tzt-btn-berry tzt-btn-compact"
            data-cta="sticky-primary"
            onClick={() => scrollToSection("guide")}
          >
            Request the guide
          </button>
          <button
            type="button"
            aria-label="Dismiss this bar"
            onClick={() => setDismissed(true)}
            style={{
              background: "transparent",
              border: "none",
              color: T.slate,
              fontSize: 24,
              lineHeight: 1,
              cursor: "pointer",
              padding: "4px 6px",
            }}
          >
            &times;
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Navigation
   ============================================================ */
function TopNav() {
  const { scrolled, activeSection } = usePageScroll(NAV_SECTION_IDS, "guide", "closing-cta");
  const [menuOpen, setMenuOpen] = useState(false);
  const panelId = "tzt-mobile-nav";

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const go = (id: string) => {
    setMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <header className="tzt-topbar" data-scrolled={scrolled || undefined}>
      <div className="tzt-wrap tzt-nav-row">
        <a
          href="https://zahratrust.com"
          aria-label="The Zahra Trust home page"
          style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}
        >
          {/* Fixed size box around the logo. The source is a large PNG with no
              declared dimensions, so reserving the space here stops the highest
              element on the page from shifting while it loads. */}
          <span className="tzt-logo-box">
            {/* Above the fold, so eager and high priority. 21KB as AVIF at 320w,
                against 729KB for the original PNG it replaces. */}
            <Img image="zahraTrustLogo" sizes="150px" priority />
          </span>
        </a>

        <nav className="tzt-desktop-nav" aria-label="Page sections">
          {NAV_ITEMS.map(([label, id]) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                aria-current={isActive ? "location" : undefined}
                data-active={isActive || undefined}
                className="tzt-nav-link"
              >
                {label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="tzt-nav-toggle"
          aria-expanded={menuOpen}
          aria-controls={panelId}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <button
          type="button"
          className="tzt-btn tzt-btn-berry tzt-btn-compact tzt-nav-cta"
          data-cta="nav-primary"
          onClick={() => go("guide")}
        >
          Request the guide
        </button>
      </div>

      {/* Below 900px the section nav was previously absent entirely, on the
          device most paid traffic arrives on. */}
      <nav
        id={panelId}
        aria-label="Page sections"
        className={`tzt-mobile-nav${menuOpen ? " is-open" : ""}`}
      >
        {NAV_ITEMS.map(([label, id]) => (
          <button key={id} type="button" onClick={() => go(id)}>
            {label}
          </button>
        ))}
        <button type="button" onClick={() => go("speak-to-our-team")}>
          Speak to Our Team
        </button>
      </nav>
    </header>
  );
}

/* ============================================================
   Form primitives
   ============================================================ */

function Input({
  label,
  name,
  type = "text",
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="tzt-field">
      <span>{label}</span>
      <input type={type} name={name} required={required} autoComplete={autoComplete} />
    </label>
  );
}

function Textarea({ label, name }: { label: string; name: string }) {
  return (
    <label className="tzt-field">
      <span>{label}</span>
      <textarea name={name} rows={4} />
    </label>
  );
}

function ConsentCheckbox({
  name,
  children,
  checked,
  onChange,
  required,
}: {
  name: string;
  children: ReactNode;
  checked?: boolean;
  onChange?: (v: boolean) => void;
  required?: boolean;
}) {
  return (
    <label className="tzt-consent">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        required={required}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
      />
      <span>{children}</span>
    </label>
  );
}

function FormNote({ children }: { children: ReactNode }) {
  return <p className="tzt-form-note">{children}</p>;
}

function PrivacyLink() {
  return (
    <a
      href={PRIVACY_POLICY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="tzt-inline-link"
    >
      privacy policy
    </a>
  );
}

/* ============================================================
   1. HERO

   Was: a form on a mint gradient under the headline "Request the Shia
   Islamic Will Guide", with a 3D book render taking the other half of
   the viewport.

   Now: the same two columns, but the left one carries the emotional
   argument and the right one keeps the form. The form stays above the
   fold, which is what a lead magnet needs, and cold traffic gets a
   reason to want the guide before being asked for an email address.

   The scrimmed photograph is the single change that makes this read
   like For Lebanon rather than a template. Deliberately absent:
   Lebanon's ken burns zoom, autoplaying video, rotating urgent banner
   and pulsing CTA. This is a legacy page.
   ============================================================ */
type GuideFormat = "email" | "post";

function HeroGuideSection({ onHandoff }: { onHandoff: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [format, setFormat] = useState<GuideFormat>("email");
  // Whether the visitor supplied a phone number, so the success state can promise
  // the call they actually asked for rather than a generic reassurance.
  const [gaveNumber, setGaveNumber] = useState(false);

  const wantsPost = postalGuideAvailable && format === "post";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!agreed || submitting) return;
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("email") ?? "").trim();
    const firstName = String(fd.get("firstName") ?? "").trim();
    if (!email) return;
    setSubmitting(true);
    setError(null);
    try {
      const { subscribeToMailchimp } = await import("@/lib/mailchimp.functions");
      const { getBeaconSource } = await import("@/lib/beacon");
      const result = await subscribeToMailchimp({
        data: {
          email,
          firstName,
          /*
           * The address is collected in the form and has to be sent, or a postal
           * request silently captures an address and throws it away. Only sent
           * when a printed copy was actually asked for.
           */
          ...(wantsPost
            ? {
                address: {
                  address1: String(fd.get("address1") ?? "").trim(),
                  address2: String(fd.get("address2") ?? "").trim(),
                  city: String(fd.get("city") ?? "").trim(),
                  postcode: String(fd.get("postcode") ?? "").trim(),
                },
              }
            : {}),
          /*
           * Optional phone, and leaving one IS the callback consent.
           *
           * This was removed in an earlier pass as friction. The 3 Aug standup
           * restored it explicitly, and it was the operating assumption on both
           * sides of that conversation: Mehak, "once they download the guide,
           * Fatima will still call them, right?", and Khalil, "previously it was
           * phone number optional. The idea is that when someone fills a phone
           * number optional, they will be getting a call from Fatima."
           *
           * So the field is back, framed so that supplying it is unambiguously a
           * request to be called and leaving it blank is unambiguously not. That
           * is what keeps it compliant as consent while making it the highest
           * value thing on the form.
           */
          phone: String(fd.get("phone") ?? "").trim(),
          /*
           * A postal request is a different, more valuable lead and must be
           * segmentable from an email request from the first touch. A guide
           * request that carries a phone number is more valuable again, because
           * it is a warm lead that has asked to be spoken to, and it is the one
           * that has to reach Fatima rather than only an email list.
           */
          action: wantsPost
            ? "guide_request_post"
            : String(fd.get("phone") ?? "").trim()
              ? "callback_request"
              : "guide_download",
          sourceTag: getBeaconSource(),
        },
      });
      if (!result.ok) {
        setError(`Something went wrong. Please try again or email ${LEGACY_EMAIL}.`);
        setSubmitting(false);
        return;
      }
      setGaveNumber(String(fd.get("phone") ?? "").trim().length > 0);
      track("guide_request", {
        format: wantsPost ? "post" : "email",
        callback: String(fd.get("phone") ?? "").trim().length > 0,
      });
      suppressExitIntent();
      setSubmitted(true);
    } catch {
      setError(`Something went wrong. Please try again or email ${LEGACY_EMAIL}.`);
    } finally {
      setSubmitting(false);
    }
  }

  // A lead magnet converts on its perceived contents. The old page had
  // twelve CTAs reading "Request the Islamic Will guide" and nothing
  // anywhere describing what was in it.
  const insideTheGuide = [
    "How Shia inheritance shares work, and where the charitable third sits",
    "What a Will settles beyond money: guardians, executors, khums and religious dues",
    exampleWordingAvailable
      ? "Example wording you can hand to your own solicitor"
      : "What to ask your own solicitor when you meet them",
  ];

  return (
    <section id="guide" className="tzt-hero" aria-label="Request the Islamic Will guide">
      {/*
        The scrim sits over the photograph, and the section itself is deep teal,
        so if the image is unavailable the hero degrades to a solid deep teal
        panel with white text at 14.9:1 rather than breaking. onError hides the
        element so no broken image indicator can appear over the scrim.
      */}
      {/*
        A mother and her three daughters, under a deep teal scrim.

        alt="" is deliberate and correct here. The photograph is doing atmospheric
        work behind text that already carries the whole message, and the same image
        appears as described content in the gift section further down, so a screen
        reader user loses nothing and is spared hearing it twice. The wrapper is
        aria-hidden for the same reason.

        The section itself is deep teal, so if the image ever fails the hero
        degrades to a solid panel with white text at 14.9:1 rather than breaking.
      */}
      <div aria-hidden className="tzt-hero-bg">
        <Img image="leavingAGiftFamilyLegacy" alt="" sizes="100vw" priority />
        <span className="tzt-hero-scrim" />
      </div>

      {/*
        Floating motes.

        Nine spans, each given its own position, size, duration and drift, so the
        field never repeats visibly. Inline styles rather than nine CSS classes
        because these are data, not design decisions, and the alternative is
        forty lines of near-identical CSS.

        Deterministic values, not Math.random(): a server-rendered page whose
        particle positions differ between the server and the client HTML is a
        hydration mismatch. Hidden entirely under prefers-reduced-motion.
      */}
      <div aria-hidden className="tzt-hero-motes">
        {[
          { left: "8%", size: 3, dur: 26, delay: 0, drift: "18px" },
          { left: "19%", size: 2, dur: 34, delay: 6, drift: "-12px" },
          { left: "31%", size: 4, dur: 29, delay: 12, drift: "22px" },
          { left: "44%", size: 2, dur: 38, delay: 3, drift: "-16px" },
          { left: "56%", size: 3, dur: 24, delay: 15, drift: "14px" },
          { left: "67%", size: 2, dur: 32, delay: 9, drift: "-20px" },
          { left: "78%", size: 4, dur: 27, delay: 18, drift: "10px" },
          { left: "88%", size: 2, dur: 36, delay: 2, drift: "-14px" },
          { left: "95%", size: 3, dur: 30, delay: 21, drift: "16px" },
        ].map((m, i) => (
          <span
            key={i}
            style={
              {
                left: m.left,
                width: m.size,
                height: m.size,
                animationDuration: `${m.dur}s`,
                animationDelay: `${m.delay}s`,
                "--drift": m.drift,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="tzt-wrap tzt-hero-grid">
        {/* Left: the reason to want the guide */}
        <div className="tzt-hero-copy">
          <p className="tzt-eyebrow">Legacy of Zahra (sa)</p>
          {/*
            A question, not a statement.

            Changed on the 3 Aug standup at Mehak's request ("can we have
            something like a question, more provoking"), which Khalil endorsed as
            "the stronger statement". It replaces "The Islamic Will you have been
            meaning to write", which named the reader's state accurately but
            answered its own question and left nothing to sit with.

            The cost is real and worth naming: this heading drops the phrase
            "Islamic Will", so it no longer message-matches the paid ads on its
            own. The keyword is carried immediately below in the lead and in the
            form's own heading, both of which are above the fold, and the
            qualifier row still says who the page is for. If paid performance
            drops, that trade is the first thing to test.
          */}
          <h1 className="tzt-h1">
            What Will You <span className="tzt-amber-word">Leave Behind?</span>
          </h1>
          {/*
            Mehak's wording, close to verbatim: "your will protects the people
            you love, settles your duty, sets a legacy in motion". Three clauses,
            ascending: protection, obligation, legacy. The guide promise is
            explicit because she asked for "we'll email you the guide" to be
            said plainly rather than left to the button.
          */}
          {/*
            Four things, in this order, because that is the order they matter in
            to the reader: the people, the obligation, the reward that continues,
            and who this was written for.

            "Sadaqah jariyah" is doing the ongoing-reward work rather than a
            paraphrase, because the audience already holds the concept and a
            softer English gloss would read as a charity explaining their own
            religion back to them. "Made for the Shia community in the UK" is
            Khalil's geography point, and the guide promise is stated plainly
            rather than left to the button, which is what Mehak asked for.

            Nothing here offers to write the Will or to advise: it protects,
            settles and sets in motion, and the solicitor strip immediately below
            says who holds the pen.
          */}
          <p className="tzt-hero-lead">
            Your Islamic Will protects the people you love, settles a duty your faith asks of you,
            and can leave behind sadaqah jariyah that keeps giving after you. Written for the Shia
            community in the UK. Tell us where to send it and we will email you the guide.
          </p>

          <ul className="tzt-hero-list">
            {insideTheGuide.map((item) => (
              <li key={item}>
                <CheckCircle size={19} strokeWidth={2.4} aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="tzt-hero-trust">
            <span>
              <Landmark size={15} strokeWidth={2.2} aria-hidden /> Registered charity 1129501
            </span>
            {/*
              A qualifier narrows the audience on purpose. It costs a little
              volume and improves everything downstream, because somebody with an
              estate in another jurisdiction cannot be helped by this guide and
              should not become a lead.
            */}
            <span>
              <Compass size={15} strokeWidth={2.2} aria-hidden /> Written for Muslims in England and
              Wales
            </span>
            {guideRequestCountApproved && isResolved(GUIDE_REQUEST_COUNT.count) ? (
              <span>
                <Users size={15} strokeWidth={2.2} aria-hidden /> Requested by{" "}
                {GUIDE_REQUEST_COUNT.count} people
              </span>
            ) : (
              /* "in the UK" is Khalil's, on the 3 Aug standup: "there's something
                 very powerful about that geography." It turns a statement about a
                 school of thought into a statement about a community someone
                 belongs to. */
              <span>
                <BookOpenText size={15} strokeWidth={2.2} aria-hidden /> Written for the Shia
                community in the UK
              </span>
            )}
            <span>
              <Lock size={15} strokeWidth={2.2} aria-hidden /> Your details are never shared
            </span>
          </div>

          {hadithCitationApproved ? (
            <blockquote className="tzt-hero-quote">
              <p>
                &ldquo;One who dies without a Will, dies the death of one during the days of
                Ignorance (Jahiliyyah).&rdquo;
              </p>
              <cite>Wasa&rsquo;il al-Shi&rsquo;a, Volume 19, Page 259</cite>
            </blockquote>
          ) : null}
        </div>

        {/* Right: the conversion card */}
        <div className="tzt-hero-card">
          {submitted ? (
            <div role="status">
              <div className="tzt-tick" aria-hidden>
                &#10003;
              </div>
              <h2 className="tzt-h3" style={{ fontSize: "1.28rem", textAlign: "center" }}>
                Your guide is on its way
              </h2>
              <div className="tzt-success-body">
                {wantsPost ? (
                  <p>
                    Your printed copy will be posted to you. We have emailed you the digital version
                    as well, so you have something to read in the meantime.
                  </p>
                ) : (
                  <p>
                    Check your inbox over the next few minutes. If it has not arrived, please look
                    in your spam or junk folder.
                  </p>
                )}
                <p>
                  Adding <strong>{LEGACY_EMAIL}</strong> to your contacts will keep anything else we
                  send from going missing.
                </p>
                {/*
                  Reflects what the visitor actually chose. Leaving a number is
                  the consent, so promising a call is only correct when one was
                  given; otherwise the original assurance stands unchanged.
                */}
                {gaveNumber ? (
                  <p>
                    You asked us to call, so {NAMED_CONTACT.name.split(" ")[0]} will be in touch on
                    the number you gave us. There is no requirement to leave a gift, and reading the
                    guide commits you to nothing.
                  </p>
                ) : (
                  <p>
                    Nobody will telephone you unless you asked us to. There is no requirement to
                    leave a gift, and reading the guide commits you to nothing.
                  </p>
                )}
              </div>

              {/*
                The most valuable moment on the page. Somebody who has just asked
                for the guide is warmer than they will ever be again, and until now
                the only thing offered next was a closed door. This routes them to
                the intention step, which is the action worth orders of magnitude
                more than the request they just made.
              */}
              <div className="tzt-next-step">
                <p>
                  <strong>Already know you want to do this?</strong> Tell us, and we will keep you
                  updated on the work your gift would support. It is not binding.
                </p>
                <button
                  type="button"
                  className="tzt-btn tzt-btn-ghost"
                  data-cta="success-record-intention"
                  onClick={() => scrollToSection("intention")}
                >
                  Record my intention
                </button>
              </div>

              <ImportantInformation style={{ marginTop: 20, textAlign: "left" }} />
            </div>
          ) : (
            <>
              <div className="tzt-hero-card-head">
                {/*
                  The guide, as a book that opens.

                  aria-hidden on the whole assembly: the page behind the cover
                  and the spine are decoration, and the heading beside it already
                  names what this is, so a screen reader gains nothing from
                  hearing the cover described a second time. The <Img> inside
                  therefore carries alt="".

                  Above the fold, so priority. Renders at 84px, served at 360w
                  for 2x displays.
                */}
                <div className="tzt-guidebook" aria-hidden>
                  <div className="tzt-guidebook-inner">
                    <span className="tzt-guidebook-page" />
                    <span className="tzt-guidebook-cover">
                      <Img image="legacyOfZahraGuideCover" alt="" sizes="84px" priority />
                    </span>
                  </div>
                </div>
                <div>
                  <h2 className="tzt-h3" style={{ fontSize: "1.16rem" }}>
                    The Islamic Will Guide
                  </h2>
                  <p>
                    Bismillah ir-Rahman ir-Raheem. Tell us where to send it and it will be in your
                    inbox in minutes.
                  </p>
                </div>
              </div>

              <form onSubmit={onSubmit} className="tzt-hero-form" {...formTracking("guide")}>
                {/*
                  Format choice, gated by postalGuideAvailable.

                  A printed copy raises conversion and lead value at once on this
                  audience: it skews older, print gets kept and taken to the
                  solicitor where a PDF does not, and a postal address is a
                  materially more valuable capture than an email because legacy
                  direct mail is the highest returning channel in the discipline.
                  While the flag is false no chooser renders at all, so the form
                  is exactly an email-only form with no "coming soon" state.
                */}
                {postalGuideAvailable ? (
                  <fieldset className="tzt-format-set">
                    <legend>How would you like it?</legend>
                    <label data-selected={format === "email" || undefined}>
                      <input
                        type="radio"
                        name="guideFormat"
                        value="email"
                        checked={format === "email"}
                        onChange={() => setFormat("email")}
                      />
                      <span>
                        <strong>Email it to me now</strong>
                        <em>Arrives in a couple of minutes</em>
                      </span>
                    </label>
                    <label data-selected={format === "post" || undefined}>
                      <input
                        type="radio"
                        name="guideFormat"
                        value="post"
                        checked={format === "post"}
                        onChange={() => setFormat("post")}
                      />
                      <span>
                        <strong>Post me a printed copy</strong>
                        <em>A booklet you can keep and take with you</em>
                      </span>
                    </label>
                  </fieldset>
                ) : null}

                <Input label="First name" name="firstName" autoComplete="given-name" required />
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
                {/*
                  Optional, and the help text does the consent work: a number
                  supplied here is a request for a call, and no number means no
                  call. Restored at Mehak and Khalil's request on the 3 Aug
                  standup. It stays last and stays optional so the required path
                  is still two fields.
                */}
                <Input
                  label={`Phone number (optional, if you would like ${NAMED_CONTACT.name.split(" ")[0]} to call you)`}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                />

                {/*
                  Postal fields appear only when a printed copy is asked for, so
                  the default path stays two fields. Address is the one place where
                  more fields are worth their friction, because the person asking
                  has already chosen the higher commitment option.
                */}
                {wantsPost ? (
                  <div className="tzt-address-group">
                    <Input
                      label="Address line 1"
                      name="address1"
                      autoComplete="address-line1"
                      required
                    />
                    <Input
                      label="Address line 2 (optional)"
                      name="address2"
                      autoComplete="address-line2"
                    />
                    <div className="tzt-field-pair">
                      <Input
                        label="Town or city"
                        name="city"
                        autoComplete="address-level2"
                        required
                      />
                      <Input label="Postcode" name="postcode" autoComplete="postal-code" required />
                    </div>
                  </div>
                ) : null}

                <ConsentCheckbox name="termsConsent" checked={agreed} onChange={setAgreed} required>
                  I agree to The Zahra Trust&rsquo;s{" "}
                  <button
                    type="button"
                    onClick={() => setTermsOpen(true)}
                    className="tzt-inline-button"
                  >
                    terms and conditions
                  </button>{" "}
                  and understand my details will be used only to send the Islamic Will guide and
                  follow up about my request.
                </ConsentCheckbox>

                <ConsentCheckbox name="giftConsent">
                  Please contact me about leaving a gift in my Will.
                </ConsentCheckbox>

                {/*
                  The contact contract. The largest single source of abandonment on
                  a legacy form is the fear of being pursued by a fundraiser, and
                  naming the limit removes it for the price of one line.
                */}
                <p className="tzt-contract">
                  <ShieldCheck size={15} strokeWidth={2.2} aria-hidden />
                  <span>{CONTACT_CONTRACT}</span>
                </p>

                <FormNote>
                  This form is not a request for legal or financial advice. See our <PrivacyLink />{" "}
                  for how we handle your details.
                </FormNote>

                <button
                  type="submit"
                  className="tzt-btn tzt-btn-berry"
                  data-cta="hero-primary"
                  disabled={!agreed || submitting}
                >
                  {submitting
                    ? "Sending…"
                    : wantsPost
                      ? "Post me the Islamic Will guide"
                      : "Request the Islamic Will guide"}
                  {!submitting ? (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M5 12h14" />
                      <path d="M12 5l7 7-7 7" />
                    </svg>
                  ) : null}
                </button>

                {error ? (
                  <p role="alert" style={{ margin: 0, fontSize: 14, color: "#b3261e" }}>
                    {error}
                  </p>
                ) : null}
              </form>

              <p className="tzt-hero-card-note">
                <Lock size={14} strokeWidth={2.2} aria-hidden />
                We will never share your details. You can unsubscribe at any time.
              </p>

              {/*
                The questionnaire, offered in the first section.

                Mehak, on the 3 Aug standup, asked where the questionnaire was
                and then answered her own question: "it'd be on its own section
                like the last one... the last landing page it had the
                questionnaire button on the first section". So it gets both: a
                dedicated section further down, and this entry point in the hero
                for the visitor who arrived already decided.

                Kept visually subordinate to the guide request. Two equal primary
                actions in a hero is the classic way to convert less than one,
                and the guide is the lower-commitment ask that suits most of this
                traffic. A real Link, so it is middle-clickable and crawlable,
                with preload="intent" so the route is already fetching by the time
                the click lands.
              */}
              {questionnaireLive ? (
                <p className="tzt-hero-alt-path">
                  Ready to go further?{" "}
                  <Link
                    to="/questionnaire"
                    preload="intent"
                    data-cta="hero-questionnaire"
                    className="tzt-hero-alt-link"
                  >
                    Start the Will questionnaire
                  </Link>{" "}
                  <span>About 20 minutes. Saved as you go.</span>
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>

      <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Terms and Conditions</DialogTitle>
            <DialogDescription>
              How The Zahra Trust handles your request for the Islamic Will guide.
            </DialogDescription>
          </DialogHeader>
          <div
            style={{
              marginTop: 8,
              display: "grid",
              gap: 12,
              fontSize: 14,
              lineHeight: 1.65,
              color: T.ink,
              maxHeight: "60vh",
              overflowY: "auto",
            }}
          >
            <p style={{ margin: 0 }}>
              The Legacy of Zahra (sa) guide is published by The Zahra Trust as general information
              for the Shia community in the UK. It contains general information and example wording
              only. It is not legal advice and is not a substitute for tailored advice from a
              qualified solicitor in your jurisdiction.
            </p>
            <p style={{ margin: 0 }}>
              By submitting your details, you agree that The Zahra Trust may contact you by email
              about your request, and by telephone only if you gave us a number and asked us to.
              Your information is treated as confidential, stored securely, and will not be sold or
              shared with other organisations.
            </p>
            <p style={{ margin: 0 }}>
              You are under no requirement to leave a gift to The Zahra Trust in your Will. You may
              ask us at any time to stop contacting you or to delete your information by replying to
              any of our emails or writing to {LEGACY_EMAIL}.
            </p>
            <p style={{ margin: 0, color: T.slate }}>
              The Zahra Trust is a registered charity (England and Wales, number 1129501). Full
              details of how we handle your data are set out in our <PrivacyLink />.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/* ============================================================
   1b. THE NUMBERS

   The organisation's approved impact figures, counting up as they enter
   view. Placed directly under the solicitor strip, which is the first
   thing after the hero, because the question a legacy donor is holding
   at that moment is not "what do you do" but "are you big enough and
   long-lived enough for this to be worth doing". A figure that starts in
   2008 answers the second part on its own.

   Values come from IMPACT_STATS in src/config/contact.ts, so the same
   number cannot be updated here and go stale in the trust section.
   ============================================================ */
function StatCounter({ stat }: { stat: ImpactStat }) {
  const ref = useCountUp(stat.value, { decimals: stat.decimals ?? 0 });
  return (
    <div className="tzt-stat">
      {/*
        The figure is announced from the aria-label as a single finished
        string. Without it a screen reader would read the animating text node
        and could announce a partial number, and the prefix/suffix would be
        read as separate fragments.
      */}
      <p className="tzt-stat-figure" aria-label={`${stat.display} ${stat.label}`}>
        <span aria-hidden>
          {stat.prefix ?? ""}
          {/*
            The animated span holds the NUMBER ONLY. The suffix is a sibling, so
            it must not also appear in this element's initial content, or the
            pre-animation render reads "53M+M+" until the first frame replaces
            it. That is also what the server sends, so it is the version a
            visitor sees before hydration and the version a crawler indexes.
          */}
          <span ref={ref}>
            {stat.value.toLocaleString("en-GB", {
              minimumFractionDigits: stat.decimals ?? 0,
              maximumFractionDigits: stat.decimals ?? 0,
            })}
          </span>
          {stat.suffix}
        </span>
      </p>
      <p className="tzt-stat-label" aria-hidden>
        {stat.label}
      </p>
    </div>
  );
}

function StatsBand() {
  if (!impactClaimsApproved) return null;
  return (
    <section className="tzt-stats-band" aria-label="Our impact">
      <div className="tzt-wrap">
        <Reveal>
          <ul className="tzt-stats-grid tzt-plain-list">
            {IMPACT_STATS.map((stat) => (
              <li key={stat.label}>
                <StatCounter stat={stat} />
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          {/*
            Substantiation, next to the claim rather than in a footer. CAP 3.1
            and the Fundraising Code both require factual claims to be
            substantiable, and impact figures are the most commonly upheld
            complaint category against charity advertising. Naming the source
            beside the numbers is also what makes them persuasive.
          */}
          <p className="tzt-stats-note">
            Figures from The Zahra Trust&rsquo;s published accounts and programme reporting. Our
            annual accounts and trustees are on the public register.{" "}
            <a href={CHARITY_COMMISSION_URL} target="_blank" rel="noreferrer">
              Check our register entry
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   2. THE CHARITABLE THIRD

   New. The most common reason a person declines a legacy ask is
   believing they do not have enough to leave. The old page put that
   objection in FAQ item one, phrased as a question about the reader's
   wealth ("Do I need to be wealthy to leave a gift?"), which invites a
   self-disqualifying answer, and put it below the fold. Asserted early
   instead.
   ============================================================ */
function PermissionSection() {
  return (
    <section className="tzt-sec tzt-mint">
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="The charitable third"
          heading={
            <>
              You do not need wealth to leave a <span className="tzt-teal-word">legacy</span>.
            </>
          }
          intro="In Islamic inheritance your family's shares are fixed. Up to one third of your estate is yours to direct, and a charitable gift comes from that third. It is a share, not an amount, so it is set by your intention rather than the size of your estate."
          headingWidth="34ch"
        />

        <ul className="tzt-grid tzt-grid-2 tzt-plain-list" style={{ marginTop: 34 }}>
          <Reveal as="li">
            <div className="tzt-ncard">
              <div className="tzt-ncard-ic" aria-hidden>
                <ScrollText size={34} strokeWidth={1.7} />
              </div>
              <div className="tzt-ncard-body">
                <p className="tzt-ncard-n">One third is yours to direct</p>
                <p>
                  Your family&rsquo;s fixed shares are settled first. The remaining third is the
                  portion Islamic law leaves in your hands, for the people and causes you choose.
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal as="li">
            <div className="tzt-ncard">
              <div className="tzt-ncard-ic" aria-hidden>
                <Sprout size={34} strokeWidth={1.7} />
              </div>
              <div className="tzt-ncard-body">
                <p className="tzt-ncard-n">There is no minimum</p>
                <p>
                  A percentage of a modest estate is a complete act of sadaqah jariyah. What you
                  leave reflects your values, not your bank balance.
                </p>
              </div>
            </div>
          </Reveal>
        </ul>

        {/*
          The family objection, promoted out of the FAQ.

          "Will this take something from my children?" is THE objection in Islamic
          legacy giving, and it was sitting inside a closed accordion drawer at
          position thirteen. It belongs here, beside the wealth objection, because
          both are doing the same job: clearing a disqualifier before the reader
          has finished forming it. Answer them together and the reader arrives at
          the ask with nothing left to refuse on.
        */}
        <Reveal>
          <div className="tzt-family-panel">
            <div className="tzt-family-icon" aria-hidden>
              <HeartHandshake size={30} strokeWidth={1.8} />
            </div>
            <div>
              <h3 className="tzt-h3" style={{ fontSize: "1.22rem" }}>
                It does not come out of your children&rsquo;s share
              </h3>
              <p>
                The fixed shares set out in the Qur&rsquo;an belong to your family and are settled
                first. A charitable gift is drawn from the separate third that Islamic law leaves in
                your hands. You are not choosing between your family and your faith.
              </p>
              <p>
                How it works out in your own case depends on your circumstances, and your solicitor
                can advise on that. What is certain is that the two portions are distinct.
              </p>
            </div>
          </div>
        </Reveal>

        <p className="tzt-fineprint">
          This is general information about Islamic inheritance. It is not advice on your own
          estate. Your solicitor can advise on how these rules apply to your circumstances.
        </p>
      </div>
    </section>
  );
}

/* ============================================================
   THE COST OF DOING NOTHING

   New. The page never once said what happens if the reader closes the
   tab, and For Lebanon's need cards do exactly that job with
   beneficiary scale. The legacy equivalent is not beneficiary
   suffering, it is the reader's own family under intestacy.

   One structural rule governs this section, and it is why the two
   columns are side by side rather than stacked into separate blocks.

   Reminding somebody of mortality reliably strengthens legacy oriented
   behaviour, but only when a route to continuity is offered in the same
   moment. Raise mortality on its own and it triggers avoidance instead:
   the reader closes the tab and feels slightly worse about us. Loss and
   remedy therefore have to arrive in one eyeful, every time, and a
   layout that can be read one column at a time would break that. On
   narrow screens the "with a Will" column is ordered FIRST for the same
   reason.

   Compliance position matches the tax panel exactly, which is the
   pattern ARJ asked for: general information, stated in the third
   person, attributed to the government source, with a signpost to the
   reader's own solicitor.
   ============================================================ */
function WithWithoutWillSection() {
  const without = [
    "The law decides who inherits and in what shares, not you",
    "Those rules do not follow Islamic inheritance",
    "If no guardian is named, a court decides who raises children under 18",
    "Khums, kaffarah and outstanding obligations are left for others to work out",
  ];
  const withWill = [
    "Your family's shares recorded as your faith requires",
    "Guardians you have chosen, named",
    "Executors you trust, appointed",
    "Your religious dues written down and settled first",
  ];

  return (
    <section id="with-without" className="tzt-sec-lg" style={{ background: T.white }}>
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="Why it cannot wait indefinitely"
          heading={
            <>
              Someone decides all of this. It is either you, or the{" "}
              <span className="tzt-teal-word">law</span>.
            </>
          }
          intro="Roughly the same decisions get made either way. The only question is whether you make them."
          headingWidth="30ch"
        />

        <div className="tzt-compare" style={{ marginTop: 38 }}>
          {/* Ordered first on narrow screens. See the note above. */}
          <Reveal className="tzt-compare-with">
            <div className="tzt-compare-card is-with">
              <p className="tzt-compare-head">
                <CheckCircle size={20} strokeWidth={2.4} aria-hidden />
                With a Will
              </p>
              <ul>
                {withWill.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <button
                type="button"
                className="tzt-btn tzt-btn-berry"
                data-cta="compare-download-kit"
                onClick={() => scrollToSection("guide")}
              >
                Start with the guide
              </button>
            </div>
          </Reveal>

          <Reveal className="tzt-compare-without">
            <div className="tzt-compare-card is-without">
              <p className="tzt-compare-head">
                <XCircle size={20} strokeWidth={2.4} aria-hidden />
                Without a Will
              </p>
              <ul>
                {without.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="tzt-compare-source">
                The rules that apply when somebody dies without a Will are set out by the government
                at{" "}
                <a
                  href={GOV_LINKS.intestacy}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tzt-inline-link"
                >
                  Who inherits if someone dies without a Will on GOV.UK
                </a>
                .
              </p>
            </div>
          </Reveal>
        </div>

        <p className="tzt-fineprint">
          This is general information about the law in England and Wales, not advice about your own
          estate. Please speak to a qualified solicitor about your circumstances.
        </p>
      </div>
    </section>
  );
}

/* ============================================================
   3. MANIFESTO

   New, and the emotional centre of the page. This is the device that
   carries For Lebanon: a dark centred band stating why the
   organisation is doing this at all.

   It contains no narration and no citation, because
   hadithCitationApproved is false, so it works today rather than
   waiting on sign off. It also makes no specific historical claim that
   would need a scholar to verify.

   The berry band underneath is Block5Family's copy, which existed in
   the previous build but was never rendered. It answers the largest
   objection in Islamic legacy giving in one line.
   ============================================================ */
function ManifestoBand() {
  return (
    <>
      <section className="tzt-sec-lg tzt-manifesto">
        <div className="tzt-wrap">
          <Reveal>
            <Eyebrow centred>Why we carry her name</Eyebrow>
            <p>
              Sayyida Zahra (sa) is not remembered for what she kept. She is remembered for what she
              gave away, and for a name that{" "}
              <span className="tzt-amber-word">a thousand years has not spent</span>.
            </p>
            <p style={{ marginTop: "1.1em" }}>
              That is what a legacy is. Not a number in an account. What continues after you, in the
              lives of people you will never meet.
            </p>
            <p className="tzt-sig">Legacy of Zahra (sa), a programme of The Zahra Trust.</p>
          </Reveal>
        </div>
      </section>
      <div className="tzt-band">
        <p>You are not choosing between your family and your faith. You are honouring both.</p>
      </div>
    </>
  );
}

/* ============================================================
   4. WHY MAKE AN ISLAMIC WILL

   The pillar copy is the strongest writing on the page and is kept
   almost word for word. Previously it sat below a form, where paid
   traffic would not reach it, and its eyebrow ("Why Write an Islamic
   Will?") restated the heading it sat above instead of adding a second
   layer of meaning.
   ============================================================ */
function WhyWillSection() {
  const pillars = [
    {
      icon: <CheckCircle size={26} strokeWidth={1.9} aria-hidden />,
      t: "Your Duty Is Fulfilled",
      b: "You leave this world having met an obligation on every Muslim.",
    },
    {
      icon: <HeartHandshake size={26} strokeWidth={1.9} aria-hidden />,
      t: "Your Family at Peace",
      b: "Cared for as you intended, with no disputes, and guardians named for children under 18.",
    },
    {
      icon: <ClipboardCheck size={26} strokeWidth={1.9} aria-hidden />,
      t: "Your Account Is Cleared",
      b: "Your khums and religious dues settled first, so nothing is left uncertain for those who come after you.",
    },
    {
      icon: <Sprout size={26} strokeWidth={1.9} aria-hidden />,
      t: "A Lasting Impact",
      b: "By leaving a charitable gift in your Will, you can earn rewards that outlive you.",
    },
  ];

  return (
    <section id="why-will" className="tzt-sec-lg" style={{ background: T.white }}>
      <div className="tzt-wrap">
        {/*
          Relief is the spine of this page, and this is where it is stated.

          The pillar copy below was already the strongest writing in the project
          and it found the right emotional register by accident: "your account is
          cleared", "nothing left uncertain". That is relief, and relief is the
          correct lever, because the barrier to writing a Will is not scepticism,
          it is avoidance. Nobody needs convincing that a Will is a good idea.

          So the intro no longer promises information. It promises the feeling on
          the other side of the task, which is what the reader is actually buying.
          The H2 is unchanged because it matches what people search for.
        */}
        <SectionHead
          eyebrow="What a Will settles"
          heading="Why Make an Islamic Will?"
          intro="It is one afternoon's work, and then it is done. Four things stop being uncertain, for good."
        />
        <ul className="tzt-grid tzt-grid-4 tzt-plain-list" style={{ marginTop: 40 }}>
          {pillars.map((p, i) => (
            <Reveal as="li" key={p.t} style={{ height: "100%" }}>
              <div className="tzt-pillar">
                <div className="tzt-pillar-ic" style={{ position: "relative" }}>
                  {p.icon}
                  <span aria-hidden className="tzt-pillar-badge">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{p.t}</h3>
                <p>{p.b}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ============================================================
   5. WHERE YOUR LEGACY GOES

   Moved up from position nine, where it sat after the FAQ. Desire has
   to precede mechanics: a visitor reading example bequest wording
   before they have pictured a well or an orphan is being asked to do
   administrative work with no motivation attached.

   The "200+ families for decades" figure is gated behind
   impactClaimsApproved. The sentence reads correctly without it.
   ============================================================ */
function ImpactSection() {
  const callback = useContext(CallbackCtx);
  const tiles = [
    {
      t: "A Well That Keeps Giving",
      b: impactClaimsApproved
        ? "A share of your estate can fund a solar powered water well that serves 200+ families for decades. One Will. Lifetimes of clean water."
        : "A share of your estate can fund a solar powered water well that serves a whole community long after your lifetime. One Will. Lifetimes of clean water.",
      img: "impactWellBamyan" as const,
    },
    {
      t: "An Orphan Cared For",
      b: "Your estate gift keeps an orphan cared for year after year, with education, meals and care, long after your lifetime.",
      img: "impactOrphan" as const,
    },
    {
      t: "A Widow's Independence Restored",
      b: "Your bequest can fund vocational training for a widow, restoring her income and her dignity, year after year.",
      img: "impactWidowTraining" as const,
    },
    /*
     * Replaces "Relief That Arrives in Hours", which was wrong for this product.
     *
     * A gift received in twenty five years does not buy speed. That was emergency
     * appeal copy borrowed onto a perpetuity proposition, and a careful reader
     * notices the mismatch. Legacy impact means permanence, so the fourth tile is
     * now training, which is the most genuinely self perpetuating thing in the
     * programme: people who are taught go on to teach.
     */
    {
      t: "A Skill That Outlives the Teacher",
      b: "Training a midwife does not end with her. She delivers safely for decades and teaches the women who come after her, long after your lifetime.",
      img: "tztMidwifery" as const,
    },
  ];

  return (
    <section id="impact" className="tzt-sec-lg tzt-mint">
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="Where your legacy goes"
          heading={
            <>
              What a gift in your Will actually <span className="tzt-teal-word">does</span>.
            </>
          }
          intro="A legacy gift is not received for many years, so it goes to the things that keep working: water, care, training, and the ability to move fast."
          headingWidth="30ch"
        />

        {/*
          Video slot, gated by videoApproved.

          The organisation has evidence this format works: the creatives cut from
          the Muqib piece-to-camera content were reported as the best performing
          assets across nearly every market. Sixty seconds of a scholar or a named
          team member would outperform any static tile below, and not using the one
          format there is evidence for, on the highest value page, is the clearest
          gap left here.

          Not autoplayed, and captions are required rather than optional: this page
          is read by people in their sixties and seventies, often with sound off,
          and an uncaptioned video fails WCAG 1.2.2.
        */}
        {videoApproved && isResolved(LEGACY_VIDEO.src, LEGACY_VIDEO.poster) ? (
          <Reveal>
            <figure className="tzt-video">
              <video
                controls
                preload="metadata"
                poster={LEGACY_VIDEO.poster}
                playsInline
                data-cta="impact-video"
              >
                <source src={LEGACY_VIDEO.src} type="video/mp4" />
                {isResolved(LEGACY_VIDEO.captionsSrc) ? (
                  <track
                    kind="captions"
                    srcLang="en"
                    label="English"
                    src={LEGACY_VIDEO.captionsSrc}
                    default
                  />
                ) : null}
              </video>
              <figcaption>
                {LEGACY_VIDEO.speaker}
                {isResolved(LEGACY_VIDEO.durationLabel) ? ` · ${LEGACY_VIDEO.durationLabel}` : ""}
              </figcaption>
            </figure>
          </Reveal>
        ) : null}

        <ul className="tzt-grid tzt-grid-2 tzt-plain-list" style={{ marginTop: 40 }}>
          {tiles.map((t) => (
            <Reveal as="li" key={t.t} style={{ height: "100%" }}>
              <div className="tzt-tile">
                {/* Two-up on desktop inside a 1060px container, full width below
                    860px. Alt text comes from the manifest so there is one place
                    to correct a description. */}
                <Img
                  image={t.img}
                  className="tzt-tile-media"
                  sizes="(max-width: 860px) 100vw, 510px"
                />
                <span className="tzt-tile-scrim" aria-hidden />
                <div className="tzt-tile-body">
                  <h3>{t.t}</h3>
                  <p>{t.b}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        <div className="tzt-cta-row" style={{ marginTop: 34 }}>
          <button
            type="button"
            className="tzt-btn tzt-btn-berry"
            data-cta="impact-download-kit"
            onClick={() => scrollToSection("guide")}
          >
            Request the Islamic Will guide
          </button>
          <button
            type="button"
            className="tzt-btn tzt-btn-ghost"
            data-cta="impact-leave-gift"
            onClick={() => callback.open()}
          >
            Speak to our team about leaving a gift
          </button>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   6. HOW IT WORKS

   New, and it does two jobs.

   First it removes the largest source of friction on a legacy page:
   not knowing what happens next, and fearing it is complicated or that
   you will be pursued.

   Second, and this is the point, it turns the compliance requirement
   into the persuasive asset. ARJ's central objection was that the flow
   "channelled to a fundraiser whose interest is for the donor to leave
   something in their will", where a service like Macmillan's routes to
   an independent person. "Your own solicitor, acting only for you" is
   more trustworthy than "our team will help you", not less. Stated as
   step two of a visible path it reads as integrity; the same fact
   stated as a mid page disclaimer reads as a warning.
   ============================================================ */
function HowItWorksSection() {
  const steps = [
    {
      t: "Request the guide",
      b: exampleWordingAvailable
        ? "We email you the Islamic Will guide. It covers Shia inheritance rules, the charitable third, and example wording. Reading it commits you to nothing."
        : "We email you the Islamic Will guide. It covers Shia inheritance rules, the charitable third, and what to ask when you meet a solicitor. Reading it commits you to nothing.",
    },
    {
      t: "Take it to your own solicitor",
      b: "Your solicitor drafts your Will. They act only for you and on your instructions. The Zahra Trust does not draft Wills and does not give legal, tax or financial advice.",
    },
    {
      t: "Tell us, if you decide to",
      b: "If you choose to include The Zahra Trust, let us know so we can thank you properly and keep you updated. There is no requirement to tell us, and no requirement to include us at all.",
    },
  ];

  return (
    <section id="how" className="tzt-sec-lg" style={{ background: T.white }}>
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="How it works"
          heading={
            <>
              Three steps. Your solicitor holds the <span className="tzt-teal-word">pen</span>.
            </>
          }
          intro="Nothing is signed here and nothing is decided on this page. This is how a legacy gift is actually made."
          /*
           * Mehak asked on the 3 Aug standup for this heading to sit on one
           * line; at 26ch it broke after "holds the" and orphaned the word the
           * sentence turns on.
           *
           * In rem, not ch, because ch here resolves against the 16px wrapper
           * rather than the 42px heading (see SectionHead). 54rem is wide enough
           * for the full sentence at the desktop size and still narrower than
           * the 1060px wrap, so it wraps naturally on smaller screens instead of
           * being forced with nowrap, which would overflow a phone.
           */
          headingWidth="42ch"
        />

        <ol className="tzt-grid tzt-grid-3 tzt-plain-list" style={{ marginTop: 40 }}>
          {steps.map((s, i) => (
            <Reveal as="li" key={s.t} style={{ height: "100%" }}>
              <div className="tzt-step">
                <div className="tzt-step-no" aria-hidden>
                  {i + 1}
                </div>
                <h3>{s.t}</h3>
                <p>{s.b}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal>
          <p className="tzt-reassure">
            A Will is not fixed. You can change it at any time, and including a gift now does not
            lock you in.
          </p>
        </Reveal>

        {/*
          Independent advice, folded in as the detail behind step two.

          It was a section of its own, which meant a whole screen of what is
          substantively a disclaimer sitting between the reader and the ask. Every
          disclosure it made is intact; it is the same component, rendered
          embedded. Read here it is not a warning, it is the explanation of why
          step two says your solicitor holds the pen, which is the most
          reassuring fact on the page.
        */}
        <Reveal>
          <div className="tzt-advice-wrap">
            <IndependentAdviceSection embedded />
          </div>
        </Reveal>

        <Reveal>
          <div className="tzt-cta-row" style={{ marginTop: 30 }}>
            <button
              type="button"
              className="tzt-btn tzt-btn-berry"
              data-cta="how-download-kit"
              onClick={() => scrollToSection("guide")}
            >
              Start with the guide
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   6b. THE QUESTIONNAIRE

   Mehak, on the 3 Aug standup, looking at this page: "and where is the
   questionnaire?" It existed only as an unlinked route that redirected
   to the landing page, so the answer was nowhere.

   Placed immediately after "How it works" on purpose. That section has
   just told the reader step one is gathering their details and step two
   is their solicitor drafting the Will. The questionnaire IS step one,
   so this is the one place on the page where it needs no introduction:
   it is the tool for the thing the reader was just told to do.

   Deliberately NOT gated by willServiceApproved. That flag covers claims
   about an online Will writing service, and this section makes none: it
   promises a questionnaire that gathers answers, states plainly that it
   calculates nothing, and hands the reader to their own solicitor. It is
   gated by questionnaireLive instead. See src/config/flags.ts.
   ============================================================ */
function QuestionnaireSection() {
  if (!questionnaireLive) return null;

  /*
   * Honesty as the persuasive move.
   *
   * The instinct on a page like this is to undersell the effort ("takes two
   * minutes!"). That backfires here: someone who starts expecting two minutes
   * and meets a question about their paternal half-siblings abandons and does
   * not come back. Naming the real shape of the task up front, including that
   * it saves as you go and that nothing is sent until they submit, is what makes
   * starting feel safe rather than cheap.
   */
  const facts = [
    {
      icon: ClipboardCheck,
      t: "Everything in one place",
      b: "Your family, executors, guardians, assets and any bequests, gathered in the order a solicitor asks for them.",
    },
    {
      icon: ShieldCheck,
      t: "Saved as you go",
      b: "Your answers stay on your own device as you work. Nothing reaches us until you choose to submit, and you can leave and come back.",
    },
    {
      icon: ScrollText,
      t: "It does not calculate shares",
      b: "Inheritance shares are set according to the Imami Ja'fari school, by your own solicitor with your own scholarly guidance. This gathers facts, nothing more.",
    },
  ];

  return (
    /*
       White, not tinted, because .tzt-pillar is itself mint-soft: on a tinted
       section the cards would be the same colour as the ground behind them and
       stop reading as cards. This matches WhyWillSection, which uses the same
       pairing. The border above does the separation that a colour change would
       otherwise do, since "How it works" is also white.
    */
    <section
      id="questionnaire"
      className="tzt-sec-lg"
      style={{ background: T.white, borderTop: `1px solid ${T.line}` }}
    >
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="Step one, properly"
          heading={
            <>
              {/* teal, not amber. Amber #dbaf68 measures 2.03:1 on white and
                  needs 3:1 even at this size; it is the accent for dark
                  surfaces, which is where both other amber words on this page
                  sit. Every white section uses the teal word. */}
              Gather what your solicitor will <span className="tzt-teal-word">ask you for</span>.
            </>
          }
          intro="A guided questionnaire that walks through your family, your executors and your wishes, one question at a time. About twenty minutes, and you can stop whenever you like."
          headingWidth="36ch"
        />

        <ul className="tzt-grid tzt-grid-3 tzt-plain-list" style={{ marginTop: 40 }}>
          {facts.map(({ icon: Icon, t, b }) => (
            <Reveal as="li" key={t} style={{ height: "100%" }}>
              <div className="tzt-pillar">
                <div className="tzt-pillar-ic" aria-hidden>
                  <Icon size={24} strokeWidth={2.1} />
                </div>
                <h3>{t}</h3>
                <p>{b}</p>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal>
          <div className="tzt-cta-row" style={{ marginTop: 34 }}>
            {/*
              A real link, not a button with an onClick. The questionnaire is a
              separate route, so this has to be middle-clickable, openable in a
              new tab and visible to a crawler as a link. Router Link keeps the
              client-side transition.
            */}
            <Link
              to="/questionnaire"
              className="tzt-btn tzt-btn-berry"
              data-cta="questionnaire-start"
            >
              <ClipboardCheck size={18} strokeWidth={2} aria-hidden />
              Start the questionnaire
            </Link>
            <button
              type="button"
              className="tzt-btn tzt-btn-ghost"
              data-cta="questionnaire-guide-instead"
              onClick={() => scrollToSection("guide")}
            >
              Not yet, send me the guide
            </button>
          </div>
        </Reveal>

        {/*
          The same boundary line the rest of the page repeats, restated at the
          point of the biggest ask. Khalil singled this repetition out as the
          thing that keeps the boundary unmissable.
        */}
        <Reveal>
          <p className="tzt-reassure" style={{ marginTop: 26 }}>
            {/* "no requirement", not "no obligation": banned-copy.ts bans the
                latter alongside "free will" and "no cost" as a direct-response
                phrase ARJ ruled out, and the scanner caught it here. The
                sentence means the same thing and matches the wording already
                used in step three of "How it works". */}
            The Zahra Trust does not draft Wills and does not give legal, tax or religious advice.
            Your own solicitor prepares your Will, and there is no requirement to include The Zahra
            Trust in it.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   7. THE WILL SERVICE (gated in full by willServiceApproved)

   Heading, duration claim, legal validity claim, scholar review claim
   and every questionnaire CTA live inside this section.
   ============================================================ */
function WriteWillSection() {
  const callback = useContext(CallbackCtx);

  if (!willServiceApproved) return null;

  const included = [
    // The scholar review claim is gated by its OWN flag. It was previously
    // gated only by willServiceApproved, so approving the service before the
    // scholar review landed would have shipped an unapproved religious claim.
    ...(scholarReviewClaimApproved ? ["Reviewed by qualified Shia scholars"] : []),
    "Legally valid in England and Wales",
    "General information on khums and kaffarah",
    ...(exampleWordingAvailable ? ["Example wording you can pass to your solicitor"] : []),
  ];

  const covers = [
    {
      t: "Your Estate and Beneficiaries",
      b: "Who inherits, and what share, according to Islamic law.",
    },
    {
      t: "Your Charitable Portion",
      b: "The gifts and bequests from the one third available to you.",
    },
    {
      t: "Your Conversation With Our Team",
      b: exampleWordingAvailable
        ? "Our team can answer questions about The Zahra Trust and the programmes your gift would support, and can share example wording you can pass to your solicitor. For questions about your Will, your estate or your tax position, please speak to your own solicitor or adviser."
        : "Our team can answer questions about The Zahra Trust and the programmes your gift would support. For questions about your Will, your estate or your tax position, please speak to your own solicitor or adviser.",
    },
    {
      t: "Your Legacy Gift",
      b: "An optional bequest to The Zahra Trust as part of your sadaqah jariyah.",
    },
  ];

  return (
    <section id="write-will" className="tzt-sec-lg tzt-deep">
      <div className="tzt-wrap">
        <div className="tzt-split">
          <Reveal>
            <Eyebrow>How do I write a Shia Islamic Will?</Eyebrow>
            <h2 className="tzt-h2" style={{ color: T.onDark }}>
              An Islamic Will writing service, built for you.
            </h2>
            <div className="tzt-prose-light">
              <p>Most Islamic Will writing services are designed for a Sunni audience.</p>
              <p>
                The rules of inheritance, the structure of the charitable portion, and the specific
                obligations around kaffarah and outstanding religious dues differ within Shia fiqh.
              </p>
              <p style={{ fontWeight: 700, color: T.onDark }}>
                The Zahra Trust has developed an online Will writing service specifically for the
                Shia community in the UK.
              </p>
              <p>It is built around Shia jurisprudence.</p>
            </div>
          </Reveal>

          <Reveal>
            <div className="tzt-included-card">
              <span aria-hidden className="tzt-rule-amber" />
              <Eyebrow>What&rsquo;s included</Eyebrow>
              <h3 className="tzt-h3" style={{ fontSize: "1.3rem" }}>
                Everything you need, in one simple flow.
              </h3>
              <ul className="tzt-check-list">
                {included.map((item) => (
                  <li key={item}>
                    <CheckCircle
                      size={19}
                      strokeWidth={2.2}
                      color="var(--tzt-teal-deep)"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p style={{ margin: "16px 0 0", fontSize: 14, color: T.slate, lineHeight: 1.6 }}>
                Any wording shown is example wording only and is not legal advice. We always
                recommend you speak to your own solicitor before making or changing your Will.
              </p>
              <Link
                to="/questionnaire"
                preload="intent"
                data-cta="whats-included-begin-will"
                className="tzt-btn tzt-btn-berry"
                style={{ marginTop: 24 }}
              >
                Begin my Islamic Will
              </Link>
            </div>
          </Reveal>
        </div>

        <p className="tzt-kicker-light">The service covers</p>
        <ol className="tzt-grid tzt-grid-4 tzt-plain-list" style={{ marginTop: 24 }}>
          {covers.map((s, i) => (
            <Reveal as="li" key={s.t}>
              <div className="tzt-numdisc" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="tzt-h3" style={{ color: T.onDark, fontSize: "1.02rem" }}>
                {s.t}
              </h3>
              <p style={{ marginTop: 9, fontSize: 14.5, color: T.onDarkSoft, lineHeight: 1.6 }}>
                {s.b}
              </p>
            </Reveal>
          ))}
        </ol>

        <div className="tzt-cta-row" style={{ marginTop: 40 }}>
          <Link
            to="/questionnaire"
            preload="intent"
            data-cta="guided-write-will"
            className="tzt-btn tzt-btn-berry"
          >
            Write my Islamic Will
          </Link>
          <button
            type="button"
            className="tzt-btn tzt-btn-clear"
            data-cta="guided-leave-gift"
            onClick={() => callback.open()}
          >
            Speak to our team about leaving a gift
          </button>
        </div>

        <p className="tzt-fineprint tzt-fineprint-light">
          This service is suitable for estates based primarily in England and Wales. If your assets
          are based elsewhere, please speak to your own solicitor who specialises in Islamic Wills.
        </p>
      </div>
    </section>
  );
}

/* ============================================================
   8. LEAVING A GIFT: mechanics, example wording, tax
   ============================================================ */
function GiftSection() {
  const callback = useContext(CallbackCtx);
  /*
   * The gift quad, in reading order.
   *
   * The family legacy photograph leads, because this is the section about leaving
   * a gift in a Will and it is the only image in the pack that argues generational
   * continuity rather than immediate need. The other three carry the Zahra Trust
   * mark in the photograph itself, which does quiet trust work next to the example
   * wording and the charity number sitting immediately to the left of them.
   */
  const impactTiles = [
    "leavingAGiftFamilyLegacy",
    "tztBoyBoxWinter",
    "tztAidDelivery",
    "tztWorkerChildren",
  ] as const;

  return (
    <section id="gift" className="tzt-sec-lg" style={{ background: T.white }}>
      <div className="tzt-wrap">
        <div className="tzt-split tzt-split-wide">
          <Reveal>
            <Eyebrow>Leaving a gift</Eyebrow>
            <h2 className="tzt-h2">How do I leave a charitable donation in my Will?</h2>

            <div className="tzt-prose">
              <p style={{ fontWeight: 700 }}>
                Choosing to leave even a small portion of your estate to The Zahra Trust means your
                generosity keeps working long after your lifetime: orphans cared for, families fed,
                dignity restored.
              </p>
              <p>
                This reward reaches you as sadaqah jariyah for you and your Marhumeen, year after
                year.
              </p>
              <p>A gift in your Will takes effect only after your lifetime.</p>

              <ExampleWordingBlock />
              <ScholarAttribution />

              {/*
                The tax panel used to sit here and has moved to the FAQ, verbatim.

                It was the least emotionally useful and most legally exposed
                content on the page, sitting in the middle of the persuasion flow,
                and it stopped momentum dead for the large majority of readers
                whose estates will never touch the 36 per cent rate. It is not
                deleted, because for the minority it matters to it matters a lot.
                It is now one accordion row away, where somebody with that size of
                estate will go looking for it.
              */}
              <p className="tzt-tax-pointer">
                <span>
                  Charitable gifts are treated differently for inheritance tax.{" "}
                  <button
                    type="button"
                    className="tzt-inline-button"
                    data-cta="gift-tax-faq"
                    onClick={() => scrollToSection("faq")}
                  >
                    The tax position is set out in the questions below
                  </button>
                  , with a link to the HM Revenue and Customs guidance.
                </span>
              </p>

              <p style={{ fontSize: 15 }}>
                The Zahra Trust considers gifts of certain assets, such as shares or property, case
                by case. We cannot advise on whether such a gift is suitable for you. Please speak
                to your own solicitor or financial adviser.
              </p>
            </div>

            <div className="tzt-cta-row tzt-cta-row-start" style={{ marginTop: 32 }}>
              <button
                type="button"
                className="tzt-btn tzt-btn-berry"
                data-cta="gift-callback"
                onClick={() => callback.open()}
              >
                Speak to our team about leaving a gift
              </button>
              <button
                type="button"
                className="tzt-btn tzt-btn-ghost"
                data-cta="gift-download-kit"
                onClick={() => scrollToSection("guide")}
              >
                Request the Islamic Will guide
              </button>
            </div>
          </Reveal>

          <Reveal>
            <div className="tzt-photo-quad">
              {impactTiles.map((key) => (
                <div key={key}>
                  {/* Measured: 198px in the 1060px container, 176px at 966px,
                      and 45vw in the two-up below 900px. */}
                  <Img image={key} sizes="(max-width: 900px) 45vw, 200px" />
                  <span aria-hidden />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   THE INTENTION STEP

   The missing rung, and the single largest conversion defect on the
   page before this.

   The funnel is: paid click, guide request, guide read, solicitor
   conversation, Will written naming TZT, and twenty years later a gift
   received. The page had a mechanism for the first step and nothing
   between "give me your email for a PDF" and "email a stranger".

   A guide request is a soft lead. Most PDFs are never opened, and a
   download creates no obligation and leaves no trace. A recorded
   intention is worth orders of magnitude more, because pledge to
   realisation rates are high and a residuary share of an estate dwarfs
   any cash gift this organisation will take this year.

   This will barely move the headline conversion rate. It should move
   revenue more than everything else on the page combined, which is why
   its analytics event is separate from guide_request and must stay
   separate: the moment they share a KPI the intention data becomes
   unreadable.
   ============================================================ */
function IntentionSection() {
  return (
    <section id="intention" className="tzt-sec-lg tzt-deep">
      <div className="tzt-wrap">
        <div className="tzt-intention-grid">
          <Reveal>
            <Eyebrow>Tell us</Eyebrow>
            <h2 className="tzt-h2" style={{ color: T.onDark }}>
              Have you decided, or are you close?
            </h2>
            <div className="tzt-prose-light">
              <p>
                Most people who intend to leave a gift never tell the charity. There is no
                requirement to, and nothing changes if you do not.
              </p>
              <p>
                But if you tell us, two things become possible. We can thank you properly while you
                are here to be thanked, which matters more to us than it may sound. And we can keep
                you told about the work your gift would one day support, so it is not an abstraction
                sitting in a document.
              </p>
              <p style={{ fontWeight: 700, color: T.onDark }}>
                It is not binding, it is not a contract, and it does not change your Will. Only you
                and your solicitor can do that.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="tzt-intention-card">
              <LegacyIntentionForm formId="intention-section" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   9. TRUST

   New. A legacy gift may not be received for twenty or thirty years,
   and the donor will never see the outcome. That makes institutional
   permanence the reassurance that matters, not a promise.

   Every claim here is either verifiable through a link on this page or
   gated behind impactClaimsApproved. Nothing is asserted that a
   complaint could not be answered with a document.
   ============================================================ */
function TrustSection() {
  const items = [
    {
      icon: <Landmark size={26} strokeWidth={1.8} aria-hidden />,
      t: "A registered charity",
      b: "The Zahra Trust, charity number 1129501, registered in England and Wales.",
      link: { label: "Check our register entry", href: CHARITY_COMMISSION_URL },
    },
    // The ECOSOC status is a verifiable claim but has no year on file, so while
    // impactClaimsApproved is false this tile states something that is true by
    // virtue of registration instead of disappearing and leaving a gap.
    impactClaimsApproved
      ? {
          icon: <Globe2 size={26} strokeWidth={1.8} aria-hidden />,
          t: "Accountable internationally",
          b: "Holds consultative status with the United Nations Economic and Social Council.",
          link: undefined,
        }
      : {
          icon: <ShieldCheck size={26} strokeWidth={1.8} aria-hidden />,
          t: "Independently regulated",
          b: "Regulated by the Charity Commission for England and Wales, and bound by the Code of Fundraising Practice.",
          link: undefined,
        },
    /*
     * Governance rather than warmth.
     *
     * The previous four items were things any registered charity could print. A
     * legacy donor's actual worry is narrower and colder than "are you nice":
     * will you still exist, and is this handled properly by someone other than
     * the person who asked me. Trustees and filed accounts answer that, and both
     * are checkable on the register entry linked above, so nothing here is a
     * claim we would have to defend rather than evidence.
     */
    {
      icon: <Users size={26} strokeWidth={1.8} aria-hidden />,
      t: "Governed by trustees",
      b: "A board of trustees, named on the public register, with accounts filed every year. Not one person's decision.",
      link: { label: "See our trustees and accounts", href: CHARITY_COMMISSION_URL },
    },
    /*
     * The unasked question, answered.
     *
     * "What if the thing I care about does not exist in thirty years" is the
     * objection nobody voices and everybody has, and it is specific to legacy
     * giving: no other gift has to survive that long. Naming it and answering it
     * is worth more than another delivery claim.
     */
    {
      icon: <Compass size={26} strokeWidth={1.8} aria-hidden />,
      t: "It cannot be stranded",
      b: "A gift for our general charitable purposes goes to the greatest need when it arrives, so it cannot be lost if one programme has ended.",
      link: undefined,
    },
  ];

  return (
    <section id="trust" className="tzt-sec-lg tzt-mint">
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="Why trust us with this"
          heading={
            <>
              A gift in your Will has to outlast you. So does the{" "}
              <span className="tzt-teal-word">charity</span>.
            </>
          }
          intro="A legacy gift may not be received for twenty or thirty years. That makes who we are more important than anything we could promise you today."
          headingWidth="30ch"
        />

        <ul className="tzt-grid tzt-grid-4 tzt-plain-list" style={{ marginTop: 36 }}>
          {items.map((it) => (
            <Reveal as="li" key={it.t} style={{ height: "100%" }}>
              <div className="tzt-titem">
                <div className="tzt-titem-ic">{it.icon}</div>
                <h3>{it.t}</h3>
                <p>{it.b}</p>
                {it.link ? (
                  <a href={it.link.href} target="_blank" rel="noopener noreferrer">
                    {it.link.label}
                  </a>
                ) : null}
              </div>
            </Reveal>
          ))}
        </ul>

        {/*
          Two photographs supporting the two claims that are about delivery rather
          than governance: our own teams, and aid reaching a door. Both carry the
          Zahra Trust mark inside the photograph, which is why they belong in the
          trust section specifically. Everything else here is a governance claim
          that a photograph cannot evidence, so it is left as text.
        */}
        <Reveal>
          <ul className="tzt-trust-photos tzt-plain-list">
            <li>
              <Img image="tztWorkerChildren" sizes="(max-width: 760px) 100vw, 500px" />
            </li>
            <li>
              <Img image="tztAidDelivery" sizes="(max-width: 760px) 100vw, 500px" />
            </li>
          </ul>
        </Reveal>

        {/* Gated. A quote attributed to the TZT team has to be a real quote
            supplied by TZT, so the slot renders nothing until one is. */}
        {teamQuoteAvailable && TEAM_QUOTE ? (
          <Reveal>
            <blockquote className="tzt-quote">
              <p>&ldquo;{TEAM_QUOTE.quote}&rdquo;</p>
              <p className="tzt-who">{TEAM_QUOTE.attribution}</p>
            </blockquote>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}

/* ============================================================
   10. VOICES (gated by testimonialApproved)
   ============================================================ */
function VoicesSection() {
  if (!testimonialApproved) return null;

  // PLACEHOLDER. Khalil to supply the exact testimonial copy via Slack.
  // Donor attribution is initials only to protect identity.
  const t = {
    quote:
      "I always wanted my faith to guide how I provide for my family after I'm gone. Including The Zahra Trust in my Will meant I could protect my children's inheritance and still leave something that continues to help others for years to come. It gives me peace of mind knowing that this sadaqah jariyah will carry on long after me.",
    name: "K. T.",
  };

  return (
    <section className="tzt-sec-lg" style={{ background: T.white }}>
      <div className="tzt-wrap">
        <SectionHead
          eyebrow="Stories from your community"
          heading="Why one Zahra Trust donor decided to leave a gift in her Will."
          headingWidth="26ch"
        />
        <Reveal>
          <blockquote className="tzt-quote" style={{ maxWidth: 760 }}>
            <p>&ldquo;{t.quote}&rdquo;</p>
            <p className="tzt-who">{t.name}, Legacy of Zahra (sa) donor</p>
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   11. SPEAK TO OUR TEAM

   The contact person comes from src/config/contact.ts. Fatima Gulamali
   is away until 17 August 2026 and the launch now falls before that, so
   the page ships naming the cover contact. Swapping back is one line in
   that file.

   The scope sentence is load bearing: the team talks about TZT's work
   and programmes, and Will, estate and tax questions go to the donor's
   own solicitor. That is the boundary ARJ asked for.
   ============================================================ */
function NamedContactSection() {
  const [previewOverride, setPreviewOverride] = useState(false);
  const callback = useContext(CallbackCtx);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "contact") setPreviewOverride(true);
  }, []);

  if (!namedContactApproved && !previewOverride) return null;

  const contact = NAMED_CONTACT;
  const firstName = contact.name.split(" ")[0];

  return (
    <section id="speak-to-our-team" className="tzt-contact">
      <div className="tzt-wrap">
        <Reveal>
          <div className="tzt-contact-grid">
            {/*
              The portrait is a figure, not a link.

              It used to wrap a mailto:, which meant a photograph of a person was
              also an invisible mail trigger: no affordance, and a screen reader
              announced the whole portrait as "email Fatima about leaving a gift".
              The message button beside it is the affordance, so the image is now
              just an image and its alt text describes the person.
            */}
            <figure className="tzt-contact-figure">
              <span className="tzt-contact-portrait">
                {contact.portraitAvailable && contact.portrait ? (
                  <Img image={contact.portrait} sizes="(max-width: 860px) 150px, 180px" />
                ) : (
                  /*
                   * Monogram fallback, keyed to the contact record rather than to
                   * the page. If NAMED_CONTACT moves back to the cover contact,
                   * her face disappears with her name: one person's photograph
                   * above another person's name is a misrepresentation.
                   */
                  <Monogram name={contact.name} size={180} />
                )}
              </span>
            </figure>

            <div className="tzt-contact-body">
              <Eyebrow>Speak to our team</Eyebrow>
              <h2 className="tzt-h2">Questions About Our Work?</h2>

              <p className="tzt-contact-name">{contact.name}</p>
              <p className="tzt-contact-role">{contact.role}</p>

              <p className="tzt-contact-copy">
                {firstName} can tell you about our work and the programmes your gift would support.
                For questions about your Will, your estate or your tax position, please speak to
                your own solicitor or adviser.
              </p>

              {/*
                A callback, not a message.

                Changed on the 3 Aug standup. Mehak: "we are already doing the
                email, so instead of send Fatima a message we can say request a
                callback." Khalil: "we keep her email there, but the button would
                be a callback button, have Fatima call me."

                The label is Mehak's exact words, "request a callback", rather
                than Khalil's looser "have Fatima call me or something like
                that". It reads as an action the visitor is taking rather than an
                instruction they are giving a named stranger, which is the
                lower-commitment framing of the two.

                Every other route on this page already ends in an email, so a
                second email route adds nothing, while a voice call is the one
                thing a legacy conversation actually needs and the only thing
                that creates a Beacon task for her. Her email address stays
                directly below as the secondary route, which is what Khalil
                asked for.

                A bare mailto: remains a dead end on its own: nothing tracked, no
                expectation set, and on mobile it frequently opens nothing at all.
                It survives as the alternative because some people genuinely
                prefer their own mail client.
              */}
              <div className="tzt-contact-actions">
                <button
                  type="button"
                  className="tzt-btn tzt-btn-berry"
                  data-cta="contact-request-callback"
                  onClick={() => callback.open("callback")}
                >
                  <Phone size={18} strokeWidth={2} aria-hidden />
                  Request a Callback
                </button>
              </div>

              <p className="tzt-contact-alt">
                Or email{" "}
                <a
                  href={`mailto:${contact.email}`}
                  data-cta="contact-email"
                  className="tzt-email-link"
                >
                  {contact.email}
                </a>{" "}
                directly.
                <br />
                We will only telephone you if you ask us to.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   12. FAQ

   Fifteen undifferentiated questions was a wall. Grouped into four, a
   visitor can find their own objection, and finding your specific worry
   answered is what closes a high consideration decision.

   Two compliance fixes live in this data, not in the markup:

     - the "difference between an Islamic Will and a regular Will"
       answer contained "legally valid", which banned-copy.ts bans while
       willServiceApproved is false. It rendered on the live page and
       only logged to the dev console.
     - "Will leaving a gift affect what my family receives?" opened
       "Not meaningfully", which is a conclusion about the reader's own
       estate. It now describes the mechanism and stops there.
   ============================================================ */
type Faq = { q: string; a: string; href?: { label: string; url: string } };
type FaqGroup = { label: string; items: Faq[] };

function faqGroups(): FaqGroup[] {
  return [
    {
      label: "Leaving a gift",
      items: [
        {
          q: "Do I need to be wealthy to leave a gift?",
          a: "No. There is no minimum amount. Even one per cent of a modest estate is a meaningful act. A gift in your Will reflects your values, not your bank balance.",
        },
        {
          q: "Will leaving a gift affect what my family receives?",
          a: "Under Islamic inheritance law a charitable gift is drawn from a separate portion of the estate, up to one third, which is distinct from the fixed family shares set out in the Qur'an. How that works out in your own case depends on your circumstances. This is general information and is not tax or legal advice. Please speak to a qualified solicitor or tax adviser about your own position.",
        },
        {
          q: "Can I change my mind later?",
          a: "Yes. A Will is not fixed. It can be updated at any time. Including a gift now does not lock you in.",
        },
        {
          q: "Can I leave a gift to The Zahra Trust in my Will?",
          a: exampleWordingAvailable
            ? "Yes. You can leave a fixed sum, a specific item, a percentage of your estate, or the residue after other gifts have been made. Our team can share example wording you can pass to your solicitor, along with the registered charity number (1129501). This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will."
            : "Yes. You can leave a fixed sum, a specific item, a percentage of your estate, or the residue after other gifts have been made. Our team can share the registered charity number (1129501) with you. We always recommend you speak to your own solicitor before making or changing your Will.",
        },
        {
          q: "Can I include a waqf (endowment) in my Will?",
          a: "Yes. A waqf is a charitable endowment: assets held in perpetuity so that the income or benefit continues indefinitely. Our team can tell you about the causes a waqf would support. Please speak to your own solicitor about including a waqf in your Will.",
        },
      ],
    },
    {
      label: "Islamic Wills",
      items: [
        {
          q: "What is a Will?",
          a: "A Will is a legal document that sets out what should happen to your estate, your money, property, and possessions, after you pass away. It also lets you name guardians for your children, appoint executors you trust to carry out your wishes, and record any personal or charitable gifts. For a Muslim, it is also the place where you record your religious duties, such as outstanding prayers, fasts, khums, kaffarah, and any charitable bequests from your one third.",
        },
        {
          q: "What is the difference between an Islamic Will and a regular Will?",
          a: "A regular Will under English law lets you leave your estate to anyone you choose. An Islamic Will follows the Qur'an's rules of inheritance for your family's fixed shares, and uses the remaining one third for your personal bequests and charitable gifts. A solicitor can draft a Will that meets the requirements of English law and reflects those rules.",
        },
        {
          q: "Who can make a Will?",
          a: "Anyone aged 18 or over who is of sound mind can make a Will in England and Wales. You do not need to own a house, have savings, or be at a certain stage of life. If you have people you love, duties to settle, or an intention to leave sadaqah jariyah, you have reason to write a Will.",
        },
        {
          q: "Can I leave gifts to people who do not receive a fixed inheritance share?",
          a: "Yes. Under Islamic law, up to one third of your estate is yours to direct freely. You can use that portion to remember a friend, a carer, an adopted child, a grandchild, a neighbour, or anyone else who is not entitled to a fixed share of your inheritance. It is a way to honour relationships that the fixed shares alone do not cover.",
        },
        {
          q: "Is this Shia compliant?",
          a: scholarReviewClaimApproved
            ? "The Zahra Trust's legacy programme has been developed in line with Shia jurisprudence and reviewed by qualified scholars. If you have specific questions about how Islamic inheritance rules apply to your situation, please speak to a qualified scholar or your own solicitor."
            : "The Zahra Trust's legacy programme has been developed in line with Shia jurisprudence. We are not able to give rulings. If you have specific questions about how Islamic inheritance rules apply to your situation, please speak to a qualified scholar or your own solicitor.",
        },
      ],
    },
    {
      label: "Doing it in practice",
      items: [
        {
          q: "How do I actually do this?",
          a: willServiceApproved
            ? exampleWordingAvailable
              ? "There are two ways. Use the Islamic Will service on this page. Or, if you already have a Will, contact your own solicitor, give them the registered charity number (1129501) and the example wording on this page. This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will."
              : "There are two ways. Use the Islamic Will service on this page. Or, if you already have a Will, contact your own solicitor and give them the registered charity number (1129501). We always recommend you speak to your own solicitor before making or changing your Will."
            : exampleWordingAvailable
              ? "Contact your own solicitor, give them the registered charity number (1129501) and the example wording on this page. This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will."
              : "Contact your own solicitor and give them the registered charity number (1129501). We always recommend you speak to your own solicitor before making or changing your Will.",
        },
        {
          q: "I do not have a solicitor. Where do I start?",
          a: "You can find an independent, regulated solicitor through the Law Society of England and Wales or the Solicitors Regulation Authority. Your solicitor acts only for you and on your instructions. The Zahra Trust does not recommend any particular firm and does not receive any payment for referrals.",
        },
        {
          q: "Can a Will be updated after it is written?",
          a: "A Will is not fixed. It can be updated at any time, either by writing a new one or by adding a formal amendment called a codicil. Wills are commonly reviewed after major life events such as a marriage, a birth, a house move or a change in financial circumstances. Your solicitor can advise on when a review is appropriate for you.",
        },
        {
          // Relocated from the middle of the Gift section. Same words, better
          // place: momentum is preserved for the majority, and the minority who
          // need this find it exactly where they would look.
          q: "How are charitable gifts treated for inheritance tax?",
          a: "In England and Wales, gifts left in a Will to a registered charity are exempt from inheritance tax. Where 10 per cent or more of the net estate liable for inheritance tax is left to charity, a reduced inheritance tax rate of 36 per cent applies to the remainder of that taxable amount, in place of the standard 40 per cent rate. These rules are set by HM Revenue and Customs and apply in England and Wales. Further information is published by HM Revenue and Customs under “Leaving gifts to charity in your will” on GOV.UK. This is general information and is not tax or legal advice. Tax treatment depends on individual circumstances and can change. Please speak to a qualified solicitor or tax adviser about your own position.",
          href: { label: "Read the HMRC guidance on GOV.UK", url: GOV_LINKS.charityInWill },
        },
        ...(willServiceApproved
          ? [
              {
                q: "Why is my Islamic Will legally valid?",
                a: "The Islamic Will produced through our service is structured to meet the requirements of the Wills Act 1837 in England and Wales. At the same time, its structure follows Shia jurisprudence: your family's fixed inheritance shares are respected, and your charitable and personal bequests are drawn from the one third that Islamic law leaves in your hands.",
              },
            ]
          : []),
      ],
    },
    {
      label: "About The Zahra Trust",
      items: [
        {
          q: "What will you do with my details?",
          a: "We use them to send you the Islamic Will guide and to follow up about your request. We do not sell or share your details with other organisations. You can ask us to stop contacting you or to delete your information at any time by replying to any of our emails. Full details are in our privacy policy, linked in the footer of this page.",
        },
        {
          q: "Will somebody telephone me?",
          a: `No, unless you gave us a number and ticked the box asking us to. Otherwise we will reply by email. You can also write to us at ${LEGACY_EMAIL} at any time.`,
        },
        {
          q: "Who decides how my gift is spent?",
          a: "A gift left for our general charitable purposes is directed to where the need is greatest at the time it is received, which is usually many years after the Will is written. If you have a particular programme in mind, tell us and we will explain what is possible. Your solicitor drafts whatever wording you decide on.",
        },
        {
          // The objection nobody voices and everybody has. No other kind of gift
          // has to survive thirty years, so no other page has to answer this.
          q: "What if the programme I care about no longer exists?",
          a: "It is a fair question, and it is why most people leave their gift for our general charitable purposes rather than tying it to one project. A general gift goes to the greatest need at the time it arrives, so it cannot be stranded if a particular programme has ended. If there is something specific you have in mind, tell us and we will explain honestly what can and cannot be promised that far ahead.",
        },
        {
          q: "Is telling you my intention legally binding?",
          a: "No. Recording an intention with us changes nothing about your Will and commits you to nothing. It is not a contract and it is not enforceable. You can change your mind at any time without telling us, and you can ask us to delete the record at any time. Your Will is only ever changed by you and your solicitor.",
        },
      ],
    },
  ];
}

function FaqItem({ item, defaultOpen }: { item: Faq; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const buttonId = useId();

  return (
    <li className="tzt-faq-item" data-open={open || undefined}>
      <button
        type="button"
        id={buttonId}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          // Which question somebody opens is the cheapest voice-of-customer
          // signal on the site, and it tells you which objection to promote out
          // of the accordion next.
          if (!open) track("faq_open", { question: item.q });
          setOpen((v) => !v);
        }}
      >
        <span>{item.q}</span>
        <span aria-hidden className="tzt-faq-mark">
          +
        </span>
      </button>
      {/* Open and closed state, including hiding the panel from assistive
          technology when closed, is entirely CSS driven off data-open on the
          list item. See .tzt-faq-panel in legacy-page.css. */}
      {/*
        Three elements, each with one job, because collapsing a grid row to zero
        only works if the direct grid child has no intrinsic height of its own:
          panel = the grid that animates 0fr to 1fr
          clip  = the overflow boundary, no padding, so it can reach zero height
          body  = the padding and type
        Putting the padding on the clip element leaves the row stuck at the
        padding height when closed.
      */}
      <div id={panelId} role="region" aria-labelledby={buttonId} className="tzt-faq-panel">
        <div className="tzt-faq-clip">
          <div className="tzt-faq-body">
            {item.a}
            {item.href ? (
              <>
                {" "}
                <a
                  href={item.href.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tzt-inline-link"
                >
                  {item.href.label}
                </a>
                .
              </>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}

function FAQSection() {
  const groups = faqGroups();
  return (
    <section id="faq" className="tzt-sec-lg tzt-mint">
      <div className="tzt-wrap tzt-wrap-narrow">
        <SectionHead
          eyebrow="Questions"
          heading="Questions and practical details"
          intro="Grouped so you can find the one that is actually on your mind."
        />
        <div style={{ marginTop: 36, display: "grid", gap: 32 }}>
          {groups.map((group, gi) => (
            <div key={group.label}>
              <h3 className="tzt-faq-group">{group.label}</h3>
              <ul className="tzt-faq-list">
                {group.items.map((item, i) => (
                  <FaqItem key={item.q} item={item} defaultOpen={gi === 0 && i === 0} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   13. CLOSING CALL TO ACTION

   Replaces a duplicate of the three card block that already appeared
   near the top of the page, built from the same function with the same
   copy. Repeating an identical choice does not add conviction; it adds
   doubt about whether something was missed. One band, one primary
   action.
   ============================================================ */
function ClosingCTASection() {
  const callback = useContext(CallbackCtx);
  return (
    <section id="closing-cta" className="tzt-sec-lg tzt-closing">
      <div aria-hidden className="tzt-closing-bg">
        {/* Children beside a Zahra Trust Ramadan parcel, at 28% opacity under a
            radial scrim. Decorative: the band carries its message in text. */}
        <Img image="tztSyriaRamadan" alt="" sizes="100vw" />
        <span />
      </div>
      <div className="tzt-wrap" style={{ position: "relative", textAlign: "center" }}>
        <Reveal>
          <Eyebrow centred>Begin</Eyebrow>
          <h2 className="tzt-h2" style={{ color: T.onDark, maxWidth: "24ch", margin: "0 auto" }}>
            Write the Will you have been meaning to write.
          </h2>
          <p className="tzt-lead tzt-sec-intro" style={{ color: T.onDarkMint }}>
            Start with the guide. It takes a minute to request, it commits you to nothing, and it is
            the thing you will take to your solicitor.
          </p>
          <div className="tzt-cta-row" style={{ marginTop: 30 }}>
            <button
              type="button"
              className="tzt-btn tzt-btn-berry"
              data-cta="closing-download-kit"
              onClick={() => scrollToSection("guide")}
            >
              Request the Islamic Will guide
            </button>
            <button
              type="button"
              className="tzt-btn tzt-btn-clear"
              data-cta="closing-leave-gift"
              onClick={() => callback.open()}
            >
              Speak to our team about leaving a gift
            </button>
          </div>
          {willServiceApproved ? (
            <p style={{ marginTop: 22 }}>
              <Link
                to="/questionnaire"
                preload="intent"
                data-cta="closing-write-will"
                style={{ color: T.amber, fontWeight: 700, textDecoration: "underline" }}
              >
                Or begin your Islamic Will online
              </Link>
            </p>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   14. FOOTER
   ============================================================ */
function SiteFooter() {
  const columns: Array<{ heading: string; links: Array<{ label: string; href: string }> }> = [
    {
      heading: "Our Work",
      links: [
        { label: "Where Most Needed", href: "https://zahratrust.com/where-most-needed/" },
        { label: "Orphan Sponsorship", href: "https://zahratrust.com/orphans/" },
        { label: "Clean Water", href: "https://zahratrust.com/water/" },
        { label: "Emergency Aid", href: "https://zahratrust.com/emergency-aid/" },
        { label: "Widows & Families", href: "https://zahratrust.com/widows/" },
      ],
    },
    {
      heading: "Give",
      links: [
        { label: "Donate", href: "https://zahratrust.com/donate/" },
        { label: "Khums", href: "https://zahratrust.com/khums/" },
        { label: "Zakat", href: "https://zahratrust.com/zakat/" },
        { label: "Sadaqah", href: "https://zahratrust.com/sadaqah/" },
        { label: "Jummah Giving", href: "https://zahratrust.com/friday-giving/" },
      ],
    },
    {
      heading: "About",
      links: [
        { label: "About Us", href: "https://zahratrust.com/about-us/" },
        { label: "Contact", href: "https://zahratrust.com/contact-us/" },
        { label: "News & Blog", href: "https://zahratrust.com/news/" },
        { label: "Legacy of Zahra (sa)", href: "/" },
        { label: "zahratrust.com", href: "https://zahratrust.com" },
      ],
    },
    {
      heading: "Policies",
      links: [
        { label: "Privacy Policy", href: PRIVACY_POLICY_URL },
        { label: "Cookie Policy", href: "https://zahratrust.com/cookie-policy/" },
        { label: "Safeguarding", href: "https://zahratrust.com/safeguarding/" },
        { label: "Terms & Conditions", href: "https://zahratrust.com/terms-and-conditions/" },
        { label: "Charity Commission (1129501)", href: CHARITY_COMMISSION_URL },
      ],
    },
  ];

  const socials = [
    { label: "Facebook", href: "https://www.facebook.com/thezahratrust" },
    { label: "Instagram", href: "https://www.instagram.com/thezahratrust" },
    { label: "YouTube", href: "https://www.youtube.com/@thezahratrust" },
    { label: "Twitter", href: "https://twitter.com/thezahratrust" },
  ];

  return (
    <footer className="tzt-footer">
      <div className="tzt-wrap">
        <div className="tzt-footer-grid">
          <div className="tzt-footer-brand">
            <span className="tzt-logo-box tzt-logo-box-footer">
              <Img image="zahraTrustLogo" sizes="150px" />
            </span>

            {/* The pence-in-the-pound figure reads from PENCE_IN_POUND so it
                cannot disagree with the statistics band. It previously said
                "91% of every pound", which the approved figures corrected to
                90.5p. */}
            <p>
              The Zahra Trust is a registered charity in England and Wales, charity number 1129501.
              We deliver aid to orphans, widows and families in need
              {impactClaimsApproved
                ? `, with ${PENCE_IN_POUND} of every £1 funding charitable programmes`
                : ""}
              .
            </p>
            {impactClaimsApproved ? (
              <p>Holds ECOSOC consultative status with the United Nations.</p>
            ) : null}

            <FooterEntityDetails />

            <p>
              <a href="https://zahratrust.com/contact-us/" style={{ fontWeight: 700 }}>
                Get in touch &rarr;
              </a>
            </p>

            <div className="tzt-footer-chips">
              <a
                href="https://apps.apple.com/gb/app/the-zahra-trust/id1608380682"
                target="_blank"
                rel="noopener noreferrer"
              >
                App Store
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.elintminds.zahra&hl=en"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Play
              </a>
            </div>

            <div className="tzt-footer-social">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.heading} aria-labelledby={`foot-${col.heading.replace(/\s+/g, "-")}`}>
              <h2 id={`foot-${col.heading.replace(/\s+/g, "-")}`} className="tzt-footer-head">
                {col.heading}
              </h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="tzt-footer-base">
          <span>
            &copy; The Zahra Trust. Registered charity in England and Wales, number 1129501.
          </span>
          <span>Legacy of Zahra (sa), a programme of The Zahra Trust.</span>
        </div>
      </div>
    </footer>
  );
}
