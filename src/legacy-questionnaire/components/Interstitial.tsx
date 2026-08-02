import { ReactNode } from "react";

interface InterstitialProps {
  eyebrow?: string;
  heading: ReactNode;
  body?: ReactNode;
}

export function Interstitial({ eyebrow, heading, body }: InterstitialProps) {
  return (
    <div className="rounded-2xl bg-teal-deep text-ivory p-7 sm:p-10 shadow-soft">
      {eyebrow ? (
        <div className="uppercase tracking-[0.18em] text-xs font-semibold text-gold/90 mb-3">
          {eyebrow}
        </div>
      ) : null}
      <h2 className="font-serif text-2xl sm:text-3xl leading-snug">{heading}</h2>
      {body ? <p className="mt-3 text-ivory/85 leading-relaxed">{body}</p> : null}
    </div>
  );
}
