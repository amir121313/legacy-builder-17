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
      <div className="mt-2 flex items-center justify-between text-xs font-medium text-teal-deep">
        <span>
          {hasSections ? (
            <>
              {/*
                teal-deep, not gold. The amber #dbaf68 measured 1.93:1 against
                this background at 12px, so the one piece of orientation text on
                every screen of the form was the least legible thing on it. Amber
                is a display accent on large type, never a colour for 12px text.
              */}
              <span className="font-semibold">
                Section {sectionIndex} of {sectionCount}
              </span>
              {label ? <span className="text-slate"> · {label}</span> : null}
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
