/**
 * Shared page mechanics for the Legacy of Zahra landing page.
 *
 * Three things lived inline in the route and cost more than they should:
 *
 *   1. Three separate unthrottled scroll listeners. useActiveSection alone read
 *      getBoundingClientRect() on the header plus every section on every scroll
 *      event, which is a forced synchronous layout per section per event. That
 *      is the most expensive thing on the page and it lands hardest on the
 *      mid-range Android hardware most paid traffic arrives on.
 *   2. One IntersectionObserver per revealed element, around thirty of them,
 *      instead of one shared observer.
 *   3. Smooth scrolling that ignored prefers-reduced-motion.
 *
 * All three are fixed here so the route can stay declarative.
 */

import { useEffect, useRef, useState } from "react";

/* ============================================================
   Motion
   ============================================================ */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Height of the fixed header, for scroll offsets. */
function headerOffset(): number {
  const h = document.querySelector("header")?.getBoundingClientRect().height;
  return (h ?? 72) + 12;
}

/**
 * Scrolls a section into view below the fixed header, honouring
 * prefers-reduced-motion.
 */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset();
  window.scrollTo({
    top,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

/* ============================================================
   One scroll listener for the whole page
   ============================================================ */

type ScrollState = {
  /** True once the page has scrolled past the header shrink threshold. */
  scrolled: boolean;
  /** Id of the section currently under the header, or "". */
  activeSection: string;
  /** True when the sticky action bar should be shown. */
  showStickyBar: boolean;
};

const INITIAL: ScrollState = {
  scrolled: false,
  activeSection: "",
  showStickyBar: false,
};

/**
 * Single rAF throttled scroll listener. Every layout read for the frame happens
 * in one pass, so the browser computes layout once instead of once per section.
 *
 * @param sectionIds  Sections to track for nav highlighting, in document order.
 * @param stickyAfter Id of the element the sticky bar appears after.
 * @param stickyUntil Id of the element the sticky bar hides at, so it does not
 *                    compete with the closing call to action.
 */
export function usePageScroll(
  sectionIds: string[],
  stickyAfter: string,
  stickyUntil: string,
): ScrollState {
  const [state, setState] = useState<ScrollState>(INITIAL);
  const frame = useRef<number | null>(null);
  const last = useRef<ScrollState>(INITIAL);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const measure = () => {
      frame.current = null;

      const offset = headerOffset() + 12;

      let active = sectionIds[0] ?? "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - offset <= 0) active = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && sectionIds.length > 0) {
        active = sectionIds[sectionIds.length - 1];
      }

      const anchor = document.getElementById(stickyAfter);
      const closing = document.getElementById(stickyUntil);
      const pastAnchor = anchor
        ? window.scrollY > anchor.getBoundingClientRect().height * 0.85
        : window.scrollY > 600;
      const nearClosing = closing
        ? closing.getBoundingClientRect().top < window.innerHeight
        : false;

      const next: ScrollState = {
        scrolled: window.scrollY > 8,
        activeSection: active,
        showStickyBar: pastAnchor && !nearClosing,
      };

      // Only re-render when something a consumer can see actually changed.
      const prev = last.current;
      if (
        prev.scrolled !== next.scrolled ||
        prev.activeSection !== next.activeSection ||
        prev.showStickyBar !== next.showStickyBar
      ) {
        last.current = next;
        setState(next);
      }
    };

    const onScroll = () => {
      if (frame.current !== null) return;
      frame.current = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sectionIds, stickyAfter, stickyUntil]);

  return state;
}

/* ============================================================
   One IntersectionObserver for every revealed element
   ============================================================ */

let sharedObserver: IntersectionObserver | null = null;

/**
 * Set true as soon as the observer delivers any callback at all.
 *
 * IntersectionObserver always delivers an initial callback for each observed
 * target shortly after observe(), whether or not it intersects. So if this is
 * still false after the watchdog delay, the observer is not running and the
 * watchdog reveals everything.
 */
let observerDeliveredCallback = false;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return null;
  }
  if (sharedObserver) return sharedObserver;
  sharedObserver = new IntersectionObserver(
    (entries, observer) => {
      observerDeliveredCallback = true;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("tzt-in");
        // Reveal is one way. Stop watching so the observer's set stays small.
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
  );
  return sharedObserver;
}

/** How long to wait for proof the observer is alive before giving up on it. */
const REVEAL_WATCHDOG_MS = 1600;

/**
 * Marks the document as JS capable, which is what allows tzt-patterns.css to
 * apply the hidden state of .tzt-reveal at all, and installs a watchdog that
 * removes it again if the observer turns out not to be running.
 *
 * Two failure modes are covered, because the cost of getting this wrong is a
 * page of invisible content:
 *
 *   1. No JavaScript, or the bundle fails. The class is never added, so
 *      .tzt-reveal keeps its default visible state. Print is handled in CSS for
 *      the same reason: a legacy page gets printed and taken to a solicitor.
 *   2. JavaScript runs but IntersectionObserver does not deliver. This is not
 *      hypothetical: it happens in embedded and headless webviews that are not
 *      compositing, and it was reproduced during review, where a freshly
 *      created observer received no callback at all. Previously that state left
 *      every revealed section stuck at opacity 0 with no way out.
 *
 * The watchdog only fires when the observer has proved silent, so on a healthy
 * browser the animation is untouched.
 */
export function useRevealRuntime(): void {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("tzt-js");

    const watchdog = window.setTimeout(() => {
      if (observerDeliveredCallback) return;
      console.warn(
        "[tzt-reveal] IntersectionObserver delivered no callback within " +
          `${REVEAL_WATCHDOG_MS}ms. Revealing all content and skipping the animation.`,
      );
      root.classList.remove("tzt-js");
    }, REVEAL_WATCHDOG_MS);

    return () => {
      window.clearTimeout(watchdog);
      root.classList.remove("tzt-js");
    };
  }, []);
}

/** Registers one element with the shared reveal observer. */
export function useReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = getSharedObserver();
    if (!observer) {
      el.classList.add("tzt-in");
      return;
    }
    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);
  return ref;
}
