import { ReactNode } from "react";
import { ProgressBar } from "./ProgressBar";
import { ReviewBadges } from "./ReviewBadges";
import type { ReviewMeta } from "../steps/types";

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

export function StepShell({
  current,
  total,
  sectionLabel,
  sectionIndex,
  sectionCount,
  review,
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
      <header className="px-5 pt-6 pb-4 sm:px-8 sm:pt-8">
        <div className="mx-auto w-full max-w-prose">
          <div className="flex items-center justify-between mb-4">
            <div className="font-serif text-teal-deep text-lg sm:text-xl tracking-tight">
              The Zahra Trust
              <span className="ml-2 text-gold/90 text-sm align-middle">Legacy of Zahra (sa)</span>
            </div>
            {canBack && onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="text-sm font-medium text-teal-deep/70 hover:text-teal-deep"
                aria-label="Back to previous question"
              >
                &larr; Back
              </button>
            ) : (
              <span aria-hidden className="text-sm text-transparent">
                .
              </span>
            )}
          </div>
          <ProgressBar
            current={current}
            total={total}
            label={sectionLabel}
            sectionIndex={sectionIndex}
            sectionCount={sectionCount}
          />
        </div>
      </header>

      <main className="flex-1 px-5 sm:px-8">
        <div className="mx-auto w-full max-w-prose py-8 sm:py-12">
          <ReviewBadges review={review} />
          {eyebrow ? (
            <div className="uppercase tracking-[0.18em] text-xs font-semibold text-gold mb-3">
              {eyebrow}
            </div>
          ) : null}
          {heading ? (
            <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
              {heading}
            </h1>
          ) : null}
          {intro ? (
            <div className="mt-4 text-ink/75 text-base sm:text-lg leading-relaxed">{intro}</div>
          ) : null}

          <div className="mt-8">{children}</div>
        </div>
      </main>

      {footer ? (
        <footer className="px-5 pb-8 sm:px-8 sm:pb-12">
          <div className="mx-auto w-full max-w-prose flex flex-wrap items-center gap-3">
            {footer}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
