import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  BookOpenCheck,
  BookOpenText,
  CheckCircle,
  ClipboardCheck,
  HeartHandshake,
  Sprout,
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
} from "@/components/legacy-compliance";
import {
  hadithCitationApproved,
  namedContactApproved,
  scholarReviewClaimApproved,
  testimonialApproved,
  willServiceApproved,
} from "@/config/flags";

import zahraLogo from "@/assets/zahra-trust-logo.png.asset.json";
import fatimaPortrait from "@/assets/fatima-circle-320.png.asset.json";

import tzt10 from "@/assets/tzt-10.png.asset.json";
import tzt11 from "@/assets/tzt-11.png.asset.json";
import tzt12 from "@/assets/tzt-12.png.asset.json";
import tzt13 from "@/assets/tzt-13.png.asset.json";
import tzt14 from "@/assets/tzt-14.png.asset.json";
import tzt15 from "@/assets/tzt-15.png.asset.json";
import tzt16 from "@/assets/tzt-16.png.asset.json";
import tzt17 from "@/assets/tzt-17.png.asset.json";
import tzt18 from "@/assets/tzt-18.png.asset.json";
import ukCover from "@/assets/legacy-of-zahra-uk-cover.png.asset.json";
import wellWaterImg from "@/assets/impact-well-water.jpg.asset.json";
import orphanCaredForImg from "@/assets/impact-orphan-cared-for.jpg.asset.json";
import widowTrainingImg from "@/assets/impact-widow-vocational-training.jpg.asset.json";
import familyLegacyImg from "@/assets/leaving-a-gift-family-legacy.jpg.asset.json";

// Approved TZT media bank mapping
const impactWater = wellWaterImg.url;   // Bamyan water aid, two girls collecting clean water
const impactOrphan = orphanCaredForImg.url; // young boy held in his mother's arms
const impactWidow = widowTrainingImg.url;   // widow at a sewing machine, vocational training
const impactEmergency = tzt15.url;  // TZT field worker with children in Iraq
const impactEducation = tzt12.url;  // TZT Midwifery Training Program, Afghanistan
const impactFood = tzt10.url;       // child receiving TZT food parcel
const legacyLantern = tzt18.url;    // atmospheric portrait with TZT aid
const familyHands = tzt16.url;      // community portrait, TZT Yemen
const giftFamilyLegacy = familyLegacyImg.url; // mother and three daughters
const communityPortrait = tzt14.url; // TZT community portrait
const ramadanParcels = tzt11.url;   // families receiving Ramadan food parcels

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Legacy of Zahra (SA) | Gifts in Wills | The Zahra Trust" },
      {
        name: "description",
        content:
          "Continue the tradition of the Ahlulbayt (as). Include The Zahra Trust in your Will as sadaqah jariyah.",
      },
      { property: "og:title", content: "Legacy of Zahra (SA) | The Zahra Trust" },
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
   Design tokens (per brief) + one warm gold accent
   ============================================================ */
const C = {
  teal: "#00A8A8",
  tealHover: "#00C4B0",
  tealDark: "#0C6980",
  tealDeep: "#3C557C",
  tealLight: "#B0F3EE",
  tealSoft: "#EDE8E4",
  ink: "#000000",
  muted: "#3C557C",
  border: "#D7ECEE",
  white: "#FFFFFF",
  gold: "#00C4B0",
  burgundy: "#C02357",
  emergency: "#B43006",
};
const FONT = "'Lato', Arial, sans-serif";

function smoothScrollTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const header = document.querySelector("header");
  const offset = (header?.getBoundingClientRect().height ?? 88) + 12;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: "smooth" });
}

const NAV_SECTION_IDS = ["guide", "why-will", "gift", ...(willServiceApproved ? ["write-will"] : []), "speak-to-our-team", "faq"];

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");
  useEffect(() => {
    if (typeof window === "undefined") return;
    const compute = () => {
      const probe = (document.querySelector("header")?.getBoundingClientRect().height ?? 88) + 24;
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top - probe <= 0) current = id;
      }
      // If near page bottom, force last
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = ids[ids.length - 1];
      }
      setActive(current);
    };
    compute();
    window.addEventListener("scroll", compute, { passive: true });
    window.addEventListener("resize", compute);
    return () => {
      window.removeEventListener("scroll", compute);
      window.removeEventListener("resize", compute);
    };
  }, [ids]);
  return active;
}

/* Scroll reveal */
function useReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      el.classList.add("tzt-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("tzt-in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Reveal({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`tzt-fade ${className}`} style={style}>
      {children}
    </div>
  );
}

function Eyebrow({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "gold" | "white" }) {
  const color = tone === "gold" ? C.gold : tone === "white" ? "rgba(255,255,255,0.85)" : C.teal;
  return (
    <div
      className="eyebrow"
      style={{
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        color,
        marginBottom: 18,
      }}
    >
      {children}
    </div>
  );
}

/* ---------- Callback modal context (shared across page) ---------- */
const CallbackCtx = createContext<{ open: () => void }>({ open: () => {} });

function LegacyPage() {
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);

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
    <div
      style={{
        fontFamily: FONT,
        color: C.ink,
        fontSize: 16,
        lineHeight: 1.6,
        background: C.white,
      }}
    >
      {/* Inline styles for reveal + hover lift */}
      <style>{`
        .tzt-fade { opacity: 0; transform: translateY(18px); transition: opacity 900ms cubic-bezier(.2,.7,.2,1), transform 900ms cubic-bezier(.2,.7,.2,1); }
        .tzt-fade.tzt-in { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) {
          .tzt-fade { opacity: 1; transform: none; transition: none; }
        }
        @media (max-width: 768px) {
          /* Consistent centering for headings, paragraphs, and blockquotes */
          h1, h2, h3, h4, p, blockquote, footer, cite, .eyebrow, label span { text-align: center !important; }

          /* Keep centered paragraphs readable */
          p {
            max-width: 54ch !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }

          /* Blockquotes remain readable when centered */
          blockquote {
            border-left: none !important;
            border-radius: 14px !important;
            padding: 24px !important;
          }

          /* Comfortable vertical spacing */
          h1, h2, h3, h4 { margin-bottom: 18px !important; }
          p + p, blockquote + p, p + blockquote { margin-top: 18px !important; }

          /* Headings should never break mid-word */
          h1, h2, h3, h4 {
            text-wrap: balance;
            overflow-wrap: break-word;
            hyphens: none !important;
          }
          p, li, span { overflow-wrap: break-word; }

          /* Even, predictable section rhythm */
          section {
            padding-left: 20px !important;
            padding-right: 20px !important;
            padding-top: 64px !important;
            padding-bottom: 64px !important;
          }

          footer { padding-left: 20px !important; padding-right: 20px !important; }

          /* Checkbox rows keep their natural left alignment */
          label:has(input[type="checkbox"]) { text-align: left !important; }
          label:has(input[type="checkbox"]) span { text-align: left !important; }
          input[type="checkbox"] { width: 20px; height: 20px; }

          /* Comfortable tap targets */
          button, a[href], input, select, textarea { min-height: 44px; }
          span button, p button, label button, span a[href], p a[href] { min-height: 0 !important; }
          input[type="checkbox"] { min-height: 20px; }
          footer a[href] { display: inline-flex; align-items: center; justify-content: center; }

          /* Photo tiles: taller frame and a stronger scrim so captions stay legible */
          .tzt-tile { aspect-ratio: 4 / 5 !important; min-height: 400px; }
          .tzt-tile > div[aria-hidden]:nth-of-type(2) {
            background: linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.85) 100%) !important;
          }
          .tzt-tile > div:last-child { left: 18px !important; right: 18px !important; bottom: 18px !important; }

          /* Modals sit inside the viewport and scroll if needed */
          [role="dialog"] {
            width: calc(100% - 32px) !important;
            max-width: calc(100% - 32px) !important;
            max-height: 86svh !important;
            overflow-y: auto !important;
            border-radius: 16px !important;
            padding: 24px 20px !important;
          }
          [role="dialog"] h2, [role="dialog"] h3 { padding-right: 24px; 
          }

          /* Sticky CTA */
          .tzt-sticky-inner { justify-content: center !important; text-align: center; }
          .tzt-sticky-inner > div:first-child { flex: 0 0 100% !important; }
          .tzt-sticky-inner > div:last-child { flex: 0 0 100% !important; justify-content: center !important; }

          /* Escape hatch for content that must stay left-aligned */
          .tzt-mobile-left, .tzt-mobile-left span, .tzt-mobile-left p, .tzt-mobile-left li { text-align: left !important; }
          .tzt-mobile-left p { margin-left: 0 !important; margin-right: 0 !important; }


          /* Testimonial stacks: avatar above the quote */
          .tzt-testimonial {
            grid-template-columns: 1fr !important;
            justify-items: center !important;
            text-align: center !important;
          }

        }

        @media (max-width: 767.98px) {
          /* Pillar cards: centre the icon circle and its badge with the centred copy */
          .tzt-pillar-card .tzt-pillar-icon { margin-left: auto !important; margin-right: auto !important; }
        }

        @media (max-width: 767.98px) {
          /* Guide request block: single column, one spacing scale.
             Padding top carries the fixed header clearance in a single value
             so it never stacks with the block above. */
          section#guide {
            padding-left: 20px !important;
            padding-right: 20px !important;
            padding-top: calc(72px + clamp(56px, 8vw, 88px)) !important;
            padding-bottom: clamp(56px, 8vw, 88px) !important;
          }
          section#guide .tzt-guide-inner { gap: 0 !important; padding: 0 !important; }
          section#guide h1 { margin-bottom: 16px !important; }
          section#guide .tzt-guide-intro { margin-bottom: 24px !important; }
          .tzt-guide-cover-mobile { margin: 0 auto 32px !important; }
          section#guide .tzt-guide-card { margin-top: 0 !important; padding: 20px !important; }
          section#guide .tzt-guide-card form { gap: 14px !important; }
          section#guide .tzt-guide-card input:not([type="checkbox"]) { min-height: 48px !important; }
          section#guide .tzt-guide-card button[type="submit"] { min-height: 48px !important; width: 100% !important; }
        }

        .tzt-card { transition: transform 300ms ease, box-shadow 300ms ease; }
        .tzt-card:hover { transform: translateY(-3px); box-shadow: 0 18px 40px -22px rgba(0,0,0,0.25); }
        .tzt-tile { position: relative; overflow: hidden; border-radius: 10px; }
        .tzt-tile .tzt-tile-media { transition: transform 700ms ease; }
        .tzt-tile:hover .tzt-tile-media { transform: scale(1.04); }
        .tzt-link-arrow { transition: transform 200ms ease; display: inline-block; }
        .tzt-link:hover .tzt-link-arrow { transform: translateY(3px); }

        @media print {
          .tzt-important-info {
            display: block !important;
            visibility: visible !important;
            break-inside: avoid;
            page-break-inside: avoid;
            border: 1px solid #000 !important;
          }
        }
      `}</style>

      <TopNav />
      <Block2GuideCapture />
      <BlockCTACards />
      <Block3WhyWill />
      <Block9Voices />
      <BlockGift />
      <IndependentAdviceSection />
      <BlockNamedContact />
      <Block6WriteWill />
      <Block10FAQ />
      <Block8Impact />
      <BlockBottomCTAs />
      <ImportantInformationSection />
      <Block13Footer />

      <StickyCTABar
        onDownload={() => smoothScrollTo("guide")}
        onCallback={() => setCallbackOpen(true)}
      />

      <Dialog
        open={callbackOpen}
        onOpenChange={(open) => {
          setCallbackOpen(open);
          if (!open) { setCallbackSubmitted(false); }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontSize: 22, fontWeight: 900, color: C.ink, fontFamily: FONT, lineHeight: 1.25 }}>
              Speak to Our Team About Leaving a Gift
            </DialogTitle>
            <DialogDescription style={{ fontSize: 16, lineHeight: 1.65, color: C.ink, fontFamily: FONT }}>
              Our team can answer questions about The Zahra Trust and the programmes your gift would support. For questions about your Will, your estate or your tax position, please speak to your own solicitor or adviser. The Zahra Trust does not draft Wills and does not give legal, tax or financial advice.
            </DialogDescription>

          </DialogHeader>
          {callbackSubmitted ? (
            <div
              role="status"
              style={{
                marginTop: 8,
                padding: 22,
                backgroundColor: "rgba(0,168,168,0.08)",
                border: `1px solid ${C.border}`,
                borderRadius: 10,
                color: C.ink,
                fontSize: 16,
              }}
            >
              Thank you. We have your details and a member of the team will be in touch. If your question is about your Will, your estate or your tax position, please speak to your own solicitor or adviser in the meantime.
            </div>
          ) : (
            <form onSubmit={onCallbackSubmit} style={{ marginTop: 8, display: "grid", gap: 16 }}>
              <Input label="Full Name" name="callbackName" required />
              <Input label="Email Address" name="callbackEmail" type="email" required />
              <Input label="Phone Number (Optional)" name="callbackPhone" type="tel" />
              <Textarea label="Your Message (Optional)" name="callbackMessage" />
              <label
                className="tzt-mobile-left"
                style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 14, lineHeight: 1.5, color: C.ink, cursor: "pointer" }}
              >
                <input type="checkbox" name="callbackGiftConsent" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>Please contact me about leaving a gift in my Will.</span>
              </label>
              <p style={{ margin: 0, fontSize: 14, color: C.muted, lineHeight: 1.5, fontFamily: FONT }}>
                This form is not a request for legal or financial advice.
              </p>
              <PrimaryButton type="submit" fullWidth dataCta="callback-submit">
                Speak to Our Team About Leaving a Gift
              </PrimaryButton>
              <p style={{ margin: 0, fontSize: 14, color: C.muted, lineHeight: 1.5, fontFamily: FONT }}>
                All conversations remain confidential.
              </p>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </CallbackCtx.Provider>
  );
}

