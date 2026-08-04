import { useEffect, useRef } from "react";
import { Button } from "./Button";

/**
 * Terms and conditions of use of the example Will form.
 *
 * The wording is the client's and is reproduced verbatim. Do not paraphrase,
 * summarise or reformat it without ARJ sign off.
 *
 * This markup previously existed twice, once on the old first screen and once on
 * the consent screen, which meant the legal text a supporter agreed to could be
 * edited in one place and not the other. One copy now, rendered wherever the
 * terms are referenced.
 *
 * The dialog also does the things the two inline copies did not: it moves focus
 * in on open, closes on Escape as well as on a backdrop click, and restores
 * focus to whatever opened it. A modal that traps a keyboard user with no way
 * out is a WCAG failure, and this one is in the path of the single most
 * important action on the site.
 */
export function TermsModal({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    // The page behind a modal must not scroll.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      (previouslyFocused.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lq-terms-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="lq-terms-title" className="font-serif text-2xl text-teal-deep leading-tight">
            Terms and Conditions of use of the example Will form
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close terms and conditions"
            onClick={onClose}
            className="text-2xl leading-none text-ink/60 hover:text-ink"
          >
            &times;
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm text-ink/80 leading-relaxed">
          <p>
            The information in the Legacy of Zahra Will section of this website, which does not
            purport to be a comprehensive or complete answer to any specific inheritance scenario,
            has been provided by The Zahra Trust (hereinafter referred to as &ldquo;the
            Organisation&rdquo;), and has not been independently verified for compliance with UK
            laws on inheritance or taxation, or the laws of any other country. While the contents of
            this website have been prepared in good faith, no representation, warranty, assurance or
            undertaking (express or implied) is made, and no responsibility or liability is or will
            be accepted by the Organisation or by its officers, employees, members or agents in
            relation to the adequacy, accuracy, completeness or reasonableness of the contents of
            this website. All and any such responsibility and liability is expressly disclaimed. The
            recipient acknowledges and agrees that no person has, nor is held out as having, any
            authority to give any statement, warranty, representation, assurance or undertaking on
            behalf of the Organisation in connection with the content of this website.
          </p>
          <p>
            No information set out, or referred to, in this website shall form the basis of any
            contract.
          </p>
          <p>
            The Organisation gives no undertaking to provide any recipient with access to any
            additional information or to update the contents of this website or to give any
            additional information, or to correct any inaccuracies in it which may become apparent.
          </p>
          <p>
            By ticking the terms and conditions box you confirm that you have read and accept these
            terms.
          </p>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
