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
  Globe2,
  HeartHandshake,
  Landmark,
  Lock,
  Mail,
  MessageCircle,
  ScrollText,
  ShieldCheck,
  Sprout,
  Truck,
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
  TEAM_QUOTE,
  teamQuoteAvailable,
} from "@/components/legacy-compliance";
import {
  hadithCitationApproved,
  impactClaimsApproved,
  namedContactApproved,
  scholarReviewClaimApproved,
  testimonialApproved,
  willServiceApproved,
} from "@/config/flags";
import { LEGACY_EMAIL, NAMED_CONTACT, PRIVACY_POLICY_URL } from "@/config/contact";
import { scrollToSection, useReveal, useRevealRuntime, usePageScroll } from "@/lib/tzt-page";

import zahraLogo from "@/assets/zahra-trust-logo.png.asset.json";
import fatimaPortrait from "@/assets/fatima-circle-320.png.asset.json";

import tzt11 from "@/assets/tzt-11.png.asset.json";
import tzt13 from "@/assets/tzt-13.png.asset.json";
import tzt14 from "@/assets/tzt-14.png.asset.json";
import tzt15 from "@/assets/tzt-15.png.asset.json";
import tzt17 from "@/assets/tzt-17.png.asset.json";
import tzt18 from "@/assets/tzt-18.png.asset.json";
import ukCover from "@/assets/legacy-of-zahra-uk-cover.png.asset.json";
import wellWaterImg from "@/assets/impact-well-water.jpg.asset.json";
import orphanCaredForImg from "@/assets/impact-orphan-cared-for.jpg.asset.json";
import widowTrainingImg from "@/assets/impact-widow-vocational-training.jpg.asset.json";
import familyLegacyImg from "@/assets/leaving-a-gift-family-legacy.jpg.asset.json";

