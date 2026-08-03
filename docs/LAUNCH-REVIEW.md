# Legacy of Zahra (SA) UK — Design, CRO and Compliance Review

**Reviewed:** Legacy Builder (17), `src/routes/index.tsx` (3,605 lines) plus the compliance
layer, against the For Lebanon campaign page as the TZT design reference.

**Premise, as briefed:** this page will carry £500k/month of paid traffic. Every finding is
judged on one question — does it help more people trust The Zahra Trust enough to request the
guide or begin a legacy conversation?

**Companion document:** [`STAKEHOLDER-REQUIREMENTS.md`](./STAKEHOLDER-REQUIREMENTS.md).

---

## 1. Headline judgement

The compliance work on this build is genuinely good. Someone has done careful, structural work
here: approval flags that make a gated surface vanish rather than soften, a placeholder
convention (`AWAITING … FROM ARJ`) that components refuse to render around, a dev-time banned
phrase scanner, and a UK-scoped entity module with an explicit warning against reusing it for
other regions. That is a better compliance architecture than most charity landing pages have,
and it closes almost everything ARJ raised.

The problem is what that work cost. **Gating removed the page's entire emotional register and
nobody put anything back.** Four surfaces are switched off — the will service, the supporter
testimonial, the hadith narration, the scholar review claim — and two more, the pull-quote
section and the family section, exist in the file but are **never rendered at all**:

```
Block4Legacy()   // defined at line 2059 — never called
Block5Family()   // defined at line 2201 — never called
```

What remains opens with a form. The first thing £500k/month of cold traffic meets is an input
labelled "First name" under the headline *"Request the Shia Islamic Will Guide"*. There is no
reason to want the guide before being asked for an email address, and the strongest copy on
the page — "Your Duty Is Fulfilled", "Your Account Is Cleared" — sits below the fold, under
the form, where paid traffic will never reach it.

Meanwhile the emotional payoff, the impact tiles showing what a legacy actually does, sits at
**position 9 of 12, after the FAQ.** The page asks before it earns, and explains before it
moves.

That is the 25% sitting on the table. Not new features — sequence, and a reason to care.

---

## 2. Stakeholder requests

Full extraction in [`STAKEHOLDER-REQUIREMENTS.md`](./STAKEHOLDER-REQUIREMENTS.md). Summary:

- **9 mandatory** items. **6 already met** by build 17's compliance layer. **3 residual**:
  the named contact is a person unavailable until 17 August; four copy and gating defects
  survive in the FAQ and the will-service card; three factual claims are unsubstantiated.
- **5 recommended**, four of which are process or assets outside this repo.
- **3 nice to have**, none of which touch this repo.
- **7 open questions**, each answered with a stated assumption rather than a blocker.
- **2 direct contradictions** between Sarah Ali and ARJ, both resolved in ARJ's favour because
  he carries the regulatory risk. Detail in §5.

---

## 3. Problems found

### 3.1 Conversion and messaging

