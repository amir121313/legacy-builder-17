import { useState, type CSSProperties } from "react";
import { isResolved, unresolvedPlaceholders } from "../config/flags";

/**
 * Compliance components for the Legacy of Zahra landing page.
 *
 * Everything here is deliberately region scoped. No global entity name is used
 * across regions: the entity details below belong to the UK region only.
 */

/**
 * Colours and type come from src/styles/tzt-tokens.css so this module cannot
 * drift away from the rest of the page. It previously carried its own palette
 * (ink #12333A, muted #5B7076, tealDark #0B5963) and asked for Poppins, a font
 * the page never loads, so every string here rendered in the fallback sans while
 * the rest of the page rendered in Lato and Open Sans.
 */
/**
 * Developer diagnostics for the gating in this module.
 *
 * Every warning here says the same kind of thing: a surface refused to render
 * because a placeholder is unresolved. That is useful to whoever is wiring the
 * content up and useless to a visitor, so it is stripped from production builds
 * rather than printed into the console of a live charity website on every page
 * load. import.meta.env.DEV is a compile-time constant, so these calls and their
 * message strings are removed entirely by the bundler.
 */
function devWarn(...args: unknown[]): void {
  if (import.meta.env.DEV) console.warn(...args);
}

const FONT = "var(--tzt-font-sans)";

const C = {
  ink: "var(--tzt-ink)",
  muted: "var(--tzt-slate)",
  tealDark: "var(--tzt-teal-deep)",
  tealLight: "var(--tzt-mint-soft)",
  white: "var(--tzt-paper)",
  border: "var(--tzt-line)",
};

export const PLACEHOLDER_PROVIDER = "AWAITING PROVIDER FROM ARJ";
export const PLACEHOLDER_ADDRESS = "AWAITING REGISTERED ADDRESS FROM ARJ";
export const PLACEHOLDER_TEAM_QUOTE = "AWAITING TEAM QUOTE FROM ARJ";
export const PLACEHOLDER_TEAM_QUOTE_ATTRIBUTION = "AWAITING TEAM QUOTE ATTRIBUTION FROM ARJ";

/** UK region registered entity details. Do not reuse for other regions. */
export const UK_ENTITY = {
  legalName: "The Zahra Trust",
  registrationNumber: "Registered charity number 1129501, company number 06842695",
  registeredAddress: PLACEHOLDER_ADDRESS,
  jurisdiction: "England and Wales",
};

/* ============================================================
   Scholar attribution (single content variable, flagged off)
   ============================================================ */

export const scholarAttributionApproved = false;

export const scholarAttribution: {
  name: string;
  title: string;
  ruling: string;
} | null = null;

export function ScholarAttribution() {
  if (!scholarAttributionApproved || !scholarAttribution) return null;
  return (
    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: C.ink, fontFamily: FONT }}>
      <strong>
        {scholarAttribution.title} {scholarAttribution.name}
      </strong>
      : {scholarAttribution.ruling}
    </p>
  );
}

/* ============================================================
   Provider list
   ============================================================ */

export interface AdviceProvider {
  name: string;
  description: string;
  href?: string;
}

/**
 * Provider routes are supplied per region. None have been confirmed yet, so
 * visible placeholders are shown.
 */
export const UK_ADVICE_PROVIDERS: AdviceProvider[] = [
  {
    name: PLACEHOLDER_PROVIDER,
    description: "Route for finding an independent, regulated solicitor to be confirmed.",
  },
  {
    name: PLACEHOLDER_PROVIDER,
    description: "Second route for finding an independent, regulated solicitor to be confirmed.",
  },
];