/* ---------- Sticky conversion bar ---------- */
function StickyCTABar({ onDownload, onCallback }: { onDownload: () => void; onCallback: () => void }) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("guide");
      const closing = document.getElementById("closing-cta");
      if (!hero) return;
      const past = window.scrollY > hero.getBoundingClientRect().height * 0.9;
      const nearEnd = closing
        ? closing.getBoundingClientRect().top < window.innerHeight
        : false;
      setVisible(past && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (dismissed || !visible) return null;
  return (
    <div
      role="region"
      aria-label="Quick actions"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 60,
        background: C.white,
        borderTop: `1px solid ${C.border}`,
        boxShadow: "0 -10px 30px -18px rgba(0,0,0,0.25)",
        padding: "12px 16px",
      }}
    >
      <div
        className="tzt-sticky-inner"
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        <div style={{ fontSize: 14, color: C.ink, fontWeight: 700, flex: "1 1 auto", minWidth: 0 }}>
          Request the Islamic Will guide.
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            data-cta="sticky-primary"
            onClick={onDownload}
            style={{
              background: C.burgundy, color: C.white, border: "none",
              padding: "10px 16px", borderRadius: 6, fontWeight: 700,
              fontFamily: FONT, fontSize: 14, cursor: "pointer",
            }}
          >
            Request the Islamic Will guide
          </button>
          <button
            type="button"
            data-cta="sticky-secondary"
            onClick={onCallback}
            style={{
              background: "transparent", color: C.burgundy,
              border: `2px solid ${C.burgundy}`, padding: "8px 14px",
              borderRadius: 6, fontWeight: 700, fontFamily: FONT, fontSize: 14, cursor: "pointer",
            }}
          >
            Speak to our team about leaving a gift
          </button>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setDismissed(true)}
            style={{
              background: "transparent", border: "none", color: C.muted,
              fontSize: 22, lineHeight: 1, cursor: "pointer", padding: "0 6px",
            }}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}



/* ---------- Nav ---------- */
function TopNav() {
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(NAV_SECTION_IDS);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: C.white,
        borderBottom: `1px solid ${C.border}`,
        transition: "background-color 300ms ease, border-color 300ms ease",
        fontFamily: FONT,
      }}
    >

      <div
        className="max-w-7xl mx-auto px-5 md:px-10 flex items-center justify-between"
        style={{ height: scrolled ? 72 : 88, transition: "height 300ms ease" }}
      >
        <a href="https://zahratrust.com" aria-label="The Zahra Trust" className="flex items-center">
          <img
            src={zahraLogo.url}
            alt="The Zahra Trust, Legacy of Zahra (SA)"
            className="block w-auto select-none"
            style={{
              height: scrolled ? 42 : 56,
              transition: "height 300ms ease",
            }}
            draggable={false}
          />
        </a>

        <nav className="hidden md:flex items-center gap-8" aria-label="Sections">
          {[
            ["Guide", "guide"],
            ["Why Make a Will", "why-will"],
            ["Leave a Gift", "gift"],
            ...(willServiceApproved ? [["Write a Will", "write-will"]] : []),
            ["Speak to Our Team", "speak-to-our-team"],
            ["FAQ", "faq"],

          ].map(([label, id]) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                onClick={() => smoothScrollTo(id)}
                aria-current={isActive ? "true" : undefined}
                style={{
                  position: "relative",
                  fontSize: 14,
                  color: isActive ? C.teal : C.ink,
                  fontWeight: isActive ? 700 : 500,
                  background: "none",
                  transition: "color 200ms ease",
                  paddingBottom: 6,
                }}
              >
                {label}
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: -2,
                    height: 2,
                    background: C.teal,
                    borderRadius: 2,
                    transform: isActive ? "scaleX(1)" : "scaleX(0)",
                    transformOrigin: "left center",
                    transition: "transform 250ms ease",
                  }}
                />
              </button>
            );
          })}
        </nav>
        <button
          onClick={() => smoothScrollTo("guide")}
          style={{
            backgroundColor: C.burgundy,
            color: C.white,
            fontSize: 14,
            fontWeight: 700,
            padding: "10px 18px",
            borderRadius: 999,
            border: "none",
            transition: "background-color 200ms ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#A31C4A")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.burgundy)}
        >
          Request the Islamic Will guide
        </button>

      </div>
    </header>
  );
}

/* ---------- Shared UI ---------- */
function PrimaryButton({
  children,
  onClick,
  type = "button",
  fullWidth = false,
  dataCta,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  fullWidth?: boolean;
  dataCta?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      data-cta={dataCta}
      disabled={disabled}
      style={{
        backgroundColor: C.burgundy,
        color: C.white,
        fontWeight: 700,
        fontSize: 16,
        padding: "16px 28px",
        borderRadius: 8,
        width: fullWidth ? "100%" : undefined,
        fontFamily: FONT,
        transition: "background-color 150ms, transform 150ms, box-shadow 150ms",
        boxShadow: "0 12px 28px -10px rgba(192,35,87,0.45)",
        transform: "translateY(0)",
        opacity: disabled ? 0.55 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = "#A31C4A";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 18px 34px -12px rgba(192,35,87,0.55)";
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = C.burgundy;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 12px 28px -10px rgba(192,35,87,0.45)";
      }}
    >
      {children}
    </button>
  );
}



/* ============================================================
   ThreeCTACards: reusable 3-column CTA row
   ============================================================ */
type CTACardAction =
  | { type: "link"; to: string }
  | { type: "callback" }
  | { type: "scroll"; id: string }
  | { type: "custom"; render: () => ReactNode };

type CTACard = {
  title: string;
  body: string;
  image?: string;
  button: string;
  action: CTACardAction;
  dataCta?: string;
};

