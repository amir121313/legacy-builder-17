import { ReviewMeta } from "../steps/types";
import { isReviewMode } from "../lib/reviewMode";

/**
 * Internal review badges. Renders the scholar / legal / regional review flags
 * for the current question, plus an optional note. Shown ONLY in review mode
 * (dev build or ?review=1), never to public donors.
 */

const FLAGS: { key: "scholar" | "legal" | "regional"; label: string }[] = [
  { key: "scholar", label: "Scholar review" },
  { key: "legal", label: "Legal review" },
  { key: "regional", label: "Regional review" },
];

export function ReviewBadges({ review }: { review?: ReviewMeta }) {
  if (!review || !isReviewMode()) return null;
  const active = FLAGS.filter((f) => review[f.key]);
  if (active.length === 0 && !review.note) return null;
  return (
    <div
      data-review-badges
      className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-gold/60 bg-gold/5 px-3 py-2"
    >
      {/* ink, not gold. Amber on the faint amber wash measured 2.03:1. These
          badges are read by reviewers deciding what still needs sign off, so
          they of all things have to be legible. The dashed amber border still
          marks the block as internal. */}
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink">Internal</span>
      {active.map((f) => (
        <span
          key={f.key}
          className="inline-flex items-center rounded-full border border-gold/50 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-teal-deep"
        >
          {f.label} required
        </span>
      ))}
      {review.note ? <span className="text-[11px] italic text-slate">{review.note}</span> : null}
    </div>
  );
}