| # | Finding | Why it costs conversions |
|---|---|---|
| P1 | **Form-first hero, no emotional hook.** H1 is *"Request the Shia Islamic Will Guide"* — the mechanism, not the benefit. | Cold paid traffic needs a reason before a request. A mechanism headline converts the already-convinced and loses everyone else. Legacy giving is the highest-consideration ask in fundraising; it cannot open on a form field. |
| P2 | **Emotional proof buried at position 9 of 12**, after the FAQ. | The FAQ handles objections. Objections only exist once someone wants the thing. Proof must come before objection handling, not after. |
| P3 | **Two dead sections.** `Block4Legacy` (pull quote, "Your Will can walk in their footsteps. Forever.") and `Block5Family` ("You are not choosing between your family and your faith. You are honouring both.") are written, styled, and never rendered. | This is the best emotional copy in the file and it ships to nobody. The second line answers the single largest objection in Islamic legacy giving. |
| P4 | **Every CTA is burgundy.** Nav, sticky primary *and* secondary, all pathway cards, gift section, `PrimaryButton`. | When everything is the loudest colour, nothing is primary. The visitor has to read all buttons to choose, which is cognitive load at exactly the wrong moment. |
| P5 | **The same 3-card CTA block renders twice**, near the top (`BlockCTACards`) and at the bottom (`BlockBottomCTAs`), from the same `buildPathwayCards()` — with identical copy. | With the will service gated off it is two cards, both duplicating what the hero already offers. Repeating the same choice does not add conviction, it adds doubt about whether you missed something. |
| P6 | **No social proof of any kind.** Testimonial gated, hadith gated, scholar claim gated. | The hero trust strip is reduced to a single badge reading "Written for the Shia community". That is a description, not proof. |
| P7 | **The #1 objection is answered defensively and below the fold.** FAQ #1: *"Do I need to be wealthy to leave a gift?"* | Framing the objection as a question about the reader's wealth invites them to answer "yes, I'm not". Should be asserted, high on the page, as a fact about how the charitable third works. |
| P8 | **Twelve CTAs with the identical label "Request the Islamic Will guide"** and nothing anywhere describing what is in it. | Consistency is right; an empty promise repeated twelve times is not. Contents are the reason to convert. |
| P9 | **"Bismillah ir-Rahman ir-Raheem." is the first line of the conversion card**, where the value proposition should be. | Culturally correct and worth keeping — but it is occupying the highest-value line of copy on the page. |
| P10 | **Eyebrow duplicates the heading.** *"Why Write an Islamic Will?"* directly above *"Why Make an Islamic Will?"* | Wastes a design element built to add a second layer of meaning. |
| P11 | **No expectation-setting after submit** beyond "check your inbox". Nothing says who will contact you, or when, or that nobody will phone unless asked. | Unstated consequences are the main reason people abandon a legacy form. The fear is being pursued. |
| P12 | Nav label **"Speak to Our Team"** targets a section that is a `mailto:` card, not a form. | Expectation mismatch at the moment of highest intent. |

### 3.2 Design system drift from For Lebanon

The brief asks for one TZT design system, borrowing Lebanon's rhythm, typography, spacing,
premium feel and card system. Measured against Lebanon's tokens, this page has drifted on
every axis that produces the premium feel:

| Token | For Lebanon | Legacy of Zahra (17) | Effect |
|---|---|---|---|
| Body ink | `#063642` deep teal-black | `#000000` pure black | Pure black is harsher and cheaper-looking; Lebanon's ink carries the brand hue into the text |
| Secondary text | `#4a6b6b` warm slate | `#3C557C` blue-slate | Reads cooler and slightly off-brand |
| **Warm accent** | `#dbaf68` **amber** | `#00C4B0` mint — `gold` is mapped to a teal | **This is the big one.** Lebanon's premium feel is amber against deep teal. Mapping gold to mint removes the only warm colour, leaving an all-teal page that reads flat and clinical |
| Soft background | `#eafdfb` mint-soft | `#B0F3EE` | Far more saturated; used as a large section background it competes with content instead of receding |
| Hairline | `#d9ecec` | `#D7ECEE` | Close enough, harmless |
| Container | one `.wrap`, 1060px | `max-w-7xl`, `6xl`, `5xl`, `4xl`, `3xl` — five widths | No vertical rhythm; section edges do not line up down the page |
| Section padding | `72px 0`, one value | `clamp(88px,10vw,120px)`, `clamp(72px,8vw,96px)`, `clamp(48px,6vw,72px)`, `clamp(56px,7vw,80px)` | Pacing is arbitrary rather than composed |
| Type | Lato display + Open Sans body | Lato everything, **plus** Playfair Display **plus** Georgia | Three serif stacks for quotes; Open Sans loaded and unused for body |
| Heading weight | Lato 900 for display | `SectionHeading` sets `700` and omits `className="font-display"`, so `styles.css`'s 900 rule never applies | Every H2 is lighter than the H1 and lighter than the design system specifies |

`Playfair Display` is downloaded from Google Fonts on every page load and is used **only
inside gated-off code**. An entire font family, for nothing.

### 3.3 Accessibility