function ThreeCTACards({ cards, onCallback }: { cards: CTACard[]; onCallback: () => void }) {
  // Reflow rather than leave a gap when a gated card is suppressed.
  const cols =
    cards.length === 1 ? "md:grid-cols-1 max-w-md" : cards.length === 2 ? "md:grid-cols-2 max-w-4xl" : "md:grid-cols-3";
  return (
    <div
      className={`grid ${cols} mx-auto gap-6 md:gap-7`}
      style={{ width: "100%" }}
    >

      {cards.map((c) => {
        const btnStyle: CSSProperties = {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: C.burgundy,
          color: C.white,
          fontWeight: 700,
          fontSize: 15,
          padding: "14px 20px",
          borderRadius: 8,
          fontFamily: FONT,
          border: "none",
          textDecoration: "none",
          cursor: "pointer",
          width: "100%",
          boxShadow: "0 10px 24px -12px rgba(192,35,87,0.5)",
          transition: "background-color 150ms",
        };
        const actionNode = (() => {
          switch (c.action.type) {
            case "link":
              return (
                <Link
                  to={c.action.to}
                  preload="intent"
                  data-cta={c.dataCta}
                  style={btnStyle}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#A31C4A")
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = C.burgundy)
                  }
                >
                  {c.button}
                </Link>
              );
            case "callback":
              return (
                <button
                  type="button"
                  data-cta={c.dataCta}
                  onClick={onCallback}
                  style={btnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#A31C4A")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.burgundy)}
                >
                  {c.button}
                </button>
              );
            case "scroll": {
              const targetId = c.action.id;
              return (
                <button
                  type="button"
                  data-cta={c.dataCta}
                  onClick={() => smoothScrollTo(targetId)}
                  style={btnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#A31C4A")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.burgundy)}
                >
                  {c.button}
                </button>
              );
            }
            case "custom":
              return c.action.render();
          }
        })();
        return (
          <Reveal key={c.title}>
            <div
              className="tzt-card"
              style={{
                background: C.white,
                border: `1px solid ${C.border}`,
                borderRadius: 16,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                height: "100%",
                boxShadow: "0 6px 24px -14px rgba(11,89,99,0.18)",
                textAlign: "left",
              }}
            >
              {c.image && (
                <div
                  style={{
                    position: "relative",
                    aspectRatio: "4 / 3",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center 35%",
                      transform: "scale(1.06)",
                      transformOrigin: "center",
                    }}
                  />
                </div>
              )}
              <div
                style={{
                  padding: "28px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                }}
              >
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: C.tealDark,
                    margin: 0,
                    letterSpacing: "-0.01em",
                    lineHeight: 1.3,
                  }}
                >
                  {c.title}
                </h3>
                <p
                  style={{
                    marginTop: 12,
                    fontSize: 15,
                    color: C.ink,
                    lineHeight: 1.6,
                    flex: 1,
                  }}
                >
                  {c.body}
                </p>
                <div style={{ marginTop: "auto", paddingTop: 24 }}>{actionNode}</div>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

/* ---------- Canonical three-pathway CTA cards (used across the page) ---------- */
function buildPathwayCards(): CTACard[] {
  const willServiceCard: CTACard[] = willServiceApproved
    ? [
        {
          title: "Ready to Write Your Islamic Will?",
          body: "Start the online Will writing service. Reviewed by qualified Shia scholars and legally valid in England and Wales. Takes around 20 minutes.",
          image: impactEducation,
          button: "Begin Your Islamic Will",
          action: { type: "link", to: "/questionnaire" },
          dataCta: "pathway-start-questionnaire",
        },
      ]
    : [];
  return [
    ...willServiceCard,

    {
      title: "Ready to Leave a Gift in Your Will?",
      body: "Our team can answer questions about The Zahra Trust and the programmes your gift would support. For questions about your Will, your estate or your tax position, please speak to your own solicitor or adviser.",
      image: ramadanParcels,
      button: "Speak to our team about leaving a gift",
      action: { type: "callback" },
      dataCta: "pathway-request-callback",
    },
    {
      title: "Want to Learn About How Islamic Wills Work?",
      body: exampleWordingAvailable
        ? "Request the Islamic Will guide. It covers Shia inheritance rules, the charitable third, and example wording you can pass to your solicitor."
        : "Request the Islamic Will guide. It covers Shia inheritance rules and the charitable third, so you can talk it through with your solicitor.",
      image: impactFood,
      button: "Request the Islamic Will guide",
      action: { type: "scroll", id: "guide" },
      dataCta: "pathway-download-kit",
    },
  ];
}

function SectionHeading({
  children,
  light = false,
  align = "left",
  maxWidth = "22ch",
}: {
  children: ReactNode;
  light?: boolean;
  align?: "left" | "center";
  maxWidth?: string | number;
}) {
  return (
    <h2
      style={{
        fontFamily: FONT,
        color: light ? C.white : C.ink,
        fontWeight: 700,
        fontSize: "clamp(30px, 4vw, 44px)",
        lineHeight: 1.15,
        letterSpacing: "-0.01em",
        textAlign: align,
        margin: align === "center" ? "0 auto" : 0,
        maxWidth,
      }}
    >
      {children}
    </h2>
  );
}

function Card({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      className="tzt-card"
      style={{
        background: C.white,
        border: `1px solid ${C.border}`,
        borderRadius: 10,
        padding: 32,
        ...style,
      }}
    >
      {children}
    </div>
  );
}


/* ============================================================
   BLOCK 2: GUIDE CAPTURE
   ============================================================ */
function Block2GuideCapture() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const callback = useContext(CallbackCtx);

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
        setError("Something went wrong. Please try again or email legacy@zahratrust.com.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again or email legacy@zahratrust.com.");
    } finally {
      setSubmitting(false);
    }
  }


  return (
    <section
      id="guide"
      aria-label="Islamic Will guide request"
      className="pt-32 pb-16 px-5 md:pt-36 md:pb-28 md:px-6 lg:pt-40"
      style={{
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(120% 80% at 85% 15%, rgba(255,255,255,0.55) 0%, transparent 55%),
                     radial-gradient(90% 70% at 10% 90%, rgba(11,89,99,0.10) 0%, transparent 60%),
                     linear-gradient(180deg, ${C.tealLight} 0%, #C6F5F0 100%)`,
      }}
    >
      {/* Ornamental background rings behind book */}
      <div
        aria-hidden
        className="hidden md:block"
        style={{
          position: "absolute",
          right: "-6%",
          top: "12%",
          width: 520,
          height: 520,
          borderRadius: "50%",
          border: `1px solid rgba(11,89,99,0.15)`,
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden
        className="hidden md:block"
        style={{
          position: "absolute",
          right: "2%",
          top: "22%",
          width: 340,
          height: 340,
          borderRadius: "50%",
          border: `1px solid rgba(0,196,176,0.35)`,
          pointerEvents: "none",
        }}
      />
      <div className="tzt-guide-inner max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-20 items-center relative">
        {/* Cover: rendered like a physical book with tilt + spine */}
        <Reveal className="order-2 md:order-2 hidden md:block">
          <div style={{ perspective: 2000, padding: "12px 0" }}>
            <div
              style={{
                position: "relative",
                width: "100%",
                maxWidth: 400,
                margin: "0 auto",
                aspectRatio: "1667 / 3025",
                transform: "rotateY(-14deg) rotateX(3deg)",
                transformStyle: "preserve-3d",
                filter:
                  "drop-shadow(0 30px 40px rgba(11,89,99,0.28)) drop-shadow(0 60px 80px rgba(11,89,99,0.22))",
              }}
            >
              {/* Spine */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 22,
                  background: `linear-gradient(90deg, #052f36 0%, ${C.tealDark} 55%, #0a4b55 100%)`,
                  borderRadius: "2px 0 0 2px",
                  transform: "translateX(-100%) rotateY(-75deg)",
                  transformOrigin: "right center",
                  boxShadow: "inset -2px 0 4px rgba(0,0,0,0.25)",
                }}
              />
              {/* Front cover */}
              <img
                src={ukCover.url}
                alt="Legacy of Zahra (SA) Islamic Wills Guide, United Kingdom edition, cover"
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                style={{
                  display: "block",
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: "3px 6px 6px 3px",
                }}
              />

              {/* Page edge highlight (right side) */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  right: -3,
                  top: 4,
                  bottom: 4,
                  width: 4,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0.15) 100%)",
                  borderRadius: "0 3px 3px 0",
                  transform: "rotateY(20deg)",
                  transformOrigin: "left center",
                }}
              />
              {/* Subtle top gloss */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "3px 6px 6px 3px",
                  background:
                    "linear-gradient(105deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 35%)",
                  pointerEvents: "none",
                }}
              />
            </div>
          </div>
        </Reveal>


        {/* Form */}
        <Reveal className="order-1 md:order-1">
          <Eyebrow>The Islamic Will Guide</Eyebrow>
          <h1
            className="font-display"
            style={{
              color: C.ink,
              fontSize: "clamp(34px, 4.6vw, 52px)",
              margin: 0,
              marginBottom: 16,
              lineHeight: 1.1,
            }}
          >
            Request the Shia Islamic Will Guide
          </h1>

          <p
            className="tzt-guide-intro"
            style={{
              color: C.muted,
              fontSize: "clamp(17px, 1.8vw, 20px)",
              lineHeight: 1.55,
              margin: 0,
              marginBottom: 24,
            }}
          >

            A guide to leaving a gift in your Will. What it means in our faith, how it works in practice, and the wording you can pass to your solicitor.
          </p>

          {hadithCitationApproved ? (
            <blockquote
              style={{
                margin: 0,
                marginBottom: 24,
                padding: "20px 24px",
                borderLeft: `4px solid ${C.burgundy}`,
                background: "rgba(192, 35, 87, 0.06)",
                borderRadius: "0 12px 12px 0",
                color: C.ink,
                fontStyle: "italic",
                fontSize: "clamp(16px, 1.7vw, 19px)",
                lineHeight: 1.5,
              }}
            >
              <div style={{ marginBottom: 10 }}>
                "One who dies without a Will, dies the death of one during the days of Ignorance (Jahiliyyah)"
              </div>
              <cite
                style={{
                  display: "block",
                  fontStyle: "normal",
                  fontSize: 14,
                  color: C.muted,
                  fontWeight: 600,
                }}
              >
                Wasa'il al-Shi'a, Volume 19, Page 259.
              </cite>
            </blockquote>
          ) : null}



          {/* Cover on mobile: single column, above the form card */}
          <div
            className="md:hidden tzt-guide-cover-mobile"
            style={{ width: "100%", maxWidth: 260, aspectRatio: "3 / 4", marginInline: "auto" }}
          >
            <img
              src={ukCover.url}
              alt="Legacy of Zahra (SA) Islamic Wills Guide, United Kingdom edition, cover"
              loading="eager"
              decoding="async"
              onError={(e) => {
                (e.currentTarget.parentElement as HTMLElement).style.display = "none";
              }}
              style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>

          {/* Conversion card */}
          <div
            className="tzt-guide-card"

            style={{
              marginTop: 24,
              background: C.white,
              borderRadius: 16,
              border: `1px solid ${C.border}`,
              padding: "28px",
              boxShadow: "0 20px 50px -24px rgba(11,89,99,0.22)",
            }}
          >
            {submitted ? (
              <div
                role="status"
                style={{
                  padding: 28,
                  backgroundColor: "rgba(0,168,168,0.06)",
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  color: C.ink,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: C.teal,
                    color: C.white,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 14px",
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  ✓
                </div>
                <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Your Islamic Will Guide Is on Its Way</div>
                <div style={{ fontSize: 16, lineHeight: 1.55, color: C.muted, display: "grid", gap: 8 }}>
                  <div>Check your inbox in the next few minutes. Your guide is being emailed to you now.</div>
                  <div>If you cannot see it, please check your spam or junk folder.</div>
                  <div>Please save info@zahratrust.com as a trusted contact so nothing we send you goes missing.</div>
                </div>

                <ImportantInformation style={{ marginTop: 20, textAlign: "left" }} />

              </div>
            ) : (
              <>
                <p
                  style={{
                    margin: 0,
                    marginBottom: 16,
                    fontSize: 15,
                    lineHeight: 1.55,
                    color: C.ink,
                  }}
                >
                  Bismillah ir-Rahman ir-Raheem. Enter your details below and we will email the Islamic Will guide straight to your inbox.
                </p>
                <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
                  <Input label="First name" name="firstName" required />
                  <Input label="Email address" name="email" type="email" required />
                  <Input label="Phone number (optional)" name="phone" type="tel" />

                  <label
                    className="tzt-mobile-left"

                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      fontSize: 14,
                      lineHeight: 1.5,
                      color: C.ink,
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      required
                      style={{ marginTop: 3, flexShrink: 0 }}
                    />
                    <span>
                      I agree to The Zahra Trust's{" "}
                      <button
                        type="button"
                        onClick={() => setTermsOpen(true)}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          color: C.tealDark,
                          fontWeight: 600,
                          textDecoration: "underline",
                          cursor: "pointer",
                          fontFamily: FONT,
                          fontSize: 14,
                        }}
                      >
                        Terms and Conditions
                      </button>{" "}
                      and understand my details will be used only to send the Islamic Will guide and follow up about my request.
                    </span>
                  </label>

                  <label
                    className="tzt-mobile-left"
                    style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 14, lineHeight: 1.5, color: C.ink, cursor: "pointer" }}
                  >
                    <input type="checkbox" name="giftConsent" style={{ marginTop: 3, flexShrink: 0 }} />
                    <span>Please contact me about leaving a gift in my Will.</span>
                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.muted, lineHeight: 1.5 }}>
                    This form is not a request for legal or financial advice.
                  </p>

                  <PrimaryButton type="submit" fullWidth dataCta="hero-primary" disabled={!agreed || submitting}>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                      }}
                    >
                      {submitting ? "Sending\u2026" : "Request the Islamic Will guide"}
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="M12 5l7 7-7 7" />
                      </svg>
                    </span>
                  </PrimaryButton>
                  {error ? (
                    <p role="alert" style={{ margin: 0, fontSize: 14, color: "#b91c1c" }}>
                      {error}
                    </p>
                  ) : null}
                </form>


                {/* Security note */}
                <div
                  style={{
                    marginTop: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={C.tealDark}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span style={{ fontSize: 14, color: C.muted, fontWeight: 600 }}>
                    We will never share your details. You can unsubscribe at any time.
                  </span>
                </div>
              </>
            )}
          </div>

          <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Terms and Conditions</DialogTitle>
                <DialogDescription>
                  How The Zahra Trust handles your request for the Islamic Will guide.
                </DialogDescription>
              </DialogHeader>
              <div style={{ marginTop: 8, display: "grid", gap: 12, fontSize: 14, lineHeight: 1.6, color: C.ink, maxHeight: "60vh", overflowY: "auto" }}>
                <p style={{ margin: 0 }}>
                  The Legacy of Zahra (SA) guide is published by The Zahra Trust as general information for the Shia community. It contains general information and example wording only. It is not legal advice and is not a substitute for tailored advice from a qualified solicitor in your jurisdiction.
                </p>
                <p style={{ margin: 0 }}>
                  By submitting your details, you agree that The Zahra Trust may contact you by email or phone about your request. Your information is treated as confidential, stored securely, and will not be sold or shared with other organisations.
                </p>
                <p style={{ margin: 0 }}>
                  You are under no requirement to leave a gift to The Zahra Trust in your Will. You may ask us at any time to stop contacting you or to delete your information by replying to any of our emails.
                </p>
                <p style={{ margin: 0, fontSize: 14, color: C.muted }}>
                  The Zahra Trust is a registered charity (England and Wales, number 1129501). Full details of how we handle your data are available on request.
                </p>
              </div>
            </DialogContent>
          </Dialog>


          {/* Trust credential strip */}
          <div style={{ marginTop: 28 }}>
            <p
              style={{
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: C.muted,
                textAlign: "center",
                marginBottom: 16,
              }}
            >
              {scholarReviewClaimApproved
                ? "Trusted by the Shia Community"
                : "Written for the Shia Community"}
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "18px 36px",
              }}
            >
              {[
                ...(scholarReviewClaimApproved
                  ? [
                      {
                        icon: <BookOpenCheck size={18} color={C.tealDark} strokeWidth={2} />,
                        text: "Reviewed by scholars",
                      },
                    ]
                  : []),
                {
                  icon: <BookOpenText size={18} color={C.tealDark} strokeWidth={2} />,
                  text: "Written for the Shia community",
                },
              ].map((badge) => (
                <div
                  key={badge.text}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "rgba(0,168,168,0.12)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {badge.icon}
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Gift enquiry panel */}
          <div
            style={{
              marginTop: "clamp(24px, 5vw, 40px)",
              padding: "28px 24px",
              background: C.white,
              border: "1px solid rgba(0,168,168,0.24)",
              borderRadius: 18,
              boxShadow: "0 12px 32px rgba(12,58,58,0.08)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              textAlign: "center",
            }}
          >
            <h3 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: C.ink, fontFamily: FONT, lineHeight: 1.25 }}>
              Thinking About Leaving a Gift in Your Will?
            </h3>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: C.ink, maxWidth: "60ch", fontFamily: FONT }}>
              Our team can tell you about the programmes your gift would support.
            </p>
            <button
              onClick={callback.open}
              data-cta="hero-secondary"
              onMouseEnter={(e) => {
                e.currentTarget.style.background = C.burgundy;
                e.currentTarget.style.color = C.white;
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 10px 24px rgba(192,35,87,0.28)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = C.white;
                e.currentTarget.style.color = C.burgundy;
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(192,35,87,0.12)";
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                fontSize: 15,
                fontWeight: 800,
                color: C.burgundy,
                background: C.white,
                border: `2px solid ${C.burgundy}`,
                padding: "12px 22px",
                borderRadius: 999,
                cursor: "pointer",
                fontFamily: FONT,
                letterSpacing: "0.01em",
                boxShadow: "0 2px 8px rgba(192,35,87,0.12)",
                transition: "all 180ms ease",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z"/>
              </svg>
              Speak to our team about leaving a gift
            </button>
            <span style={{ fontSize: 14, color: C.muted, fontWeight: 600, fontFamily: FONT }}>
              For questions about your Will, your estate or your tax position, please speak to your own solicitor or adviser.
            </span>
          </div>


        </Reveal>
      </div>
    </section>
  );
}




