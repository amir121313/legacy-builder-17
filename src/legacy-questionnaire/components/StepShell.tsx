import { ReactNode } from "react";
import { Img } from "@/components/img";
import { LEGACY_EMAIL } from "@/config/contact";
import { ProgressBar } from "./ProgressBar";
import { ReviewBadges } from "./ReviewBadges";
import type { ReviewMeta } from "../steps/types";
import type { RegionConfig } from "../config/regions";

interface StepShellProps {
  current: number;
  total: number;
  sectionLabel?: string;
  /** 1-based index of the current section (for "Section X of Y"). */
  sectionIndex?: number;
  /** Total sections in the visible flow. */
  sectionCount?: number;
  /** Internal review metadata for the current step (shown only in review mode). */
  review?: ReviewMeta;
  /**
   * Active region, drives the compliance footer wording + registration line.
   *
   * Required, not optional. When it was optional this component fell back to
   * "legal adviser", which is precisely the term ARJ ruled out in favour of
   * "solicitor" in the UK and "lawyer" in Canada and the US. A fallback that
   * renders non-approved legal wording is worse than a type error.
   */
  region: RegionConfig;
  /** Section eyebrow shown above the heading. */
  eyebrow?: string;
  /** Main step heading. */
  heading?: ReactNode;
  /** Optional supporting text below the heading. */
  intro?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  canBack?: boolean;
  /** Footer actions, usually the primary "Continue" button. */
  footer?: ReactNode;
}

/**
 * The frame every questionnaire screen sits in.
 *
 * The header is deliberately the SAME bar as the landing page, using the same
 * `.tzt-topbar` / `.tzt-wrap` / `.tzt-logo-box` classes and the same logo
 * image, rather than the wordmark-in-a-serif-face this component used when it
 * arrived from the standalone repo. That header said "The Zahra Trust" in text
 * while the landing page showed the real logo, and it was the first thing a
 * visitor saw after pressing a button on the website: the moment the two
 * surfaces stopped looking like one product. Nothing else in the flow does more
 * to carry the trust built on the landing page across the click.
 *
 * Consequence to keep in mind: the questionnaire is a task, so the header does
 * NOT carry the landing page's section nav or its berry CTA. Progress and a way
 * out are the only two things a person needs from a header mid-form, and a
 * "Request the guide" button here would compete with the form they are already
 * filling in.
 */
export function StepShell({
  current,
  total,
  sectionLabel,
  sectionIndex,
  sectionCount,
  review,
  region,
  eyebrow,
  heading,
  intro,
  children,
  onBack,
  canBack = true,
  footer,
}: StepShellProps) {
  return (
    <div className="min-h-screen flex flex-col">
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

          {canBack && onBack ? (
            <button type="button" onClick={onBack} className="btn-ghost" style={{ minHeight: 40 }}>
              &larr; Back
            </button>
          ) : (
            <span aria-hidden />
          )}
        </div>
      </header>

      {/* Progress sits below the bar, full width, so it reads as a property of
          the page rather than an element of the navigation. */}
      <div className="lq-progress-strip">
        <div className="lq-wrap">
          <ProgressBar
            current={current}
            total={total}
            label={sectionLabel}
            sectionIndex={sectionIndex}
            sectionCount={sectionCount}
          />
        </div>
      </div>

      <main className="flex-1">
        <div className="lq-wrap lq-main">
          <ReviewBadges review={review} />
          {eyebrow ? <div className="lq-eyebrow">{eyebrow}</div> : null}
          {heading ? <h1 className="lq-heading">{heading}</h1> : null}
          {intro ? <div className="lq-intro">{intro}</div> : null}

          <div style={{ marginTop: heading || intro ? "2rem" : 0 }}>{children}</div>
        </div>
      </main>

      {footer ? <footer className="lq-wrap lq-footer-actions">{footer}</footer> : null}

      {/*
        Per-screen compliance line. Deliberately on EVERY step, not only the
        legal ones. Khalil singled the repeating pattern out on the landing page
        review as the thing that keeps the boundary unmissable: general
        information only, your own professional holds the pen. Repeating it here
        also means no single screen can be screenshotted out of context and read
        as advice.

        PLACEHOLDER wording pending solicitor sign off.
      */}
      <div className="lq-wrap lq-compliance">
        <p>
          The Zahra Trust provides general information only, not legal, tax, or religious advice.
          Please speak to your own {region.legalProfessional} before finalising your Will.{" "}
          {region.charity.registrationLine}
        </p>
        <p className="lq-compliance-help">
          Your answers save as you go on this device. Need help? Email{" "}
          <a href={`mailto:${LEGACY_EMAIL}`}>{LEGACY_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