| # | Finding | Standard |
|---|---|---|
| A1 | **`C.teal` `#00A8A8` on white is 2.44:1.** Used for every `Eyebrow` (14px, weight 700) and the active nav item. Fails normal text (4.5:1) and large text (3:1). | WCAG 1.4.3 |
| A2 | **No `:focus-visible` styling anywhere.** Worse, the testimonial carousel container is `tabIndex={0}` with `outline: "none"` — focusable, with the indicator explicitly removed. | WCAG 2.4.7 |
| A3 | **Collapsed FAQ panels stay in the accessibility tree.** `max-height: 0; overflow: hidden` hides visually but not from screen readers, and keeps any focusable descendants tabbable. No `aria-controls` linking trigger to panel. | WCAG 1.3.1, 4.1.2 |
| A4 | **`Reveal` starts at `opacity: 0`** and depends on IntersectionObserver. If the observer never fires the content is invisible — and **printing the page yields mostly blank sections**, which matters because there is already a `@media print` rule for the important-information block, so print was clearly anticipated. Legacy donors print. | Robustness |
| A5 | **Footer bottom bar** uses `rgba(255,255,255,0.55)` on `#0C6980` ≈ 3.3:1 at 14px. | WCAG 1.4.3 |
| A6 | **Heading order skips.** Hero contains `<h1>` then an `<h3>` ("Thinking About Leaving a Gift in Your Will?") with no intervening `<h2>`. The form success message is a styled `div`, not a heading. | WCAG 1.3.1 |
| A7 | **`smoothScrollTo` ignores `prefers-reduced-motion`.** Every nav item and most CTAs trigger a smooth scroll regardless. | WCAG 2.3.3 |
| A8 | **No skip-to-content link**, behind a fixed 88px header. | WCAG 2.4.1 |
| A9 | **Carousel auto-advances every 8s**, pausable only by hover or focus — no visible pause control. Gated off today, but the component is live code. | WCAG 2.2.2 |
| A10 | **Pathway card photographs carry `alt=""`.** They show beneficiaries; that is content, not decoration. | WCAG 1.1.1 |
| A11 | `aria-current="true"` on nav `<button>` elements. `aria-current="location"` is the correct token for a section indicator. | WCAG 4.1.2 |

### 3.4 Mobile

| # | Finding | Why it matters |
|---|---|---|
| M1 | **`text-align: center !important` on `h1, h2, h3, h4, p, blockquote, footer, cite`** below 768px. | Centred body copy gives every line a different starting x-position, so the eye has to hunt for each line start. On a page this dense with compliance prose it measurably reduces reading and scroll depth. Lebanon centres headings and short leads only; body stays left. This is the single largest mobile readability defect. |
| M2 | **No mobile navigation at all.** `<nav>` is `hidden md:flex`. Below 768px there is no way to reach any section. | On a page this long, on the device most paid traffic arrives on. Lebanon has a hamburger and a panel. |
| M3 | **Sticky bar carries a heading plus two full-width buttons plus a dismiss ×.** | Roughly 140px of a 667px viewport, permanently, offering a choice rather than an action. Should be one button. |
| M4 | **Impact tiles forced to `min-height: 400px` at 4/5 aspect**, four stacked, with text line-clamped to 2 and 3 lines. | 1,600px+ of scroll for four truncated captions. |
| M5 | Footer link columns inherit the centre-everything rule. | Reads accidental rather than designed. |

### 3.5 Performance

| # | Finding | Impact |
|---|---|---|
| S1 | **Three separate unthrottled `scroll` listeners** — `useActiveSection`, `TopNav`, `StickyCTABar`. `useActiveSection` alone calls `getBoundingClientRect()` on the header plus six sections on **every scroll event**: seven forced synchronous layouts per frame, unthrottled. | The most expensive thing on the page, and it lands hardest on mid-range Android, which is where the paid traffic is. Directly hurts INP. |
| S2 | **~30 separate IntersectionObservers**, one per `Reveal` instance, instead of one shared observer. | Avoidable main-thread work during the initial scroll, when it hurts most. |
| S3 | **`zahra-trust-logo.png` is 746KB**, rendered at 56px tall, twice, with no `width`/`height` attributes. | Wasted bytes plus layout shift on the highest element on the page. Hurts LCP and CLS. |
| S4 | **Three font families, eight weights**, render-blocking, one of them (`Playfair Display`) entirely unused. | Delays first render. `&display=swap` is set, which is correct, so the cost is bandwidth and FOUT rather than a blank page. |
| S5 | **No `width`/`height` on any photographic image.** | CLS across the whole page. |
| S6 | Hundreds of inline style objects reallocated every render, plus four inline event handlers per button for hover states that CSS could do. | Not fatal for a static page, but it is the reason the file is 3,605 lines and hard to maintain. |