export function ProviderList({ providers }: { providers: AdviceProvider[] }) {
  if (providers.length < 2) {
    devWarn("[ProviderList] Refusing to render: at least two providers must be configured.");
    return null;
  }
  const unresolved = providers
    .map((p, i) => (isResolved(p.name) ? null : `providers[${i}].name`))
    .filter(Boolean) as string[];
  if (unresolved.length > 0) {
    devWarn(
      `[ProviderList] Refusing to render: unresolved placeholder(s): ${unresolved.join(", ")}.`,
    );
    return null;
  }

  return (
    <ul
      style={{
        listStyle: "none",
        padding: 0,
        margin: "24px 0 0",
        display: "grid",
        gap: 14,
      }}
    >
      {providers.map((p, i) => (
        <li
          key={`${p.name}-${i}`}
          style={{
            border: `1px solid ${C.border}`,
            borderRadius: 12,
            padding: "18px 20px",
            background: C.white,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, color: C.tealDark, fontFamily: FONT }}>
            {p.name}
          </div>
          <p
            style={{
              margin: "8px 0 0",
              fontSize: 15,
              lineHeight: 1.65,
              color: C.ink,
              fontFamily: FONT,
            }}
          >
            {p.description}
          </p>
          {p.href ? (
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 10,
                fontSize: 15,
                fontWeight: 700,
                color: C.tealDark,
                textDecoration: "underline",
                fontFamily: FONT,
              }}
            >
              Visit website
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/* ============================================================
   Independent advice section
   ============================================================ */

/**
 * @param embedded  When true, renders without its own <section> wrapper and
 *                  without the heading, for use as step two of "How it works".
 *                  Folding it in removes a whole section of what is
 *                  substantively a disclaimer from between the reader and the
 *                  ask, while keeping every disclosure it makes. The standalone
 *                  form is retained so the anchor #independent-advice does not
 *                  break for anyone who has linked to it.
 */
export function IndependentAdviceSection({ embedded = false }: { embedded?: boolean } = {}) {
  // The section always renders. Only the provider list is suppressed while
  // fewer than two resolved providers are configured, and the lead in
  // sentence changes so it never points at a list that is not there.
  const unresolved = UK_ADVICE_PROVIDERS.map((p, i) =>
    isResolved(p.name) ? null : `UK_ADVICE_PROVIDERS[${i}].name`,
  ).filter(Boolean) as string[];
  const showProviders = UK_ADVICE_PROVIDERS.length >= 2 && unresolved.length === 0;
  if (!showProviders) {
    devWarn(
      `[IndependentAdviceSection] Provider list hidden: ${
        unresolved.length > 0
          ? `unresolved placeholder(s): ${unresolved.join(", ")}`
          : "fewer than two providers configured"
      }. Section copy still renders.`,
    );
  }
  /*
   * Reframed to lead with what the reader gains rather than what we cannot do.
   *
   * Every disclosure the previous version made is still here, word for word in
   * substance: no advice on your Will, estate or tax position, we do not draft
   * wills, speak to your own solicitor, no firm recommended, no payment
   * received. What changed is the order. Leading with "We are not able to advise
   * you" makes the most reassuring fact on the page, that the person drafting
   * your Will answers to you and not to us, read as a limitation. Leading with
   * "acting only for you" makes the same fact read as integrity, which is what
   * it is, and it is exactly the structural difference ARJ identified between
   * this flow and Macmillan's.
   */
  const body = (
    <>
      {embedded ? null : (
        <>
          <p className="tzt-eyebrow">Your solicitor, not ours</p>
          <h2 className="tzt-h2">Independent advice, acting only for you.</h2>
        </>
      )}
      <p
        style={{
          marginTop: 18,
          fontSize: 16,
          lineHeight: 1.75,
          color: C.ink,
          fontFamily: FONT,
          maxWidth: "66ch",
        }}
      >
        Your Will is drafted by a solicitor you choose, who acts only for you and on your
        instructions. That is deliberate. The Zahra Trust does not draft wills, and we are not able
        to advise you on your Will, your estate or your tax position, so the person holding the pen
        has no interest in what you decide.{" "}
        {showProviders
          ? "If you do not already have a solicitor, the organisations below can help you find one who is independent and regulated."
          : "If you do not already have a solicitor, you can find one who is independent and regulated through the Law Society of England and Wales or the Solicitors Regulation Authority."}
      </p>
      {showProviders ? <ProviderList providers={UK_ADVICE_PROVIDERS} /> : null}
      {!showProviders ? (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "20px 0 0",
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <li>
            <a
              className="tzt-btn tzt-btn-ghost tzt-btn-inline"
              href="https://solicitors.lawsociety.org.uk/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Find a solicitor: The Law Society
            </a>
          </li>
          <li>
            <a
              className="tzt-btn tzt-btn-ghost tzt-btn-inline"
              href="https://www.sra.org.uk/consumers/register/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Check a solicitor: the SRA register
            </a>
          </li>
        </ul>
      ) : null}
      <p
        style={{
          marginTop: 18,
          fontSize: 14,
          lineHeight: 1.65,
          color: C.muted,
          fontFamily: FONT,
        }}
      >
        We do not recommend any particular firm and we do not receive any payment for these
        referrals.
      </p>
    </>
  );

  if (embedded) return <div className="tzt-advice-embedded">{body}</div>;

  return (
    <section id="independent-advice" className="tzt-sec tzt-mint">
      <div className="tzt-wrap tzt-wrap-narrow">{body}</div>
    </section>
  );
}

/* ============================================================
   Team quote (gated)
   ============================================================ */

/**
 * A quote attributed to The Zahra Trust team has to be a real quote supplied by
 * The Zahra Trust. Nothing may be written on their behalf and presented as
 * theirs, so this follows the same placeholder convention as the provider list:
 * while the value is unresolved the surface renders nothing at all.
 *
 * To enable: replace both strings and the section appears. Nothing else changes.
 */
export const TEAM_QUOTE: { quote: string; attribution: string } | null = {
  quote: PLACEHOLDER_TEAM_QUOTE,
  attribution: PLACEHOLDER_TEAM_QUOTE_ATTRIBUTION,
};

export const teamQuoteAvailable =
  TEAM_QUOTE !== null && isResolved(TEAM_QUOTE.quote, TEAM_QUOTE.attribution);

/* ============================================================
   Persistent "Important information" block
   ============================================================ */

export const IMPORTANT_INFORMATION_TEXT =
  "The information on this page is general information about leaving a gift in your Will. It is not legal, tax or financial advice, and it is not a recommendation to make any particular gift or investment. The Zahra Trust does not draft wills and does not provide legal, tax or financial advice. Please take independent professional advice before making or changing your Will.";

export function ImportantInformation({ style }: { style?: CSSProperties }) {
  return (
    <div
      className="tzt-important-info"
      style={{
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        background: C.white,
        padding: "22px 24px",
        ...style,
      }}
    >
      <h3
        style={{
          margin: 0,
          fontSize: 16,
          fontWeight: 800,
          color: C.tealDark,
          fontFamily: FONT,
        }}
      >
        Important Information
      </h3>
      <p
        style={{
          margin: "10px 0 0",
          fontSize: 14,
          lineHeight: 1.7,
          color: C.ink,
          fontFamily: FONT,
        }}
      >
        {IMPORTANT_INFORMATION_TEXT}
      </p>
    </div>
  );
}

export function ImportantInformationSection() {
  return (
    <section style={{ background: C.tealLight, padding: "clamp(32px, 5vw, 56px) 24px" }}>
      <div className="max-w-4xl mx-auto">
        <ImportantInformation />
      </div>
    </section>
  );
}

/* ============================================================
   Entity detail resolution
   ============================================================ */

/**
 * Any block that prints the registered entity details must call this first.
 * If the legal name, registration number or registered address is still a
 * placeholder, the block refuses to render and logs a build warning naming
 * the offending placeholder, exactly as ProviderList does.
 */
export function unresolvedEntityFields(): string[] {
  return unresolvedPlaceholders({
    "UK_ENTITY.legalName": UK_ENTITY.legalName,
    "UK_ENTITY.registrationNumber": UK_ENTITY.registrationNumber,
    "UK_ENTITY.registeredAddress": UK_ENTITY.registeredAddress,
  });
}

/**
 * Footer registered entity line. Always renders the legal name and the
 * registration numbers when those are resolved. Only the registered office
 * sentence is suppressed while the address placeholder is unresolved.
 */
export function FooterEntityDetails({ style }: { style?: CSSProperties }) {
  const showName = isResolved(UK_ENTITY.legalName);
  const showRegistration = isResolved(UK_ENTITY.registrationNumber);
  const showAddress = isResolved(UK_ENTITY.registeredAddress);
  if (!showAddress) {
    devWarn(
      "[FooterEntityDetails] Registered office line hidden: unresolved placeholder(s): UK_ENTITY.registeredAddress.",
    );
  }
  if (!showName && !showRegistration) {
    devWarn(
      "[FooterEntityDetails] Refusing to render: unresolved placeholder(s): UK_ENTITY.legalName, UK_ENTITY.registrationNumber.",
    );
    return null;
  }
  return (
    <p style={style}>
      {showName ? `${UK_ENTITY.legalName}. ` : null}
      {showRegistration ? `${UK_ENTITY.registrationNumber}. ` : null}
      {showAddress ? `Registered office: ${UK_ENTITY.registeredAddress}. ` : null}
      Registered in {UK_ENTITY.jurisdiction}.
    </p>
  );
}

/* ============================================================
   Example wording block
   ============================================================ */

/**
 * True when the legal name and registration number are resolved. The
 * registered address is not required: the wording falls back to a shorter
 * form without it.
 */
export const exampleWordingAvailable = isResolved(
  UK_ENTITY.legalName,
  UK_ENTITY.registrationNumber,
);

export function ExampleWordingBlock() {
  const [copied, setCopied] = useState(false);
  const hasAddress = isResolved(UK_ENTITY.registeredAddress);
  const wording = hasAddress
    ? `I give to ${UK_ENTITY.legalName}, of ${UK_ENTITY.registeredAddress}, ${UK_ENTITY.registrationNumber}, the sum of GBP ______ (or ______ per cent of my residuary estate) for its general charitable purposes.`
    : "I give to The Zahra Trust, registered charity number 1129501, the sum of GBP ______ (or ______ per cent of my residuary estate) for its general charitable purposes.";

  async function copy() {
    try {
      await navigator.clipboard.writeText(wording);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  if (!hasAddress) {
    devWarn(
      "[ExampleWordingBlock] Registered address unresolved: UK_ENTITY.registeredAddress. Using shortened example wording.",
    );
  }

  if (!exampleWordingAvailable) {
    devWarn(
      "[ExampleWordingBlock] Refusing to render: unresolved placeholder(s): UK_ENTITY.legalName, UK_ENTITY.registrationNumber.",
    );
    return null;
  }

  return (
    <div
      style={{
        marginTop: 28,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        background: C.white,
        padding: "22px 24px",
      }}
    >
      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: C.tealDark, fontFamily: FONT }}>
        Example Wording for Your Solicitor
      </h3>
      <p
        style={{
          margin: "12px 0 0",
          fontSize: 15,
          lineHeight: 1.7,
          color: C.ink,
          fontFamily: FONT,
        }}
      >
        If you decide to include The Zahra Trust, your solicitor will need our full legal name,
        registered address and registration number. You can pass them the wording below.
      </p>
      <div
        style={{
          marginTop: 16,
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          background: C.tealLight,
          padding: "18px 20px",
        }}
      >
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: C.ink, fontFamily: FONT }}>
          {wording}
        </p>
        <button
          type="button"
          onClick={copy}
          style={{
            marginTop: 14,
            background: C.tealDark,
            color: C.white,
            border: "none",
            borderRadius: 8,
            padding: "10px 18px",
            fontSize: 14,
            fontWeight: 700,
            fontFamily: FONT,
            cursor: "pointer",
            minHeight: 44,
          }}
        >
          {copied ? "Copied" : "Copy Wording"}
        </button>
      </div>
      <p
        style={{
          margin: "14px 0 0",
          fontSize: 14,
          lineHeight: 1.65,
          color: C.muted,
          fontFamily: FONT,
        }}
      >
        This is example wording only. It is not legal advice and it has not been drafted for your
        circumstances. Your solicitor should draft the clause that goes into your Will.
      </p>
    </div>
  );
}

/* ============================================================
   Solicitor handoff: the express lane
   ============================================================ */

/**
 * The three facts a solicitor needs, in one place, reachable from the top of the
 * page.
 *
 * This exists for the highest value visitor on the site and the one the page
 * previously ignored: somebody who already has a solicitor, possibly with an
 * appointment this week, who needs the legal name, the registered number and the
 * wording and nothing else. Before this they had to scroll past eleven screens to
 * find the example wording block, and a person with a meeting on Thursday does
 * not do that.
 *
 * Volume is tiny. Value per visitor is the highest on the page, because they are
 * closer to a completed bequest than anybody else who lands here.
 *
 * Compliance position is unchanged from ExampleWordingBlock, which it reuses
 * rather than restates: example wording only, not drafted for anyone's
 * circumstances, and the solicitor writes the clause.
 */
export function SolicitorHandoffStrip({ onOpen }: { onOpen: () => void }) {
  if (!exampleWordingAvailable) {
    devWarn(
      "[SolicitorHandoffStrip] Hidden: example wording is unavailable, so there is nothing to hand over.",
    );
    return null;
  }
  return (
    <div className="tzt-handoff-strip">
      <div className="tzt-wrap">
        <p>
          <strong>Already have a solicitor?</strong> Your solicitor needs three things from us.
        </p>
        <button type="button" className="tzt-handoff-link" data-cta="handoff-open" onClick={onOpen}>
          Get the name, number and wording
          <span aria-hidden> &rarr;</span>
        </button>
      </div>
    </div>
  );
}

/**
 * The three facts themselves. Rendered inside the handoff dialog and reused by
 * the exit offer, so there is one source of truth for what a solicitor is told.
 */
export function SolicitorHandoffDetails() {
  if (!exampleWordingAvailable) return null;
  return (
    <div className="tzt-handoff-details">
      <dl>
        <div>
          <dt>Our full legal name</dt>
          <dd>{UK_ENTITY.legalName}</dd>
        </div>
        <div>
          <dt>Registered charity number</dt>
          <dd>1129501</dd>
        </div>
        <div>
          <dt>Jurisdiction</dt>
          <dd>Registered in {UK_ENTITY.jurisdiction}</dd>
        </div>
      </dl>
      <ExampleWordingBlock />
    </div>
  );
}
