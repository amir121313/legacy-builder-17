import { ReactNode } from "react";

/**
 * Small neutral information panel. Used for "this form gathers information,
 * it is not legal or religious advice" reminders.
 * PLACEHOLDER copy, confirm wording with ARJ and a solicitor.
 */
export function Disclaimer({ children }: { children: ReactNode }) {
  return (
    <aside
      role="note"
      className="rounded-xl border border-teal-deep/10 bg-ivory/60 px-4 py-3 text-sm text-teal-deep/80"
    >
      {children}
    </aside>
  );
}