### 3.6 Compliance — residual

Detail and quotations in `STAKEHOLDER-REQUIREMENTS.md` §A8 and §A9. Six of ARJ's nine
mandatory items were already closed. What survives:

1. **A banned phrase renders today.** The FAQ answer for *"What is the difference between an
   Islamic Will and a regular Will?"* contains **"legally valid"**, which `banned-copy.ts`
   bans while `willServiceApproved` is false. The scanner would catch it — but it only logs to
   the dev console, so nobody sees it in production.
2. **"Not meaningfully."** The FAQ on whether a gift affects the family opens with a
   conclusion about the reader's own estate. That is the shape of advice.
3. **Scholar claim gated by the wrong flag.** "Reviewed by qualified Shia scholars" inside the
   will-service card is gated by `willServiceApproved`, not `scholarReviewClaimApproved`. Flip
   the service on before the review lands and an unapproved religious claim ships.
4. **No privacy policy link at the point of collection.** Both forms take name, email and
   phone. The Terms modal is not a privacy notice. UK GDPR Article 13.
5. **Unsubstantiated claims:** "91% of every pound", "ECOSOC consultative status",
   "200+ families for decades". CAP 3.1 and Fundraising Code accuracy.
6. **Named contact unavailable until 17 August.** `namedContactApproved` is the only flag set
   `true`, and the section names Fatima Gulamali.
7. **Inconsistent contact addresses.** Success state says save `info@zahratrust.com`; the
   error path says email `legacy@zahratrust.com`.

---

## 4. Opportunities

Every item states the mechanism, because "it will convert better" is not a reason.

### O1. Emotional hero with the form still above the fold
Keep the two-column hero. Left column becomes the emotional argument — eyebrow, a
benefit-led H1, one sentence of promise, three micro-trust items. Right column keeps the form
card. A photograph with Lebanon's deep-teal scrim replaces the mint gradient.

**Why it converts:** it removes the trade-off. Most "add an emotional hero" advice pushes the
form below the fold and loses more than it gains. Splitting the viewport gives cold traffic a
reason to care *and* keeps the conversion element in the first screen. The scrimmed photograph
is the single highest-leverage visual change on the page, because it is what makes Lebanon feel
premium rather than templated.

### O2. Move impact above the ask
Impact tiles move from position 9 to before the gift mechanics.

**Why it converts:** desire must precede mechanics. A visitor reading example bequest wording
before they have pictured a well or an orphan is being asked to do administrative work with no
motivation attached. Reversing the order means the mechanics arrive as the answer to a
question they are now asking.

### O3. A manifesto band — the Lebanon emotional device, adapted
Lebanon's strongest moment is a dark centred band: *"Lebanon — Jabal Amel — has carried the
love of the Ahlul Bayt for a thousand years. We will not look away…"* signed *"From the people
of the Ahlul Bayt, to the land of the Ahlul Bayt."*

The equivalent here is Sayyida Zahra (sa) herself. She left no wealth; she left a legacy.
That is precisely the argument this page needs, and it is the argument the page currently
never makes.

**Why it converts:** it reframes the ask from *give us some of your estate* to *do what she
did*. Identity-based framing outperforms transactional framing in legacy giving because the
decision is about self-image, not budget. It also needs **no hadith and no citation**, which
matters because `hadithCitationApproved` is false — so it works today rather than waiting on
sign-off.

### O4. "How it works" in three steps
1. Request the guide. 2. Talk it through with your own solicitor. 3. Tell us if you decide to
include us.

**Why it converts, twice over.** First, it kills the largest source of friction on any legacy
page — not knowing what happens next, and fearing it is complicated or that you will be
pursued. Second, and this is the important part: **it turns ARJ's compliance requirement into
the persuasive asset.** "Your own solicitor, acting only for you" is more trustworthy than
"our team will help you", not less. Right now the independent-advice message reads as a wall
of disclaimers mid-page. As step two of a visible path it reads as integrity. The compliant
route and the converting route are the same route.

