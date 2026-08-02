
## Page review: what's working, what's blocking conversion

The page has strong emotional pull (book cover, Quranic quote, testimonials, impact) but it's structured like a brochure, not a conversion page. Both CTAs (download guide, request callback) live only in the hero. After a visitor scrolls past section 1, there is no way to convert without scrolling all the way back up. The page is also long (13+ sections) with the strongest trust signals (voices, impact, FAQ) buried in the middle.

Below is a focused, presentation-only plan to lift downloads and callbacks. No backend changes.

## Goals

1. Make the two CTAs (Download the Will Kit, Request a Callback) visible at every scroll depth.
2. Tighten the hero so the form is above the fold on mobile and desktop.
3. Reduce friction in both forms.
4. Add trust proof adjacent to the CTAs, not only in distant sections.
5. Reorder and trim so the page pushes toward conversion, not away from it.

## Changes

### 1. Hero (Block2GuideCapture) — reduce friction, sharpen promise

- Move the Quranic quote **below** the form (it currently pushes the form down the fold on mobile).
- Replace the H1 "What Will You Leave Behind?" question with an outcome-led promise, keep the current line as a supporting sub. Suggested: **"Write a Shia Islamic Will that protects your family and fulfils your duty."** Keep current copy as the H2 subhead.
- Form: drop to a single field (email only) with First name as optional inline. Fewer fields is the single biggest lift for lead-magnet forms.
- Add three inline trust chips directly under the submit button: "Reviewed by Shia scholars · 2,400+ families served · Takes 15 minutes." (Use real numbers Sarah can confirm; placeholders flagged for approval.)
- Callback CTA: keep as secondary button, add a small "Prefer to talk? Free 15-min call" helper line above it so it reads as an alternative path, not a duplicate.

### 2. Sticky conversion bar (new)

Add a slim sticky bar that appears after the user scrolls past the hero. Two buttons: **Download the Will Kit** (scrolls to hero form) and **Request a Callback** (opens the existing Dialog). Dismissible. Hidden on the hero itself and inside the final CTA section to avoid duplication.

### 3. Mid-page CTA blocks (new, inserted between existing sections)

Insert two lightweight CTA strips into the existing flow so a visitor can convert without returning to the top:

- After **Block3WhyWill** (Why Write an Islamic Will?): a one-line CTA strip — "Ready to start? Get the free Will Kit." + primary button.
- After **Block10FAQ**: a callback-focused strip — "Still have questions? Book a free 15-min call." + secondary button opening the callback Dialog.

Reuse the existing Dialog and scroll-to-#guide behavior so there's only one form of record for each action.

### 4. Reorder sections for conversion momentum

Current order buries social proof. Proposed order:

```text
Hero (form)
Block3 Why Write an Islamic Will?
Block9 Voices  ← move up, proof right after the "why"
BlockWhatItDoes  How Does an Islamic Will Work?
Block8 Impact
BlockGift + Block11 Wording (donation/legacy content)
Block10 FAQ  ← objection handling right before final CTA
Block12 Talk (callback-heavy)
BlockClosing
Footer
```

Rationale: problem → proof → mechanism → impact → optional donation → objections → close.

### 5. Trim + tighten

- Block5Family and Block4Legacy currently sit between two "how it works" sections and slow momentum. Merge their strongest single card each into adjacent sections and remove the standalone blocks, or collapse them into a single condensed section. (Flag for Sarah's call on which copy is non-negotiable before deleting.)
- Reduce vertical padding on repeated 110px sections to 80px on mobile to shorten scroll distance.

### 6. Callback Dialog friction

- Remove "Best time to call" and "How can we help?" from the required path — keep only Name + Phone required, others optional/collapsed behind a "Add details" toggle.
- Add reassurance line inside the dialog: "No sales pitch. A real person from the Zahra Trust team will call you back within 1 business day."

### 7. Analytics hooks (presentation-only stubs)

Add `data-cta` attributes on every CTA (hero-primary, hero-secondary, sticky-primary, sticky-secondary, mid-page-1, mid-page-2, faq-cta, closing-cta) so analytics can be wired later without another pass. No tracking library added in this plan.

## What I will NOT change in this pass

- No backend, no email delivery, no CRM wiring — forms remain the current client-side success-state stubs.
- No new copy for sections beyond the hero and the two new CTA strips; existing section copy stays untouched unless you approve deletions in step 5.
- No visual redesign of the book cover, testimonials, or color system.

## Open questions before build

1. Confirm the trust chip numbers (families served, scholar review) or approve placeholders that read "Reviewed by qualified scholars · Written for the Shia community · Takes about 15 minutes."
2. Approve the section reorder and the trim in step 5, or tell me which blocks are non-negotiable.
3. Sticky bar: OK to show on mobile too, or desktop-only?