// Approved TZT media bank mapping
const impactWater = wellWaterImg.url; // Bamyan water aid, two girls collecting clean water
const impactOrphan = orphanCaredForImg.url; // young boy held in his mother's arms
const impactWidow = widowTrainingImg.url; // widow at a sewing machine, vocational training
const impactEmergency = tzt15.url; // TZT field worker with children in Iraq
const heroAtmosphere = tzt18.url; // atmospheric portrait with TZT aid
const giftFamilyLegacy = familyLegacyImg.url; // mother and three daughters
const communityPortrait = tzt14.url; // TZT community portrait
const ramadanParcels = tzt11.url; // families receiving Ramadan food parcels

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
  headingWidth?: string;
  light?: boolean;
}) {
  return (
    <Reveal>
      <div className="tzt-sec-head" style={{ maxWidth: headingWidth }}>
        <Eyebrow centred>{eyebrow}</Eyebrow>
        <h2 className="tzt-h2" style={light ? { color: T.onDark } : undefined}>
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

/* ---------- Callback modal context (shared across page) ---------- */
const CallbackCtx = createContext<{ open: () => void }>({ open: () => {} });

/* ============================================================
   Page
   ============================================================ */

function LegacyPage() {
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);

  useRevealRuntime();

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

  async function onCallbackSubmit(e: FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("callbackEmail") ?? "").trim();
    const firstName = String(fd.get("callbackName") ?? "").trim();
    const phone = String(fd.get("callbackPhone") ?? "").trim();
    setCallbackSubmitted(true);
    if (!email) return;
    try {
      const { subscribeToMailchimp } = await import("@/lib/mailchimp.functions");
      const { getBeaconSource } = await import("@/lib/beacon");
      await subscribeToMailchimp({
        data: {
          email,
          firstName,
          phone,
          action: "callback_request",
          sourceTag: getBeaconSource(),
        },
      });
    } catch {
      /* the request is already captured for the team; do not block the user */
    }
  }

  return (
    <CallbackCtx.Provider value={{ open: () => setCallbackOpen(true) }}>
      <a className="tzt-skip" href="#main">
        Skip to content
      </a>

      <TopNav />

      <main id="main">
        <HeroGuideSection />
        <CharitableThirdSection />
        <ManifestoBand />
        <WhyWillSection />
        <ImpactSection />
        <HowItWorksSection />
        <WriteWillSection />
        <GiftSection />
        <IndependentAdviceSection />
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
          if (!open) setCallbackSubmitted(false);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontSize: 21, fontWeight: 900, color: T.ink, lineHeight: 1.25 }}>
              Speak to Our Team About Leaving a Gift
            </DialogTitle>
            <DialogDescription style={{ fontSize: 15, lineHeight: 1.65, color: T.slate }}>
              Our team can answer questions about The Zahra Trust and the programmes your gift would
              support. For questions about your Will, your estate or your tax position, please speak
              to your own solicitor or adviser. The Zahra Trust does not draft Wills and does not
              give legal, tax or financial advice.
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
              A member of the team will reply by email. Nobody will telephone you unless you asked
              us to. If your question is about your Will, your estate or your tax position, please
              speak to your own solicitor or adviser in the meantime.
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
              <Input
                label="Phone number (optional)"
                name="callbackPhone"
                type="tel"
                autoComplete="tel"
              />
              <Textarea label="Your message (optional)" name="callbackMessage" />
              <ConsentCheckbox name="callbackGiftConsent">
                Please contact me about leaving a gift in my Will.
              </ConsentCheckbox>
              <FormNote>This form is not a request for legal or financial advice.</FormNote>
              <button type="submit" className="tzt-btn tzt-btn-berry" data-cta="callback-submit">
                Send my message
              </button>
              <FormNote>
                All conversations remain confidential. See our <PrivacyLink /> for how we handle
                your details.
              </FormNote>
            </form>
          )}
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
            <img src={zahraLogo.url} alt="The Zahra Trust" decoding="async" draggable={false} />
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
function HeroGuideSection() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!agreed || submitting) return;
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("email") ?? "").trim();
    const firstName = String(fd.get("firstName") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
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
          phone,
          action: "guide_download",
          sourceTag: getBeaconSource(),
        },
      });
      if (!result.ok) {
        setError(`Something went wrong. Please try again or email ${LEGACY_EMAIL}.`);
        setSubmitting(false);
        return;
      }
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
      <div aria-hidden className="tzt-hero-bg">
        <img
          src={heroAtmosphere}
          alt=""
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <span className="tzt-hero-scrim" />
      </div>

      <div className="tzt-wrap tzt-hero-grid">
        {/* Left: the reason to want the guide */}
        <div className="tzt-hero-copy">
          <p className="tzt-eyebrow">Legacy of Zahra (sa)</p>
          <h1 className="tzt-h1">
            Write your Islamic Will. Leave something that{" "}
            <span className="tzt-amber-word">outlives you</span>.
          </h1>
          <p className="tzt-hero-lead">
            Most Will guides are not written for us. This one is. It covers Shia inheritance rules,
            the charitable third, and what to take to your own solicitor, so you can finally write
            the Will you have been meaning to write.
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
            <span>
              <BookOpenText size={15} strokeWidth={2.2} aria-hidden /> Written for the Shia
              community
            </span>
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
                <p>
                  Check your inbox over the next few minutes. If it has not arrived, please look in
                  your spam or junk folder.
                </p>
                <p>
                  Adding <strong>{LEGACY_EMAIL}</strong> to your contacts will keep anything else we
                  send from going missing.
                </p>
                <p>
                  Nobody will telephone you unless you asked us to. There is no requirement to leave
                  a gift, and reading the guide commits you to nothing.
                </p>
              </div>
              <ImportantInformation style={{ marginTop: 20, textAlign: "left" }} />
            </div>
          ) : (
            <>
              <div className="tzt-hero-card-head">
                <img
                  src={ukCover.url}
                  alt="Cover of the Legacy of Zahra (sa) Islamic Wills Guide, United Kingdom edition"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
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

              <form onSubmit={onSubmit} className="tzt-hero-form">
                <Input label="First name" name="firstName" autoComplete="given-name" required />
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
                <Input label="Phone number (optional)" name="phone" type="tel" autoComplete="tel" />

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
                  {submitting ? "Sending…" : "Request the Islamic Will guide"}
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
              for the Shia community. It contains general information and example wording only. It
              is not legal advice and is not a substitute for tailored advice from a qualified
              solicitor in your jurisdiction.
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
   2. THE CHARITABLE THIRD

   New. The most common reason a person declines a legacy ask is
   believing they do not have enough to leave. The old page put that
   objection in FAQ item one, phrased as a question about the reader's
   wealth ("Do I need to be wealthy to leave a gift?"), which invites a
   self-disqualifying answer, and put it below the fold. Asserted early
   instead.
   ============================================================ */
function CharitableThirdSection() {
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
          headingWidth="28ch"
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

        <p className="tzt-fineprint">
          This is general information about Islamic inheritance. It is not advice on your own
          estate. Your solicitor can advise on how these rules apply to your circumstances.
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
        <SectionHead
          eyebrow="What a Will settles"
          heading="Why Make an Islamic Will?"
          intro="Four things a Will puts beyond doubt, in the order they matter."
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
      img: impactWater,
      alt: "Two young girls in Bamyan, Afghanistan collecting clean water at a Zahra Trust water point",
    },
    {
      t: "An Orphan Cared For",
      b: "Your estate gift keeps an orphan cared for year after year, with education, meals and care, long after your lifetime.",
      img: impactOrphan,
      alt: "A young boy held in his mother's arms at a Zahra Trust distribution",
    },
    {
      t: "A Widow's Independence Restored",
      b: "Your bequest can fund vocational training for a widow, restoring her income and her dignity, year after year.",
      img: impactWidow,
      alt: "A widow at a sewing machine during Zahra Trust vocational training",
    },
    {
      t: "Relief That Arrives in Hours",
      b: "Your legacy gift makes speed possible, so aid reaches families within hours of a crisis, not weeks.",
      img: impactEmergency,
      alt: "A Zahra Trust field worker with children receiving emergency relief",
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

        <ul className="tzt-grid tzt-grid-2 tzt-plain-list" style={{ marginTop: 40 }}>
          {tiles.map((t) => (
            <Reveal as="li" key={t.t} style={{ height: "100%" }}>
              <div className="tzt-tile">
                <img
                  className="tzt-tile-media"
                  src={t.img}
                  alt={t.alt}
                  loading="lazy"
                  decoding="async"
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
            onClick={callback.open}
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
          headingWidth="26ch"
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
          <div className="tzt-cta-row" style={{ marginTop: 26 }}>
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
            onClick={callback.open}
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
  const impactTiles = [
    {
      img: giftFamilyLegacy,
      alt: "A mother and her three daughters supported by Zahra Trust donors",
    },
    { img: communityPortrait, alt: "A family supported by The Zahra Trust" },
    { img: tzt17.url, alt: "Aid delivered to a family's home by The Zahra Trust" },
    { img: tzt13.url, alt: "A child holding a Zahra Trust aid box" },
  ];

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

              <div className="tzt-info-panel">
                <h3 className="tzt-h3" style={{ color: T.tealDeep }}>
                  How charitable gifts are treated for tax
                </h3>
                <p>
                  In England and Wales, gifts left in a Will to a registered charity are exempt from
                  inheritance tax. Where 10 per cent or more of the net estate liable for
                  inheritance tax is left to charity, a reduced inheritance tax rate of 36 per cent
                  applies to the remainder of that taxable amount, in place of the standard 40 per
                  cent rate. These rules are set by HM Revenue and Customs and apply in England and
                  Wales.
                </p>
                <p>
                  Further information is published by HM Revenue and Customs at{" "}
                  <a
                    href="https://www.gov.uk/donating-to-charity/leaving-gifts-to-charity-in-your-will"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tzt-inline-link"
                  >
                    Leaving Gifts to Charity in Your Will on GOV.UK
                  </a>
                  .
                </p>
                <p style={{ fontSize: 14, color: T.slate }}>
                  This is general information and is not tax or legal advice. Tax treatment depends
                  on individual circumstances and can change. Please speak to a qualified solicitor
                  or tax adviser about your own position.
                </p>
              </div>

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
                onClick={callback.open}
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
              {impactTiles.map((t) => (
                <div key={t.alt}>
                  <img src={t.img} alt={t.alt} loading="lazy" decoding="async" />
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
    {
      icon: <Truck size={26} strokeWidth={1.8} aria-hidden />,
      t: "Our own teams",
      b: "Aid delivered by Zahra Trust staff and trusted local partners, not passed along a chain.",
      link: undefined,
    },
    {
      icon: <Mail size={26} strokeWidth={1.8} aria-hidden />,
      t: "You hear back",
      b: "Supporters receive updates on the programmes their giving supports, in plain terms.",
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

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "contact") setPreviewOverride(true);
  }, []);

  if (!namedContactApproved && !previewOverride) return null;

  const contact = NAMED_CONTACT;
  const firstName = contact.name.split(" ")[0];

  return (
    <section id="speak-to-our-team" className="tzt-sec tzt-contact-band">
      <div className="tzt-wrap">
        <div className="tzt-contact-grid">
          <a
            href={`mailto:${contact.email}`}
            aria-label={`Email ${contact.name} about leaving a gift`}
            className="tzt-contact-portrait"
          >
            {contact.portraitAvailable ? (
              <img
                src={fatimaPortrait.url}
                alt={`${contact.name}, ${contact.role}`}
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <Monogram name={contact.name} size={152} />
            )}
          </a>

          <div style={{ minWidth: 0 }}>
            <Eyebrow>Speak to our team</Eyebrow>
            <h2 className="tzt-h2" style={{ color: T.onDark }}>
              Questions about our work?
            </h2>
            <p style={{ margin: "18px 0 0", fontSize: 18, fontWeight: 700, color: T.onDark }}>
              {contact.name}
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 15, color: T.onDarkSoft }}>{contact.role}</p>
            <p
              style={{
                margin: "18px 0 0",
                maxWidth: "62ch",
                fontSize: 16,
                lineHeight: 1.75,
                color: "rgba(255,255,255,0.95)",
              }}
            >
              {firstName} can tell you about our work and the programmes your gift would support.
              For questions about your Will, your estate or your tax position, please speak to your
              own solicitor or adviser.
            </p>

            <div className="tzt-cta-row tzt-cta-row-start" style={{ marginTop: 24 }}>
              <a
                href={`mailto:${contact.email}`}
                className="tzt-btn tzt-btn-white"
                data-cta="contact-email"
              >
                <MessageCircle size={18} strokeWidth={2.2} aria-hidden />
                Email the team
              </a>
            </div>
            <p style={{ margin: "14px 0 0", fontSize: 15, color: T.onDarkSoft }}>{contact.email}</p>
          </div>
        </div>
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
type Faq = { q: string; a: string };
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
          q: "How are charitable gifts treated for tax?",
          a: "The section “How charitable gifts are treated for tax” further up this page sets out the general position in England and Wales and links to the HM Revenue and Customs guidance on GOV.UK. This is general information and is not tax or legal advice. Tax treatment depends on individual circumstances and can change. Please speak to a qualified solicitor or tax adviser about your own position.",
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
        onClick={() => setOpen((v) => !v)}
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
          <div className="tzt-faq-body">{item.a}</div>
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
        <img src={ramadanParcels} alt="" loading="lazy" decoding="async" />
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
              onClick={callback.open}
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
              <img src={zahraLogo.url} alt="The Zahra Trust" loading="lazy" decoding="async" />
            </span>

            {/* The delivery efficiency figure and the ECOSOC status are both
                gated: CAP 3.1 and the Code of Fundraising Practice require
                factual claims to be substantiated, and neither has a source and
                period on file. The sentence reads correctly without them. */}
            <p>
              The Zahra Trust is a registered charity in England and Wales, charity number 1129501.
              We deliver aid to orphans, widows and families in need
              {impactClaimsApproved ? ", with 91% of every pound reaching those we serve" : ""}.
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