### O5. One CTA hierarchy
Berry `#c02357` for the single primary action per section. Teal for secondary. Ghost for
tertiary. Nothing else berry.

**Why it converts:** a primary action only reads as primary if it is the only thing that looks
like one. This also lets the sticky bar drop to a single button, recovering roughly 70px of
mobile viewport.

### O6. Trust row with verifiable proof only
Four Lebanon-style trust items: registered charity 1129501 with a live Charity Commission
register link; independent regulation; our own teams on the ground; reported back to donors.

**Why it converts:** legacy giving is the longest-horizon gift a person makes, and the donor
will never see the outcome. Institutional permanence is the reassurance that matters — will
you still exist in thirty years.

**One thing I could not deliver.** I intended to solve the zero-social-proof problem with a
quote from the TZT team, which needs no donor consent and so would not be blocked by
`testimonialApproved`. I did not write one. A quote attributed to The Zahra Trust has to come
from The Zahra Trust; inventing one and presenting it as theirs is not a copy decision I get
to make. So the section ships with a gated, empty slot following the existing placeholder
convention (`AWAITING TEAM QUOTE FROM ARJ`), rendering nothing until it is filled. **The page
therefore still has no social proof on it.** Two sentences from a named member of the team is
the single cheapest conversion win left on this page.

### O7. Answer the wealth objection early and as an assertion
Not *"Do I need to be wealthy?"* but a statement, high on the page, that the charitable third
is a share and not an amount.

**Why it converts:** the question invites a self-disqualifying answer. The assertion removes
the disqualification before it forms. This is the single most common reason people decline a
legacy ask.

### O8. Tell people what is in the guide
Three or four bullets next to the form.

**Why it converts:** a lead magnet converts on its perceived contents. Twelve buttons saying
"Request the Islamic Will guide" with no contents anywhere is asking for an email address in
exchange for an unknown.

### O9. Set expectations at the point of submission
Who will be in touch, roughly when, and that nobody will call unless the box is ticked.

**Why it converts:** the fear at a legacy form is being pursued by a fundraiser. Naming the
limit removes it. It is also the honest description of the journey after A1.

### O10. Group the FAQ
Four groups — leaving a gift, Islamic Wills, The Zahra Trust, practical — instead of fifteen
flat items.

**Why it converts:** fifteen undifferentiated questions is a wall. Grouped, a visitor can find
their own objection, and finding your specific worry answered is what closes a
high-consideration decision.

---

## 5. Contradictions

**C1 — Is the existing copy compliant?**
Sarah Ali: *"All of it was and is compliant based on sector best practices. If you look at
McMillan, you look at they're using the same copy."*
ARJ: *"I can tell you now: if I sent this to Bates Wells, I'd have issues… What they say is a
free will writing service. And if you read very carefully, they then send you to an
independent person. What we're doing is go to our fundraiser who will give you exact wording
to put in your will."*

**Resolved for ARJ.** Both are partly right, which is why it went unnoticed: the *words*
matched sector norms, but the *destination* did not. Macmillan's language is safe because it
terminates at an independent solicitor. The same words become a conflict of interest when they
terminate at a fundraiser whose objective is securing the bequest. ARJ carries the regulatory
risk, so his call decides it — and the fix is structural, not lexical. See O4.

**C2 — Crypto: opportunity or liability?**
Khalil: *"take the example of cryptocurrency… that's actually a huge market opportunity."*
ARJ: *"This is the riskiest bit… can stray into advising on or arranging investments, which is
FCA regulated."*

**Resolved: off the page.** Khalil answered himself mid-sentence in the standup. TZT can still
*accept* crypto; it cannot *advertise a fundraiser who will advise on it*. The gift acceptance
policy (B3) is the right home. No revenue is lost, only an advertised conversation.

**C3 — Is "free" usable?**
Sarah Ali: charities legitimately offer free will-writing, licensed through friendly estate
solicitors.
ARJ: *"the very fact that we're using the word free would suggest that it would otherwise be
chargeable."*

**Resolved: moot, then removed.** Sarah is right in principle — but there is no will-writing
service live on this page (`willServiceApproved` is false), so "free" has nothing to describe.
Banned outright, which costs nothing today and prevents it reappearing if the service ships.