function Input({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ display: "block", fontSize: 14, color: C.ink, marginBottom: 6, fontWeight: 700, letterSpacing: "0.02em" }}>
        {label}
      </span>
      <input
        type={type}
        name={name}
        required={required}
        style={{
          width: "100%",
          height: 50,
          padding: "0 16px",
          border: `1px solid ${C.border}`,
          borderRadius: 8,
          fontFamily: FONT,
          fontSize: 16,
          background: C.white,
          color: C.ink,
          transition: "border-color 150ms, box-shadow 150ms",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = C.teal;
          e.currentTarget.style.boxShadow = `0 0 0 3px rgba(20,167,175,0.15)`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = C.border;
          e.currentTarget.style.boxShadow = "none";
        }}
      />
    </label>
  );
}

function Textarea({ label, name }: { label: string; name: string }) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ display: "block", fontSize: 14, color: C.ink, marginBottom: 6, fontWeight: 700, letterSpacing: "0.02em" }}>
        {label}
      </span>
      <textarea
        name={name}
        rows={4}
        style={{
          width: "100%",
          padding: "14px 16px",
          border: `1px solid ${C.border}`,
          borderRadius: 8,
          fontFamily: FONT,
          fontSize: 16,
          background: C.white,
          color: C.ink,
          resize: "vertical",
        }}
      />
    </label>
  );
}

/* ============================================================
   BLOCK 3: WHAT IS AN ISLAMIC WILL
   ============================================================ */

function IconCoin() {
  return <CheckCircle size={28} color={C.teal} strokeWidth={1.5} aria-hidden />;
}
function IconShare() {
  return <HeartHandshake size={28} color={C.teal} strokeWidth={1.5} aria-hidden />;
}
function IconTree() {
  return <ClipboardCheck size={28} color={C.teal} strokeWidth={1.5} aria-hidden />;
}
function IconHeart() {
  return <Sprout size={28} color={C.teal} strokeWidth={1.5} aria-hidden />;
}

