interface ProgressBarProps {
  /** Zero-based current step. */
  current: number;
  total: number;
  label?: string;
  /** 1-based index of the current section, for "Section X of Y". */
  sectionIndex?: number;
  /** Total number of sections in the (currently visible) flow. */
  sectionCount?: number;
}

export function ProgressBar({
  current,
  total,
  label,
  sectionIndex,
  sectionCount,
}: ProgressBarProps) {
  const pct = total <= 0 ? 0 : Math.min(100, Math.round(((current + 1) / total) * 100));
  const hasSections =
    typeof sectionIndex === "number" && typeof sectionCount === "number" && sectionCount > 0;
  // Accessible label reflects section position when we have it.
  const ariaLabel = hasSections
    ? `${label ?? "Section"}, section ${sectionIndex} of ${sectionCount}`
    : (label ?? "Form progress");
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={ariaLabel}
      className="w-full"
    >
      <div className="h-1.5 w-full rounded-full bg-teal-deep/10 overflow-hidden">
        <div
          className="h-full bg-teal-deep transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs font-medium text-teal-deep/70">
        <span>
          {hasSections ? (
            <>
              <span className="text-gold font-semibold">
                Section {sectionIndex} of {sectionCount}
              </span>
              {label ? <span className="text-teal-deep/60"> · {label}</span> : null}
            </>
          ) : (
            (label ?? "Your will intake")
          )}
        </span>
        <span>{pct}%</span>
      </div>
    </div>
  );
}