---

## 6. Implementation plan

Ordered by leverage. Nothing here deletes gated code, changes an approval flag, or relaxes a
compliance guardrail.

### Phase 1 — Design system foundation
- `src/styles/tzt-tokens.css` — Lebanon's token set verbatim, including **amber `#dbaf68`
  restored as the warm accent**, ink `#063642`, slate `#4a6b6b`, mint-soft `#eafdfb`.
- `src/styles/tzt-patterns.css` — the shared pattern library: `wrap` (one 1060px container),
  `sec` / `sec-mint`, `eyebrow`, `pillar`, `ncard`, `t-item`, `ground-quote`, `manifesto`,
  `btn-berry` / `btn-teal` / `btn-clear`, `reveal`, and a global `:focus-visible` ring.
- Drop `Playfair Display` from the font request. Keep Georgia (system, zero cost) as the single
  serif for pull quotes.
- Fix `SectionHeading` to use `font-display` so H2s render at Lato 900 as specified.

### Phase 2 — Compliance residuals
Before anything cosmetic, because these are the launch blockers.
- Remove **"legally valid"** from the ungated FAQ answer.
- Rewrite **"Not meaningfully"** to describe the mechanism, not the reader's outcome.
- Re-gate the scholar claim in the will-service card behind `scholarReviewClaimApproved`.
- Add a privacy policy link at the point of collection in both forms.
- New `impactClaimsApproved` flag; every numeric claim reads without the number while false.
- New `NAMED_CONTACT` config so the Fatima-to-Azhar swap is one line, with a dated note.
- Unify on `legacy@zahratrust.com`.

### Phase 3 — Information architecture
New order, with the reasoning:

| # | Section | Change |
|---|---|---|
| 1 | Hero | Rebuilt: emotional left, form right, scrimmed photograph (O1) |
| 2 | What a Will settles | New — the wealth objection, asserted early (O7) |
| 3 | Manifesto | New — Sayyida Zahra (sa), the emotional core (O3) |
| 4 | Why make an Islamic Will | Kept, restyled to Lebanon pillars |
| 5 | Where your legacy goes | **Moved up** from position 9 (O2) |
| 6 | How it works | New — three steps, routing to the donor's own solicitor (O4) |
| 7 | Leaving a gift + example wording + tax | Kept, restyled |
| 8 | Independent advice | Kept, reframed positively, repositioned after step 2 |
| 9 | Trust row | New — verifiable proof + team quote (O6) |
| 10 | Speak to our team | Kept, contact resolved via config |
| 11 | FAQ | Grouped into four (O10) |
| 12 | Closing CTA | Single band, replacing the duplicated 3-card block (P5) |
| 13 | Important information | Kept |
| 14 | Footer | Kept, contrast and claims fixed |

`Block4Legacy` and `Block5Family` are rewritten into sections 3 and 2 rather than deleted —
their copy is the best on the page.

### Phase 4 — Accessibility
Focus-visible ring; contrast fixes (eyebrow to `teal-deep`, footer bar opacity up); FAQ
`aria-controls` plus real hiding; print-safe and no-JS-safe `Reveal`; heading order; skip
link; `prefers-reduced-motion` in `smoothScrollTo`; descriptive `alt` text; carousel pause
control; `aria-current="location"`.

### Phase 5 — Mobile
Replace centre-everything with centred headings and left-aligned body; add a hamburger nav;
sticky bar to one action; impact tiles to a sane height.

### Phase 6 — Performance
One rAF-throttled scroll listener replacing three; one shared IntersectionObserver replacing
~30; explicit `width`/`height` on every image; hover states moved from JS handlers to CSS.

### Explicitly out of scope
- **Lebanon's urgency devices are not ported.** No countdown, no goal bar, no live joining
  ticker, no rotating urgent banner, no pulsing CTA, no ken-burns zoom, no snowfall, no
  autoplaying hero video, no simulated live data. This is a legacy page adjacent to a
  regulated product; manufactured urgency around a person's death is both wrong and a
  Fundraising Code problem (undue pressure). Lebanon's *rhythm, typography, spacing, card
  system, pacing and storytelling* are what get borrowed.