function Block3WhyWill() {
  const pillars = [
    {
      icon: <IconCoin />,
      t: "Your Duty Is Fulfilled",
      b: "You leave this world having met an obligation on every Muslim.",
    },
    {
      icon: <IconShare />,
      t: "Your Family at Peace",
      b: "Cared for as you intended, with no disputes, and guardians named for children under 18.",
    },
    {
      icon: <IconTree />,
      t: "Your Account Is Cleared",
      b: "Your khums and religious dues settled first, so nothing is left uncertain for those who come after you.",
    },
    {
      icon: <IconHeart />,
      t: "Your Chance to Leave a Lasting Impact",
      b: "By leaving a charitable gift in your Will, you can earn rewards that outlive you.",
    },
  ];
  return (
    <section id="why-will" style={{ background: C.tealDark, padding: "clamp(88px, 10vw, 120px) 24px", position: "relative" }}>

      {/* Ornamental hairline at top */}
      <div aria-hidden style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 80, height: 3, background: C.gold }} />
      <div className="max-w-5xl mx-auto">
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <Eyebrow tone="white">Why Write an Islamic Will?</Eyebrow>
            <SectionHeading light align="center">Why Make an Islamic Will?</SectionHeading>
          </div>

          {hadithCitationApproved ? (
          <div
            style={{
              margin: "48px auto 0",
              maxWidth: "56ch",
              position: "relative",
            }}
          >
            <div
              aria-hidden
              style={{
                position: "absolute",
                top: -28,
                left: -8,
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 96,
                lineHeight: 1,
                color: C.gold,
                opacity: 0.12,
                pointerEvents: "none",
              }}
            >
              &ldquo;
            </div>
            <blockquote
              style={{
                margin: 0,
                padding: "28px 32px",
                borderLeft: `4px solid ${C.gold}`,
                background: "rgba(255,255,255,0.08)",
                borderRadius: "0 14px 14px 0",
                position: "relative",
                zIndex: 1,
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "clamp(24px, 3.2vw, 34px)",
                  fontStyle: "italic",
                  fontWeight: 600,
                  color: C.white,
                  lineHeight: 1.45,
                }}
              >
                &ldquo;One who dies without a Will, dies the death of one during the days of Ignorance (Jahiliyya).&rdquo;
              </p>
              <footer style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 32, height: 1, background: C.gold }} />
                <cite
                  style={{
                    fontStyle: "normal",
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: "rgba(255,255,255,0.85)",
                    textTransform: "uppercase",
                  }}
                >
                  Wasa'il al-Shi'a, Vol. 19, p. 259
                </cite>
              </footer>
            </blockquote>
          </div>
          ) : null}
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8" style={{ marginTop: "clamp(32px, 6vw, 56px)" }}>
          {pillars.map((p, i) => (
            <Reveal key={p.t}>
              <div
                className="tzt-card tzt-pillar-card"
                style={{
                  position: "relative",
                  height: "100%",
                  background: C.white,
                  border: `1px solid ${C.border}`,
                  borderRadius: 14,
                  overflow: "hidden",
                  padding: "32px 24px 28px",
                  boxShadow: "0 4px 24px -12px rgba(11,89,99,0.12)",
                }}
              >
                {/* top teal accent */}
                <div aria-hidden style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: C.teal, borderRadius: "14px 14px 0 0" }} />
                <div className="tzt-pillar-icon" style={{
                  width: 64, height: 64, borderRadius: "50%",
                  background: `linear-gradient(135deg, ${C.tealLight}, #DFF9F5)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 20, position: "relative",
                }}>
                  {p.icon}
                  <span style={{
                    position: "absolute", top: -6, right: -6, width: 26, height: 26,
                    borderRadius: "50%", background: C.tealDark, color: C.white,
                    fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                    letterSpacing: "0.02em",
                  }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: C.tealDark, margin: 0, letterSpacing: "-0.01em" }}>
                  {p.t}
                </h3>
                <p style={{ marginTop: 12, fontSize: 15, color: C.ink, lineHeight: 1.65 }}>{p.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   BLOCK: THREE CTA CARDS, positioned above Why Make a Will
   ============================================================ */
function BlockCTACards() {
  const callback = useContext(CallbackCtx);
  const ctaCards = buildPathwayCards();
  return (
    <section style={{ background: C.white, padding: "clamp(48px, 6vw, 72px) 24px" }}>
      <div className="max-w-6xl mx-auto">
        <ThreeCTACards cards={ctaCards} onCallback={callback.open} />
      </div>
    </section>
  );
}





/* ============================================================
   BLOCK: HOW DO I LEAVE A DONATION IN MY WILL
   ============================================================ */
function BlockGift() {
  const callback = useContext(CallbackCtx);
  const impactTiles = [
    { img: giftFamilyLegacy, alt: "A mother and her three daughters supported by Zahra Trust donors" },
    { img: communityPortrait, alt: "A family supported by The Zahra Trust" },
    { img: tzt17.url, alt: "Aid delivered to a family's home by The Zahra Trust" },
    { img: tzt13.url, alt: "A child holding a Zahra Trust aid box" },
  ];
  return (
    <section id="gift" style={{ background: C.white, padding: "clamp(88px, 10vw, 120px) 24px" }}>
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <Reveal>
          <Eyebrow>Leaving a Gift</Eyebrow>
          <SectionHeading>How Do I Leave a Charitable Donation in My Will?</SectionHeading>
          <div style={{ marginTop: 28, fontSize: 17, color: C.ink, lineHeight: 1.75, maxWidth: "62ch" }}>
            <p style={{ marginTop: 18, fontWeight: 700 }}>
              Choosing to leave even a small portion of your estate to The Zahra Trust means your
              generosity keeps working long after your lifetime: orphans cared for, families fed,
              dignity restored.
            </p>
            <p style={{ marginTop: 18 }}>
              This reward reaches you as sadaqah jariyah for you and your Marhumeen, year after year.
            </p>
            <p style={{ marginTop: 18 }}>
              A gift in your Will takes effect only after your lifetime.
            </p>

            <ExampleWordingBlock />
            <ScholarAttribution />


            <div
              style={{
                marginTop: 28,
                padding: "22px 24px",
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                background: C.tealLight,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: C.tealDark, fontFamily: FONT }}>
                How Charitable Gifts Are Treated for Tax
              </h3>
              <p style={{ marginTop: 12, marginBottom: 0, fontSize: 15, lineHeight: 1.7, color: C.ink }}>
                In England and Wales, gifts left in a Will to a registered charity are exempt from inheritance tax. Where 10 per cent or more of the net estate liable for inheritance tax is left to charity, a reduced inheritance tax rate of 36 per cent applies to the remainder of that taxable amount, in place of the standard 40 per cent rate. These rules are set by HM Revenue and Customs and apply in England and Wales.
              </p>
              <p style={{ marginTop: 12, marginBottom: 0, fontSize: 15, lineHeight: 1.7, color: C.ink }}>
                Further information is published by HM Revenue and Customs at{" "}
                <a
                  href="https://www.gov.uk/donating-to-charity/leaving-gifts-to-charity-in-your-will"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: C.tealDark, fontWeight: 700, textDecoration: "underline" }}
                >
                  Leaving Gifts to Charity in Your Will on GOV.UK
                </a>
                .
              </p>
              <p style={{ marginTop: 12, marginBottom: 0, fontSize: 14, color: C.muted, lineHeight: 1.6 }}>
                This is general information and is not tax or legal advice. Tax treatment depends on individual circumstances and can change. Please speak to a qualified solicitor or tax adviser about your own position.
              </p>
            </div>

            <p style={{ marginTop: 24, fontSize: 15, lineHeight: 1.7, color: C.ink }}>
              The Zahra Trust considers gifts of certain assets, such as shares or property, case by case. We cannot advise on whether such a gift is suitable for you. Please speak to your own solicitor or financial adviser.
            </p>

          </div>
          <div className="justify-center md:justify-start" style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}>
            <button
              data-cta="gift-callback"
              onClick={callback.open}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: C.burgundy,
                color: C.white,
                fontWeight: 700,
                fontSize: 16,
                padding: "16px 28px",
                borderRadius: 8,
                border: "none",
                fontFamily: FONT,
                cursor: "pointer",
                boxShadow: "0 10px 24px -12px rgba(192,35,87,0.5)",
                transition: "background-color 150ms",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#A31C4A")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.burgundy)}
            >
              Leave a Gift in Your Will

            </button>
            <button
              data-cta="gift-download-kit"
              onClick={() => smoothScrollTo("guide")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "transparent",
                color: C.tealDark,
                fontWeight: 700,
                fontSize: 16,
                padding: "16px 28px",
                borderRadius: 8,
                border: `2px solid ${C.tealDark}`,
                fontFamily: FONT,
                cursor: "pointer",
                transition: "background-color 150ms, color 150ms",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = C.tealDark;
                e.currentTarget.style.color = C.white;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = C.tealDark;
              }}
            >
              Request the Islamic Will guide
            </button>
          </div>
        </Reveal>

        {/* Right: impact imagery, clean 2x2 grid */}
        <Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {impactTiles.map((t) => (
              <div
                key={t.alt}
                style={{
                  position: "relative",
                  aspectRatio: "1 / 1",
                  borderRadius: 14,
                  overflow: "hidden",
                  boxShadow: "0 20px 40px -22px rgba(11,89,99,0.35)",
                }}
              >
                <img
                  src={t.img}
                  alt={t.alt}
                  loading="lazy"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)",
                  }}
                />
              </div>
            ))}
          </div>
        </Reveal>

      </div>
    </section>
  );
}


/* ============================================================
   BLOCK 4: CONTINUE THE LEGACY, image column plus elegant pull quote
   ============================================================ */
function Block4Legacy() {
  return (
    <section
      style={{
        position: "relative",
        color: C.white,
        padding: "clamp(88px, 10vw, 120px) 24px",
        overflow: "hidden",
        backgroundColor: C.tealDark,
      }}
    >
      {/* Full-bleed atmospheric background image */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${legacyLantern})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.55,
        }}
      />
      {/* Strong teal wash to preserve legibility */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(120% 90% at 50% 40%, rgba(0,85,96,0.72) 0%, rgba(0,85,96,0.9) 55%, ${C.tealDark} 100%)`,
        }}
      />
      {/* Subtle vignette for depth */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(140% 100% at 50% 50%, transparent 55%, rgba(0,0,0,0.35) 100%)",
        }}
      />

      <div className="max-w-4xl mx-auto" style={{ position: "relative" }}>
        <Reveal>
          <Eyebrow tone="white">THE LEGACY</Eyebrow>
        </Reveal>

        <Reveal>
          <blockquote
            style={{
              margin: "48px auto",
              maxWidth: 760,
              textAlign: "center",
              padding: "0 24px",
              position: "relative",
            }}
          >
            <div
              aria-hidden
              style={{
                width: 60,
                height: 1,
                background: C.gold,
                margin: "0 auto 32px",
              }}
            />
            <div
              aria-hidden
              style={{
                fontFamily: "Georgia, serif",
                color: C.gold,
                fontSize: 56,
                lineHeight: 1,
                marginBottom: 8,
              }}
            >
              &ldquo;
            </div>
            <p
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "clamp(24px, 3.2vw, 32px)",
                lineHeight: 1.45,
                fontWeight: 400,
                fontStyle: "italic",
                color: C.white,
                margin: 0,
              }}
            >
              The deceased benefit from charity, prayer and good deeds performed for them.
            </p>
            <footer
              style={{
                marginTop: 24,
                fontSize: 14,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              Imam Jafar al-Sadiq (as)
            </footer>
            <div
              aria-hidden
              style={{
                width: 60,
                height: 1,
                background: C.gold,
                margin: "32px auto 0",
              }}
            />
          </blockquote>
        </Reveal>

        <Reveal>
          <p
            style={{
              fontSize: "clamp(32px, 5.2vw, 64px)",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: C.white,
              textAlign: "center",
              maxWidth: 900,
              margin: "0 auto",
              padding: "0 8px",
            }}
          >
            Your Will can walk in their footsteps.{" "}
            <em style={{ color: C.gold, fontStyle: "italic" }}>Forever.</em>
          </p>
        </Reveal>
      </div>
    </section>
  );
}


/* ============================================================
   BLOCK 5: FAMILY
   ============================================================ */
function Block5Family() {
  return (
    <section style={{ backgroundColor: C.tealLight, padding: "clamp(88px, 10vw, 120px) 24px" }}>
      <div className="max-w-6xl mx-auto grid md:grid-cols-5 gap-10 md:gap-14 items-center">
        <Reveal className="md:col-span-3">
          <Eyebrow>Family & Faith</Eyebrow>
          {/* Callout: visual break, not body copy */}
          <p
            style={{
              marginTop: 20,
              fontSize: "clamp(26px, 3.2vw, 40px)",
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
              color: C.tealDark,
              maxWidth: "22ch",
            }}
          >
            You are not choosing between your family and your faith. You are{" "}
            <em style={{ color: C.tealDark, fontStyle: "italic" }}>honouring both.</em>
          </p>
        </Reveal>

        {/* Family & Faith image tile */}
        <Reveal className="md:col-span-2">
          <figure style={{ margin: 0 }}>
            <div
              style={{
                width: "100%",
                aspectRatio: "4 / 5",
                borderRadius: 10,
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 30px 60px -30px rgba(11,89,99,0.35)",
              }}
            >
              <img
                src={familyHands}
                alt="Children in a community served by The Zahra Trust."
                loading="lazy"
                width={1024}
                height={1280}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transition: "transform 700ms ease",
                }}
              />
              {/* Subtle grain */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0.22,
                  mixBlendMode: "overlay",
                  pointerEvents: "none",
                  background:
                    "repeating-radial-gradient(circle at 20% 30%, rgba(0,0,0,0.05) 0 1px, transparent 1px 3px), repeating-radial-gradient(circle at 70% 60%, rgba(255,255,255,0.06) 0 1px, transparent 1px 4px)",
                }}
              />
              {/* Warm vignette */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  background:
                    "radial-gradient(120% 90% at 50% 50%, transparent 60%, rgba(11,89,99,0.3) 100%)",
                }}
              />
            </div>
          </figure>
        </Reveal>

      </div>
    </section>
  );
}

/* ============================================================
   BLOCK 6: WRITE YOUR ISLAMIC WILL, timeline 01 to 04
   ============================================================ */
function Block6WriteWill() {
  // Gated in full: heading, duration claim, scholar review claim, legal
  // validity claim and every questionnaire CTA live in this section.
  if (!willServiceApproved) return null;

  const callback = useContext(CallbackCtx);
  const navigate = useNavigate();
  const steps = [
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
    <section id="write-will" style={{ background: C.tealDark, padding: "clamp(88px, 10vw, 120px) 24px" }}>
      <div className="max-w-6xl mx-auto grid md:grid-cols-5 gap-12 md:gap-16 items-start">
        <Reveal className="md:col-span-3">
          <Eyebrow tone="white">How Do I Write a Shia Islamic Will?</Eyebrow>
          <SectionHeading light>An Islamic Will Writing Service, Built for You.</SectionHeading>
          <p style={{ marginTop: 24, fontSize: 18, color: C.white, fontWeight: 700, maxWidth: "62ch" }}>
            Takes around 20 minutes. Reviewed for Shia jurisprudence.
          </p>
          <div style={{ marginTop: 24, fontSize: 16, color: "rgba(255,255,255,0.92)", lineHeight: 1.75, maxWidth: "62ch" }}>
            <p>
              Most Islamic Will writing services are designed for a Sunni audience.
            </p>
            <p style={{ marginTop: 18 }}>
              The rules of inheritance, the structure of the charitable portion, and the specific
              obligations around kaffarah and outstanding religious dues differ within Shia fiqh.
            </p>
            <p style={{ marginTop: 18, fontWeight: 700, color: C.white }}>
              The Zahra Trust has developed an online Will writing service specifically for the Shia
              community in the UK.
            </p>
            <p style={{ marginTop: 18 }}>
              It is built around Shia jurisprudence and it has been reviewed by
              qualified scholars.
            </p>

          </div>
        </Reveal>

        {/* Right column: "What's included" card */}
        <Reveal className="md:col-span-2">
          <div
            role="link"
            tabIndex={0}
            onClick={() => navigate({ to: "/questionnaire" })}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate({ to: "/questionnaire" });
              }
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = "0 36px 70px -28px rgba(11,89,99,0.55)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 30px 60px -30px rgba(11,89,99,0.45)";
            }}
            style={{
            position: "relative",
            background: C.white,
            color: C.ink,
            borderRadius: 16,
            padding: "32px 28px",
            boxShadow: "0 30px 60px -30px rgba(11,89,99,0.45)",
            overflow: "hidden",
            cursor: "pointer",
            transition: "transform 200ms ease, box-shadow 200ms ease",
          }}>
            <div aria-hidden style={{
              position: "absolute", top: -40, right: -40, width: 180, height: 180,
              borderRadius: "50%", background: "rgba(0,196,176,0.14)",
            }} />
            <div aria-hidden style={{ width: 40, height: 2, background: C.gold, marginBottom: 20 }} />
            <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: C.teal, marginBottom: 12 }}>
              What's Included
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.01em", position: "relative", color: C.tealDark }}>
              Everything You Need, in One Simple Flow.
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "grid", gap: 14, position: "relative" }}>
              {[
                "Reviewed by qualified Shia scholars",
                "Legally valid in England & Wales",
                "General information on khums & kaffarah",
                "Example wording you can pass to your solicitor",
              ].map((item) => (
                <li key={item} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 15, lineHeight: 1.5 }}>
                  <span aria-hidden style={{
                    flexShrink: 0, width: 22, height: 22, borderRadius: "50%",
                    background: C.tealDark, color: C.white, fontSize: 14, fontWeight: 900,
                    display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1,
                  }}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 16, marginBottom: 0, fontSize: 14, color: C.muted, lineHeight: 1.6, position: "relative" }}>
              This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will.
            </p>
            <Link
              to="/questionnaire"
              preload="intent"
              data-cta="whats-included-begin-will"
              onClick={(e) => e.stopPropagation()}
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#A31C4A")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = C.burgundy)}
              style={{
                position: "relative",
                marginTop: 28,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: C.burgundy,
                color: C.white,
                fontWeight: 700,
                fontSize: 16,
                padding: "14px 26px",
                borderRadius: 999,
                textDecoration: "none",
                boxShadow: "0 10px 24px -12px rgba(192,35,87,0.5)",
                transition: "background-color 150ms",
              }}
            >
              Begin My Islamic Will
            </Link>
          </div>
        </Reveal>
      </div>

      <div className="max-w-6xl mx-auto">
        <p style={{ marginTop: "clamp(40px, 8vw, 72px)", fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.85)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          The service covers
        </p>


        {/* Timeline */}
        <div style={{ marginTop: 32, position: "relative" }}>
          {/* Desktop horizontal line */}
          <div
            aria-hidden
            className="hidden md:block"
            style={{
              position: "absolute",
              top: 34,
              left: "6%",
              right: "6%",
              height: 2,
              background: `linear-gradient(90deg, transparent 0%, ${C.teal} 12%, ${C.gold} 50%, ${C.teal} 88%, transparent 100%)`,
              opacity: 0.4,
            }}
          />
          <div className="grid md:grid-cols-4 gap-10 md:gap-8" style={{ position: "relative" }}>
            {steps.map((s, i) => (
              <Reveal key={s.t}>
                <div style={{ textAlign: "left" }}>
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: "50%",
                      background: C.white,
                      color: C.tealDark,
                      fontWeight: 900,
                      fontSize: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 24,
                      boxShadow: `0 12px 28px -10px rgba(0,0,0,0.35), 0 0 0 6px rgba(255,255,255,0.12)`,
                      letterSpacing: "0.02em",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: C.white, margin: 0, letterSpacing: "-0.01em" }}>
                    {s.t}
                  </h3>
                  <p style={{ marginTop: 10, fontSize: 15, color: "rgba(255,255,255,0.92)", lineHeight: 1.65 }}>{s.b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>


        <div
          className="flex flex-wrap items-center justify-center gap-4"
          style={{ marginTop: "clamp(28px, 5vw, 48px)" }}
        >
          <Link
            to="/questionnaire"
            preload="intent"
            data-cta="guided-write-will"
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#A31C4A")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = C.burgundy)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: C.burgundy,
              color: C.white,
              fontWeight: 700,
              fontSize: 16,
              padding: "14px 26px",
              borderRadius: 999,
              textDecoration: "none",
              boxShadow: "0 10px 24px -12px rgba(192,35,87,0.5)",
              transition: "background-color 150ms",
            }}
          >
            Write My Islamic Will
          </Link>
          {[
            { label: "Leave a Gift in My Will", onClick: callback.open, dataCta: "guided-leave-gift" },
            { label: "Request the Islamic Will guide", onClick: () => smoothScrollTo("guide"), dataCta: "guided-download-kit" },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              data-cta={b.dataCta}
              onClick={b.onClick}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = C.white; e.currentTarget.style.color = C.tealDark; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = C.white; }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "transparent",
                color: C.white,
                fontWeight: 700,
                fontSize: 16,
                padding: "14px 26px",
                borderRadius: 999,
                border: `2px solid ${C.white}`,
                cursor: "pointer",
                transition: "background-color 150ms",
              }}
            >
              {b.label}
            </button>
          ))}
        </div>

        <p
          className="mx-auto text-center"
          style={{ marginTop: 24, fontSize: 14, fontStyle: "italic", color: "rgba(255,255,255,0.85)", maxWidth: "62ch" }}
        >
          This service is suitable for estates based primarily in England and Wales. If your assets
          are based elsewhere, please speak to your own solicitor who specialises in Islamic
          Wills.
        </p>


      </div>
    </section>
  );
}


/* ============================================================
   BLOCK 8: WHERE YOUR LEGACY GOES, photographic tiles
   ============================================================ */
function Block8Impact() {
  const callback = useContext(CallbackCtx);
  const tiles = [
    {
      t: "A Well That Keeps Giving",
      b: "A share of your estate can fund a solar-powered water well that serves 200+ families for decades. One Will. Lifetimes of clean water.",
      img: impactWater,
      alt: "Two young girls in Bamyan, Afghanistan collecting clean water at a Zahra Trust water point",
      pos: "center",
    },
    {
      t: "An Orphan Cared For",
      b: "Your estate gift keeps an orphan cared for year after year, with education, meals and care, long after your lifetime.",
      img: impactOrphan,
      alt: "A young boy held in his mother's arms at a Zahra Trust distribution",
      pos: "center",
    },
    {
      t: "A Widow's Independence Restored",
      b: "Your bequest can fund vocational training for a widow, restoring her income and her dignity, year after year.",
      img: impactWidow,
      alt: "A widow at a sewing machine during Zahra Trust vocational training",
      pos: "center",
    },
    {
      t: "Emergency Relief That Arrives in Hours",
      b: "Your legacy gift makes speed possible, so aid reaches families within hours of a crisis, not weeks.",
      img: impactEmergency,
      alt: "A Zahra Trust field worker with children receiving emergency relief",
      pos: "center",
    },
  ];
  return (
    <section style={{ background: C.white, padding: "clamp(72px, 8vw, 96px) 24px clamp(48px, 5vw, 64px)" }}>
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center">
            <Eyebrow>The Impact of a Legacy</Eyebrow>
            <SectionHeading align="center" maxWidth="none">
              Your Impact as a Legacy of Zahra&nbsp;(SA) Donor
            </SectionHeading>
          </div>
        </Reveal>
        <div
          className="grid md:grid-cols-2 gap-6"
          style={{ marginTop: "clamp(32px, 6vw, 56px)", gridAutoRows: "1fr", alignItems: "stretch" }}
        >
          {tiles.map((t) => (
            <Reveal key={t.t} style={{ height: "100%", display: "block" }}>
              <div
                className="tzt-tile"
                style={{
                  height: "100%",
                  minHeight: 340,
                  border: `1px solid ${C.border}`,
                  boxShadow: "0 20px 40px -28px rgba(11,89,99,0.28)",
                }}
              >
                <img
                  className="tzt-tile-media"
                  src={t.img}
                  alt={t.alt}
                  loading="lazy"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: t.pos,
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.72) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 28,
                    right: 28,
                    bottom: 28,
                    color: C.white,
                  }}
                >
                  <h3
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      margin: 0,
                      letterSpacing: "-0.01em",
                      textShadow: "0 2px 12px rgba(0,0,0,0.35)",
                      display: "-webkit-box",
                      WebkitBoxOrient: "vertical",
                      WebkitLineClamp: 2,
                      overflow: "hidden",
                    }}
                  >
                    {t.t}
                  </h3>
                  <p
                    style={{
                      marginTop: 10,
                      fontSize: 15,
                      color: "rgba(255,255,255,0.94)",
                      lineHeight: 1.55,
                      display: "-webkit-box",
                      WebkitBoxOrient: "vertical",
                      WebkitLineClamp: 3,
                      overflow: "hidden",
                    }}
                  >
                    {t.b}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div
          className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 mx-auto"
          style={{ marginTop: "clamp(24px, 3vw, 32px)", maxWidth: "100%", width: "100%" }}
        >
          {willServiceApproved && (
            <Link
              to="/questionnaire"
              preload="intent"
              data-cta="impact-write-will"
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#A31C4A")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = C.burgundy)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: C.burgundy,
                color: C.white,
                fontWeight: 700,
                fontSize: 16,
                padding: "14px 26px",
                borderRadius: 999,
                textDecoration: "none",
                boxShadow: "0 10px 24px -12px rgba(192,35,87,0.5)",
                transition: "background-color 150ms",
              }}
            >
              Write My Islamic Will
            </Link>
          )}

          {[
            { label: "Leave a Gift in My Will", onClick: callback.open, dataCta: "impact-leave-gift" },
            { label: "Request the Islamic Will guide", onClick: () => smoothScrollTo("guide"), dataCta: "impact-download-kit" },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              className="w-full sm:w-auto"
              data-cta={b.dataCta}
              onClick={b.onClick}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.tealLight)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "transparent",
                color: C.tealDark,
                fontWeight: 700,
                fontSize: 16,
                padding: "14px 26px",
                borderRadius: 999,
                border: `2px solid ${C.tealDark}`,
                cursor: "pointer",
                transition: "background-color 150ms",
              }}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   BLOCK 9: VOICES, reusable testimonial carousel
   ============================================================ */
type Testimonial = {
  quote: string;
  name: string;
  age?: number;
  location?: string;
};