- No approval flag is flipped. No gated surface is un-gated.
- The guide PDF, the Meta ads, the Beacon sync and the other three regional pages are all
  outside this repo.
- Image binaries: the build ships Lovable CDN asset pointers (`src/assets/*.asset.json`),
  which resolve inside Lovable. That system is left untouched.

---

## 7. What was verified, and what was not

Recorded because "it builds" is not the same as "it works", and the difference matters when
this page is about to take paid traffic.

### Verified in a browser against the running dev server

- `tsc --noEmit` clean; `eslint` clean on every file touched; `npm run build` succeeds.
- No banned pattern renders. Scanned the live DOM for all eleven `ALWAYS_BANNED` patterns plus
  the service-gated `legally valid` and any leaked `AWAITING` placeholder. **Zero hits**,
  which confirms the FAQ fix. Before the fix, `legally valid` was present.
- **Contrast measured on rendered text**, not on the palette. Twelve eyebrows and every dark
  surface string: worst case 5.53:1, all pass. This caught a genuine failure the palette work
  alone would have missed: eyebrows on the new manifesto band rendered at **2.07:1** because
  the on-dark eyebrow rule did not cover that class.
- Heading order: `h1` then `h2`s then `h3`s, no skips. The previous build jumped `h1` to `h3`
  inside the hero.
- FAQ: `aria-expanded` toggles, `aria-controls` resolves to the panel, collapsed panels are
  `visibility: hidden` so they leave the accessibility tree, and the panel collapses to
  **exactly 0px**. It was collapsing to 22px until the padding moved off the grid child.
- Mobile at 375x812: no horizontal overflow, hero single column, inputs at 16px so iOS does
  not zoom on focus, hamburger nav opens with seven items at 54px tap targets, and text
  alignment is exactly as intended (heads and short leads centred, prose and consent labels
  left).
- Named contact renders **Azhar** with a monogram rather than Fatima's portrait, and every
  mailbox on the page is `legacy@zahratrust.com`. `info@zahratrust.com` no longer appears.
- Form gating: submit is disabled until the terms box is ticked, then enables.
- One berry primary per section: six across fourteen sections.

### Could not be verified in this environment

The Browser pane was not compositing, which meant **scroll events, `requestAnimationFrame` and
`IntersectionObserver` callbacks did not fire at all**. I confirmed this was the environment
and not the code by installing a fresh, independent scroll listener and a fresh observer: both
recorded zero callbacks, including the initial callback an observer always delivers.

So these need a human eye in a real browser:

- The sticky action bar appearing after the hero and hiding at the closing band.
- Nav underline tracking the active section on scroll.
- The header shrinking from 76px to 62px.
- The reveal-on-scroll animation itself.

That limitation did surface one real defect, which is now fixed: with the observer inert, all
28 revealed elements stayed at `opacity: 0` permanently. There is now a watchdog that reveals
everything if the observer has not delivered within 1600ms, and I verified it fires and that
all 28 elements become visible.

### Two latent defects found in the original build

Worth flagging separately because neither was in the brief and both predate this work.

1. **`styles.css` defined `.tzt-reveal` with `opacity: 0` and expected an `.is-in` class to
   restore it. Nothing in the codebase ever added `.is-in`.** Any element carrying that class
   was permanently invisible. It went unnoticed only because the page used its own
   `.tzt-fade`/`.tzt-in` pair and never applied `.tzt-reveal`. Removed.
2. **`legacy-compliance.tsx` requested Poppins**, a font the page has never loaded, so every
   compliance string, including the persistent Important Information block, rendered in the
   fallback sans while the rest of the page rendered in Lato and Open Sans. Now on tokens.

### Images

The build ships Lovable CDN pointers (`src/assets/*.asset.json` resolving to `/__l5e/...`),
which only resolve inside Lovable, so all thirteen images 404 on a local dev server. That is
pre-existing and by design; the pointer system is untouched. To verify layout I staged real
binaries into `public/` temporarily and **removed them afterwards**: no substitute image ships.
The hero now also hides its background image on error, so a missing photograph degrades to a
solid deep teal panel with white text at 14.9:1 rather than a broken element.