function initialsOf(name: string) {
  return name
    .replace(/&/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function TestimonialCarousel({
  testimonials,
  autoRotateMs = 8000,
}: {
  testimonials: Testimonial[];
  autoRotateMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;
  const hasMultiple = count > 1;
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!hasMultiple || paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, autoRotateMs);
    return () => window.clearInterval(id);
  }, [hasMultiple, paused, count, autoRotateMs]);

  const goTo = (i: number) => setIndex(((i % count) + count) % count);
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchStartX.current = null;
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Community testimonials"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="tzt-card"
      style={{
        marginTop: "clamp(32px, 6vw, 56px)",
        background: C.white,
        border: `1px solid ${C.border}`,
        borderRadius: 24,
        padding: "clamp(40px, 6vw, 80px) clamp(24px, 5vw, 72px)",
        maxWidth: 900,
        marginLeft: "auto",
        marginRight: "auto",
        textAlign: "center",
        boxShadow: "0 30px 80px -40px rgba(11,89,99,0.22)",
        position: "relative",
        outline: "none",
      }}
    >
      <div
        aria-hidden
        style={{ width: 56, height: 2, background: C.gold, margin: "0 auto 28px", borderRadius: 2 }}
      />
      <div
        aria-hidden
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 84,
          lineHeight: 0.8,
          color: C.teal,
          opacity: 0.18,
          height: 40,
        }}
      >
        “
      </div>

      <div style={{ position: "relative", minHeight: 220 }}>
        {testimonials.map((t, i) => {
          const active = i === index;
          return (
            <div
              key={i}
              aria-hidden={!active}
              style={{
                position: active ? "relative" : "absolute",
                inset: active ? undefined : 0,
                opacity: active ? 1 : 0,
                transition: "opacity 700ms ease",
                pointerEvents: active ? "auto" : "none",
              }}
            >
              <p
                style={{
                  margin: "12px auto 0",
                  fontStyle: "italic",
                  fontSize: "clamp(20px, 2.2vw, 26px)",
                  lineHeight: 1.55,
                  color: C.ink,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  maxWidth: 720,
                }}
              >
                {t.quote}
              </p>
              <div
                style={{
                  marginTop: 36,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  aria-hidden
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 999,
                    background: C.tealLight,
                    color: C.tealDark,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 15,
                    letterSpacing: "0.05em",
                    border: `1px solid ${C.border}`,
                  }}
                >
                  {initialsOf(t.name)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: C.ink, fontSize: 15, letterSpacing: "0.02em" }}>
                    {t.name}
                    {t.age ? <span style={{ color: C.muted, fontWeight: 400 }}>, {t.age}</span> : null}
                  </div>
                  {t.location && (
                    <div style={{ marginTop: 4, color: C.muted, fontSize: 14 }}>{t.location}</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {hasMultiple && (
        <>
          <div style={{ marginTop: "clamp(24px, 5vw, 40px)", display: "flex", justifyContent: "center", gap: 10 }}>
            {testimonials.map((_, i) => (
              <button
                key={i}
                aria-label={`Show testimonial ${i + 1}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
                style={{
                  width: i === index ? 24 : 8,
                  height: 8,
                  borderRadius: 999,
                  background: i === index ? C.teal : C.border,
                  transition: "width 200ms ease, background 200ms ease",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              />
            ))}
          </div>
          <button aria-label="Previous testimonial" onClick={prev} style={carouselArrowStyle("left")}>
            ‹
          </button>
          <button aria-label="Next testimonial" onClick={next} style={carouselArrowStyle("right")}>
            ›
          </button>
        </>
      )}
    </div>
  );
}

function carouselArrowStyle(side: "left" | "right"): React.CSSProperties {
  return {
    position: "absolute",
    top: "50%",
    [side]: 16,
    transform: "translateY(-50%)",
    width: 44,
    height: 44,
    borderRadius: 999,
    border: `1px solid ${C.border}`,
    background: C.white,
    color: C.teal,
    fontSize: 24,
    lineHeight: 1,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 24px -14px rgba(11,89,99,0.3)",
  };
}

function Block9Voices() {
  // PLACEHOLDER. Khalil to supply the exact testimonial copy via Slack.
  // Donor attribution is initials only ("K. T.") to protect identity.
  // Gated: the quote below is placeholder copy, not a real supporter quote.
  if (!testimonialApproved) return null;

  const t = {
    quote:
      "I always wanted my faith to guide how I provide for my family after I'm gone. Including The Zahra Trust in my Will meant I could protect my children's inheritance and still leave something that continues to help others for years to come. It gives me peace of mind knowing that this sadaqah jariyah will carry on long after me.",
    name: "K. T.",
    location: "United Kingdom",
  };

  return (
    <section style={{ backgroundColor: C.tealLight, padding: "clamp(88px, 10vw, 120px) 24px" }}>
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <Eyebrow>Stories From Your Community</Eyebrow>
            <SectionHeading align="center">
              Why One Zahra Trust Donor Decided to Leave a Gift in Her Will.
            </SectionHeading>
          </div>
        </Reveal>

        <Reveal>
          <article
            className="tzt-card tzt-testimonial"
            style={{
              marginTop: "clamp(32px, 6vw, 56px)",
              background: C.white,
              border: `1px solid ${C.border}`,
              borderRadius: 16,
              padding: "clamp(28px, 6vw, 72px)",
              boxShadow: "0 30px 80px -40px rgba(11,89,99,0.22)",
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "clamp(24px, 5vw, 56px)",
              alignItems: "center",
            }}
          >

            <div
              aria-hidden
              style={{
                width: 96,
                height: 96,
                borderRadius: 999,
                background: C.tealLight,
                color: C.tealDark,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 28,
                letterSpacing: "0.05em",
                border: `1px solid ${C.border}`,
                flexShrink: 0,
              }}
            >
              {initialsOf(t.name)}
            </div>
            <div>
              <div
                aria-hidden
                style={{ width: 48, height: 2, background: C.teal, borderRadius: 2, marginBottom: 20 }}
              />
              <p
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontStyle: "italic",
                  fontSize: "clamp(19px, 2.1vw, 24px)",
                  lineHeight: 1.55,
                  color: C.ink,
                  margin: 0,
                }}
              >
                “{t.quote}”
              </p>
              <div style={{ marginTop: 24, fontWeight: 700, color: C.ink, fontSize: 15 }}>
                {t.name}
                <span style={{ color: C.muted, fontWeight: 400 }}>, Legacy of Zahra (SA) Donor</span>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}


/* ============================================================
   BLOCK 10: FAQ ACCORDION
   ============================================================ */
function Block10FAQ() {
  const faqs = [
    {
      q: "Do I need to be wealthy to leave a gift?",
      a: "No. There is no minimum amount. Even 1% of a modest estate is a meaningful act. A gift in your Will reflects your values, not your bank balance.",
    },
    {
      q: "Will leaving a gift affect what my family receives?",
      a: "Not meaningfully. Under Islamic inheritance law, a charitable gift comes from a separate portion of the estate, up to one third, which is distinct from the fixed family shares set out in the Quran. This is general information and is not tax or legal advice. Please speak to a qualified solicitor or tax adviser about your own position.",
    },
    {
      q: "Is this Shia compliant?",
      a: willServiceApproved
        ? "Yes. The Zahra Trust's legacy programme has been developed in line with Shia jurisprudence. The Islamic Will service on this page is specifically built for the Shia community, not adapted from a Sunni template. If you have specific questions about how Islamic inheritance rules apply to your situation, please speak to a qualified scholar or your own solicitor."
        : "Yes. The Zahra Trust's legacy programme has been developed in line with Shia jurisprudence. If you have specific questions about how Islamic inheritance rules apply to your situation, please speak to a qualified scholar or your own solicitor.",
    },
    {
      q: "How do I actually do this?",
      a: willServiceApproved
        ? exampleWordingAvailable
          ? "There are two ways. Use the Islamic Will service on this page, which takes around 20 minutes. Or, if you already have a Will, contact your own solicitor, give them the registered charity number (1129501) and the example wording on this page. This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will."
          : "There are two ways. Use the Islamic Will service on this page, which takes around 20 minutes. Or, if you already have a Will, contact your own solicitor and give them the registered charity number (1129501). We always recommend you speak to your own solicitor before making or changing your Will."
        : exampleWordingAvailable
          ? "Contact your own solicitor, give them the registered charity number (1129501) and the example wording on this page. This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will."
          : "Contact your own solicitor and give them the registered charity number (1129501). We always recommend you speak to your own solicitor before making or changing your Will.",
    },

    {
      q: "Can I change my mind later?",
      a: "Yes. A Will is not fixed. It can be updated at any time. Including a gift now does not lock you in.",
    },
    {
      q: "What is the difference between an Islamic Will and a regular Will?",
      a: "A regular Will under English law lets you leave your estate to anyone you choose. An Islamic Will follows the Quran's rules of inheritance for your family's fixed shares, and uses the remaining one third for your personal bequests and charitable gifts. A properly drafted Islamic Will is both legally valid under English law and compliant with Shia fiqh.",
    },
    {
      q: "Can I include a waqf (endowment) in my Will?",
      a: "Yes. A waqf is a charitable endowment, assets held in perpetuity so that the income or benefit continues indefinitely. It is one of the most powerful forms of sadaqah jariyah available through estate planning. Our team can tell you about the causes a waqf would support. Please speak to your own solicitor about including a waqf in your Will.",
    },
    {
      q: "What is a Will?",
      a: "A Will is a legal document that sets out what should happen to your estate, your money, property, and possessions, after you pass away. It also lets you name guardians for your children, appoint executors you trust to carry out your wishes, and record any personal or charitable gifts. For a Muslim, it is also the place where you record your religious duties, such as outstanding prayers, fasts, khums, kaffarah, and any charitable bequests from your one third.",
    },
    {
      q: "Who can make a Will?",
      a: "Anyone aged 18 or over who is of sound mind can make a Will in England and Wales. You do not need to own a house, have savings, or be at a certain stage of life. If you have people you love, duties to settle, or an intention to leave sadaqah jariyah, you have reason to write a Will.",
    },
    ...(willServiceApproved
      ? [
          {
            q: "Why is my Islamic Will legally valid?",
            a: "The Islamic Will produced through our service is structured to meet the requirements of the Wills Act 1837 in England and Wales, so it is legally binding under UK law. At the same time, its structure follows Shia jurisprudence: your family's fixed inheritance shares are respected, and your charitable and personal bequests are drawn from the one third that Islamic law leaves in your hands. It is one document that satisfies both.",
          },
        ]
      : []),

    {
      q: "Can I leave a gift to The Zahra Trust in my Will?",
      a: exampleWordingAvailable
        ? "Yes. You can leave a fixed sum, a specific item, a percentage of your estate, or the residue after other gifts have been made. Our team can share example wording you can pass to your solicitor, along with the registered charity number (1129501). This is example wording only and is not legal advice. We always recommend you speak to your own solicitor before making or changing your Will."
        : "Yes. You can leave a fixed sum, a specific item, a percentage of your estate, or the residue after other gifts have been made. Our team can share the registered charity number (1129501) with you. We always recommend you speak to your own solicitor before making or changing your Will.",
    },
    {
      q: "Can I leave gifts to people who don't receive a fixed inheritance share?",
      a: "Yes. Under Islamic law, up to one third of your estate is yours to direct freely. You can use that portion to remember a friend, a carer, an adopted child, a grandchild, a neighbour, or anyone else who is not entitled to a fixed share of your inheritance. It is a way to honour relationships that the fixed shares alone do not cover.",
    },
    {
      q: "How are charitable gifts treated for tax?",
      a: "The section \"How Charitable Gifts Are Treated for Tax\" further up this page sets out the general position in England and Wales and links to the HM Revenue and Customs guidance on GOV.UK. This is general information and is not tax or legal advice. Tax treatment depends on individual circumstances and can change. Please speak to a qualified solicitor or tax adviser about your own position.",
    },
    {
      q: "Can a Will be updated after it is written?",
      a: "A Will is not fixed. It can be updated at any time, either by writing a new one or by adding a formal amendment called a codicil. Wills are commonly reviewed after major life events such as a marriage, a birth, a house move or a change in financial circumstances. Your solicitor can advise on when a review is appropriate for you.",
    },

  ];


  const [open, setOpen] = useState<number | null>(0);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);

  return (
    <section id="faq" style={{ background: C.tealLight, padding: "clamp(88px, 10vw, 120px) 24px" }}>
      <div className="max-w-3xl mx-auto">
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <Eyebrow>Questions</Eyebrow>
            <SectionHeading align="center">Questions & Practical Details</SectionHeading>
          </div>
        </Reveal>
        <div role="list" aria-label="Frequently asked questions" style={{ marginTop: "clamp(32px, 6vw, 56px)", display: "grid", gap: 12 }}>
          {faqs.map((f, i) => {
            const isOpen = open === i;
            const contentHeight = contentRefs.current[i]?.scrollHeight ?? 0;
            return (
              <Reveal key={f.q}>
                <div
                  role="listitem"
                  style={{
                    background: C.white,
                    border: `1px solid ${isOpen ? C.teal : C.border}`,
                    borderRadius: 14,
                    boxShadow: isOpen ? "0 12px 30px -18px rgba(11,89,99,0.25)" : "0 2px 8px -4px rgba(11,89,99,0.08)",
                    transition: "border-color 200ms, box-shadow 200ms",
                    overflow: "hidden",
                  }}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "22px 24px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 20,
                      background: "none",
                      color: isOpen ? C.tealDark : C.ink,
                      fontWeight: 700,
                      fontSize: 17,
                      fontFamily: FONT,
                      letterSpacing: "-0.005em",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <span>{f.q}</span>
                    <span
                      aria-hidden="true"
                      style={{
                        flexShrink: 0,
                        width: 34, height: 34, borderRadius: "50%",
                        background: isOpen ? C.teal : C.tealLight,
                        color: isOpen ? C.white : C.tealDark,
                        transform: isOpen ? "rotate(45deg)" : "none",
                        transition: "transform 250ms ease, background-color 200ms",
                        fontSize: 22, lineHeight: 1, fontWeight: 400,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      +
                    </span>
                  </button>
                  <div
                    style={{
                      maxHeight: isOpen ? contentHeight : 0,
                      overflow: "hidden",
                      transition: "max-height 350ms ease",
                    }}
                  >
                    <div
                      ref={(el) => { contentRefs.current[i] = el; }}
                      style={{
                        padding: "0 24px 24px",
                        fontSize: 16,
                        color: C.ink,
                        lineHeight: 1.75,
                      }}
                    >
                      {f.a}
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}




/* ============================================================
   BOTTOM CTAs: three cards replacing the stacked bands
   ============================================================ */
function BlockBottomCTAs() {
  const callback = useContext(CallbackCtx);
  const cards = buildPathwayCards();
  return (
    <section id="download-guide" style={{ background: C.tealDark, padding: "clamp(88px, 10vw, 120px) 24px" }}>
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center">
            <Eyebrow tone="white">Get Started Now</Eyebrow>
            <SectionHeading light align="center">Leave a Legacy of Zahra (SA) Today</SectionHeading>
          </div>
        </Reveal>
        <div style={{ marginTop: "clamp(32px, 6vw, 56px)" }}>
          <ThreeCTACards cards={cards} onCallback={callback.open} />
        </div>
      </div>
    </section>
  );
}


/* ============================================================
   BLOCK 13: FOOTER
   ============================================================ */
function Block13Footer() {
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
        { label: "Legacy of Zahra (SA)", href: "/" },
        { label: "zahratrust.com", href: "https://zahratrust.com" },
      ],
    },
    {
      heading: "Policies",
      links: [
        { label: "Privacy Policy", href: "https://zahratrust.com/privacy-policy/" },
        { label: "Cookie Policy", href: "https://zahratrust.com/cookie-policy/" },
        { label: "Safeguarding", href: "https://zahratrust.com/safeguarding/" },
        { label: "Terms & Conditions", href: "https://zahratrust.com/terms-and-conditions/" },
        {
          label: "Charity Commission (1129501)",
          href: "https://register-of-charities.charitycommission.gov.uk/charity-search?p_p_id=uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet&_uk_gov_ccew_onereg_charitydetails_web_portlet_CharityDetailsPortlet_organisationNumber=1129501",
        },
      ],
    },
  ];

  const socials: Array<{ label: string; href: string }> = [
    { label: "Facebook", href: "https://www.facebook.com/thezahratrust" },
    { label: "Instagram", href: "https://www.instagram.com/thezahratrust" },
    { label: "YouTube", href: "https://www.youtube.com/@thezahratrust" },
    { label: "Twitter", href: "https://twitter.com/thezahratrust" },
  ];

  const linkStyle: CSSProperties = {
    color: "rgba(255,255,255,0.75)",
    textDecoration: "none",
    fontSize: 14,
    lineHeight: 1.6,
  };

  return (
    <footer style={{ background: C.tealDark, padding: "72px 24px 32px", color: "rgba(255,255,255,0.75)", fontSize: 14 }}>
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-5 gap-10 md:gap-12">
          <div className="md:col-span-2">
            <img
              src={zahraLogo.url}
              alt="The Zahra Trust"
              style={{ height: 56, width: "auto", display: "block", filter: "brightness(0) invert(1)" }}
            />
            <p style={{ marginTop: 22, lineHeight: 1.7, maxWidth: 360 }}>
              The Zahra Trust is a registered charity in England and Wales,
              charity number 1129501. We deliver aid to orphans, widows and
              families in need, with 91% of every pound reaching those we serve.
            </p>
            <p style={{ marginTop: 12, lineHeight: 1.7, maxWidth: 360 }}>
              Holds ECOSOC consultative status with the United Nations.
            </p>
            <FooterEntityDetails style={{ marginTop: 12, lineHeight: 1.7, maxWidth: 360 }} />

            <p style={{ marginTop: 16, lineHeight: 1.7, maxWidth: 360 }}>
              <a href="https://zahratrust.com/contact-us/" style={{ ...linkStyle, fontWeight: 700 }}>
                Get in touch →
              </a>
            </p>
            <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a
                href="https://apps.apple.com/gb/app/the-zahra-trust/id1608380682"
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...linkStyle, fontWeight: 700, border: "1px solid rgba(255,255,255,0.25)", padding: "6px 12px", borderRadius: 6 }}
              >
                App Store
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.elintminds.zahra&hl=en"
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...linkStyle, fontWeight: 700, border: "1px solid rgba(255,255,255,0.25)", padding: "6px 12px", borderRadius: 6 }}
              >
                Google Play
              </a>
            </div>
            <div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 14 }}>
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...linkStyle, fontWeight: 700 }}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.heading}>
              <h4 style={{ color: C.white, fontSize: 14, fontWeight: 700, margin: 0, letterSpacing: "0.22em", textTransform: "uppercase" }}>
                {col.heading}
              </h4>
              <ul style={{ marginTop: 18, display: "grid", gap: 10, listStyle: "none", padding: 0 }}>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} style={linkStyle}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: "clamp(32px, 6vw, 56px)",
            paddingTop: 22,
            borderTop: `1px solid rgba(255,255,255,0.15)`,
            fontSize: 14,
            color: "rgba(255,255,255,0.55)",
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "space-between",
          }}
        >
          <span>© The Zahra Trust. Registered charity in England and Wales, number 1129501.</span>
          <span>Legacy of Zahra (SA), a service of The Zahra Trust.</span>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   Named contact section (gated by namedContactApproved)
   ============================================================ */

const CONTACT_EMAIL = "legacy@zahratrust.com";

function BlockNamedContact() {
  const [previewOverride, setPreviewOverride] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "contact") setPreviewOverride(true);
  }, []);

  if (!namedContactApproved && !previewOverride) return null;

  return (
    <section
      id="speak-to-our-team"
      style={{
        margin: 0,
        background: "linear-gradient(90deg, #00A6A7 0%, #0A7285 100%)",
        padding: "clamp(56px, 7vw, 80px) 24px",
      }}
    >
      <div
        className="max-w-5xl mx-auto grid gap-8 md:gap-12 items-center"
        style={{ gridTemplateColumns: "minmax(0, 1fr)" }}
      >
        <div
          className="tzt-contact-grid"
          style={{
            display: "grid",
            gap: 32,
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", justifyContent: "center" }}>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              aria-label="Email the team about leaving a gift"
              className="tzt-contact-portrait"
              style={{
                display: "block",
                width: 160,
                height: 160,
                minWidth: 44,
                minHeight: 44,
                borderRadius: "50%",
                overflow: "hidden",
                border: `4px solid ${C.white}`,
                boxShadow: "0 12px 30px -14px rgba(0,0,0,0.45)",
                cursor: "pointer",
              }}
            >
              <img
                src={fatimaPortrait.url}
                alt="Fatima Gulamali, Donor Relations at The Zahra Trust"
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: "50%" }}
              />
            </a>
          </div>

          <div style={{ minWidth: 0 }}>
            <Eyebrow tone="white">Speak to Our Team</Eyebrow>
            <SectionHeading light>Questions About Our Work?</SectionHeading>
            <p
              style={{
                margin: "18px 0 0",
                fontSize: 18,
                fontWeight: 700,
                color: C.white,
                fontFamily: FONT,
              }}
            >
              Fatima Gulamali
            </p>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: 15,
                color: "rgba(255,255,255,0.88)",
                fontFamily: FONT,
              }}
            >
              Donor Relations, The Zahra Trust
            </p>
            <p
              style={{
                margin: "18px 0 0",
                maxWidth: "65ch",
                fontSize: 16,
                lineHeight: 1.75,
                color: "rgba(255,255,255,0.95)",
                fontFamily: FONT,
              }}
            >
              Fatima can tell you about our work and the programmes your gift would support. For
              questions about your Will, your estate or your tax position, please speak to your own
              solicitor or adviser.
            </p>

            <div style={{ marginTop: 24 }}>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 48,
                  padding: "12px 28px",
                  borderRadius: 999,
                  background: C.white,
                  color: C.tealDark,
                  fontSize: 16,
                  fontWeight: 700,
                  fontFamily: FONT,
                  textDecoration: "none",
                }}
              >
                Contact the Team
              </a>
            </div>

            <p
              style={{
                margin: "14px 0 0",
                display: "flex",
                alignItems: "center",
                minHeight: 44,
                fontSize: 15,
                color: "rgba(255,255,255,0.85)",
                fontFamily: FONT,
                userSelect: "text",
              }}
            >
              {CONTACT_EMAIL}
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .tzt-contact-grid { grid-template-columns: 160px minmax(0, 1fr); gap: 40px; }
          .tzt-contact-grid > div:first-child { justify-content: flex-start; }
        }
        .tzt-contact-portrait { transition: transform 200ms ease, box-shadow 200ms ease; }
        .tzt-contact-portrait:hover { transform: translateY(-3px); box-shadow: 0 18px 38px -16px rgba(0,0,0,0.5); }
      `}</style>
    </section>
  );
}
