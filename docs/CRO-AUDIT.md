# Legacy of Zahra (sa) UK — Conversion Audit

**From:** Head of CRO
**Premise:** this page carries £500k/month of paid traffic
**Benchmark:** the For Lebanon campaign, for emotional architecture, pacing and trust building

Estimates in this document are professional judgement, not measurement. Where a number is
load-bearing I have said what would validate it.

---

## 0. Before anything else: you cannot currently measure this page

I have to open here, because everything below is worthless without it.

From the 29 July status call, the legacy funnel has no working measurement:

- The Beacon integration for Meta lead ads and website leads is **blocked on Farzan**, due the
  3rd, and he flagged he cannot do it on the day he returns.
- The MailChimp tag to Beacon sync — the workflow that triggers a human follow-up — is
  **blocked on the same person**.
- The legacy dashboard is **one of three** requested and not yet built.
- The reporting the client actually sees is direct-UTM last-click, which Sarah correctly called
  *"the tiny portion of users who decided to give immediately after seeing an ad through a direct
  click"*. On a product with a 10-to-30-year lag, last-click attribution is not merely imperfect,
  it is meaningless.

So: **£500k/month against an unmeasured funnel is not a growth plan, it is a spending plan.**
If I could authorise one thing this week it would not be on this page. It would be getting the
Beacon sync and the legacy dashboard shipped, because until a guide request is attributable to a
source and a follow-up is traceable to an outcome, every recommendation below is a guess that
stays a guess.

The page currently emits 16 distinct `data-cta` values. That instrumentation is good. Nothing is
reading it.

---

## 1. What are we actually optimising?

This is where most legacy pages are got wrong, including this one.

The page behaves as though the conversion is a guide request. It is not. The funnel is:

```
paid click → guide request → guide read → solicitor conversation
           → Will written naming TZT → (20 years) → gift received
```

A guide request is a soft lead. Sector-typical PDF read rates sit well below half, and a
downloaded PDF creates no obligation and leaves no trace. Its expected value is small.

A **recorded intention** — someone telling you they have included or intend to include TZT —
is worth orders of magnitude more, because pledge-to-realisation rates in legacy fundraising are
high and a residuary share of an estate dwarfs any cash gift this organisation will take this
year.

**The page has no mechanism for recording an intention.** There is no rung between "give me your
email for a PDF" and "email a stranger". That is the single largest conversion defect on the
page, and it is not a rate problem, it is a value problem. Fixing it will barely move the
headline conversion rate and will move revenue more than everything else on this list combined.

Three KPIs, in order of value:

| KPI | Current mechanism | Status |
|---|---|---|
| Recorded legacy intentions | none | **missing entirely** |
| Legacy conversations opened | `mailto:` link | weak, untracked |
| Guide requests | hero form | works |

---

## 2. You are serving three visitors and only two of them are catered for

| # | Visitor | Volume from paid | Value | What they need | Served today? |
|---|---|---|---|---|---|
| A | **The duty-motivated.** Knows a wasiyyah is obligatory, has not written one, feels the guilt. | High | Medium | Permission and simplicity. Lower the cost of starting. | Partly |
| B | **The already-drafting.** Has a solicitor appointment booked or a Will in progress. | Very low | **Very high** | Charity number, legal name, wording. In ten seconds. | **No** |
| C | **The considerer.** 55+, has thought about it, has not moved. | Medium | High | Emotional permission, family reassurance, proof you will last. | Partly |

Visitor B is the closest to converting of anyone who lands on this page, and the page makes them
scroll past eleven screens to find the wording — which is then gated behind
`exampleWordingAvailable`. Somebody with a solicitor meeting on Thursday will not do that.

**An express lane for visitor B is the cheapest high-value change available.** Three facts in a
box, reachable from the top: legal name, registered charity number, example wording, one copy
button. It converts a handful of people a month into the most valuable action on the site.

---

## 3. Section-by-section challenge

Fifteen sections, thirteen of them live (two are approval-gated to nothing). Page height
12,357px. Long is not the problem — legacy is a high-consideration decision and this audience
reads. Sequence and redundancy are the problem.

| # | Section | Verdict | Challenge |
|---|---|---|---|
| 1 | **Hero** | Keep, sharpen | H1 sells two different actions ("write your Will" *and* "leave something that outlives you"). Those have different motivations. Form asks 5 interactions for a PDF. Hero image is an aid-delivery photograph — an *appeal* image, not a legacy image. No cost of inaction, no social proof, no format choice. |
| 2 | **Charitable third** | Keep, well placed | Correct job at the correct moment: it removes the "I can't afford to" disqualifier before it forms. Abstract though — two cards of principle where one worked example would land harder. |
| 3 | **Manifesto** | **Move later** | Right content, wrong position. Lebanon puts its manifesto at position 9, after the need, the movement, and how-it-works. By then it has earned the right to a values statement. At position 3 a manifesto reads as branding. At position 8 it reads as conviction. |
| 4 | **Why make an Islamic Will** (4 pillars) | Keep, reweight | The best copy on the page, and a strategic problem: three of four pillars sell **will-writing**, which TZT cannot provide. The page's most persuasive section drives an action it cannot fulfil. Pillar 4 is the only bridge to the actual ask and it is the weakest of the four. |
| 5 | **Impact** (4 tiles) | Keep, fix one tile | "Relief that arrives in hours" is **wrong for this product.** A gift received in 25 years does not deliver speed. That is emergency-appeal copy borrowed onto a perpetuity proposition, and a sharp reader will notice. Legacy impact means *permanence*: wells, endowment, training that creates trainers. |
| 6 | **How it works** | Keep as-is | The strongest structural section on the page. Removes the "what happens next" fear and turns the compliance requirement into the trust asset. Should host the visitor-B express lane. |
| 7 | Will service | Gated off | Correct. See §7 on the partnership option. |
| 8 | **Leaving a gift** | **Split it** | Doing three jobs: emotional reprise, wording provision, tax explanation. The tax panel is the least emotionally useful and most legally exposed content on the page and it is sitting in the middle of the persuasion flow. It stops momentum dead for the large majority of readers whose estates will never touch the 36% rate. |
| 9 | **Independent advice** | **Fold in** | A whole section for what is substantively a disclaimer. Its one genuinely useful element is the solicitor-finding links. Fold the message into How It Works step 2, keep the links as a small block. One fewer section between the reader and the ask. |
| 10 | **Trust** | Keep, rebuild content | Right instinct, generic execution. Four items that any registered charity could print. Missing the only thing a legacy donor actually worries about — see §4. |
| 11 | Voices | Gated off | **The biggest hole on the page.** See §4. |
| 12 | **Speak to our team** | Keep, convert to a form | A `mailto:` is a dead end: nothing tracked, no expectation set, and on mobile it frequently opens nothing at all. Also a monogram where a face should be. Named humans convert on legacy pages; monograms do not. |
| 13 | **FAQ** | Keep, promote two items | 17 questions. FAQ engagement is one of the better predictors of conversion on legacy pages, so this is doing real work at position 13. But *"Will leaving a gift affect what my family receives?"* is **the** objection in Islamic legacy giving and it is inside a closed drawer near the bottom. |
| 14 | **Closing CTA** | Keep | Fine. |
| 15 | **Important information** | Keep, bottom | Necessary. Correctly placed. |

---

## 4. What should exist and does not

Ranked by what I believe each is worth.

### 4.1 An intention step — the missing rung
Non-binding, low friction: *"I have included / I intend to include The Zahra Trust in my Will."*

Minimum version: one more checkbox on the guide form. Proper version: its own short route with a
thank-you that treats it as the significant act it is.

Why it matters: it is the only action on this page that produces a legacy pipeline you can
forecast, steward and report. Everything else produces an email list. It also lets you segment
follow-up by intent rather than blasting one nurture at everyone.

### 4.2 A printed guide, by post
Offer a choice: *email it to me now*, or *post me a printed copy*.

This is my strongest non-obvious recommendation, for five reasons:

1. This audience skews 55+ and print converts better with them.
2. A postal address is a materially more valuable data capture than an email, because legacy
   direct mail is the highest-returning channel in the discipline.
3. A physical booklet gets kept, and gets taken to the solicitor. A PDF gets forgotten in a
   downloads folder.
4. It creates a legitimate, non-salesy follow-up reason: *did it arrive?*
5. It is compliance-neutral, and it differentiates from every other charity's PDF.

Dependency: a fulfilment process and a printed guide. The printed guide is already in production
with TZT's design team, so the asset is coming anyway.

### 4.3 The cost of doing nothing
The page never once says what happens if the reader closes the tab. Lebanon's need cards do this
job with beneficiary scale. The legacy equivalent is not beneficiary suffering — it is the
reader's own family under intestacy in England and Wales: the estate is distributed by statute
rather than by their wishes, Islamic shares are not applied, no guardian is named for children,
and religious dues go unsettled.

That is factual, verifiable, specific to this audience, and it is the strongest untapped
emotional lever on the page.

**One condition, and it is not optional** — see §6 on mortality salience. Never state the loss
without the remedy in the same eyeful.

### 4.4 Social proof. Any social proof at all.
Testimonial gated, narration gated, scholar claim gated, team quote awaiting copy. The page's
entire proof offer is a badge reading "Written for the Shia community", which is a description,
not proof.

Cheapest routes, in order of how fast they can ship:
1. A team quote from a named person at TZT (slot is already built and gated).
2. A count of guide requests to date, once measurable.
3. A scholar endorsement, which is already in the approval pipeline for the guide.
4. An approved supporter quote, initials only.

### 4.5 A named legacy circle
This is the Lebanon lesson most directly transferable, and the page has none of it.

Lebanon's engine is not its imagery, it is **membership**: *"Give once and you're a Friend of
Lebanon: part of a permanent, growing community, not a one-time donor. We write to every Friend
each quarter."* Belonging outperforms transaction, and it converts a one-off act into an
identity.

There is no equivalent here. "Legacy of Zahra donor" appears once, inside a gated testimonial.

The organisation already has the muscle for this: Footsteps does exactly this for monthly donors
— quarterly impact report, handwritten cards, monthly story emails. A legacy circle with a named
identity and a stated promise of what members receive is a proven internal pattern applied to a
higher-value audience.

Note the constraint: it must work **without** Lebanon's live counter, joining ticker or goal bar.
A named circle plus a stated promise does not need any of them. Simulated urgency has no place
next to a person's death.

### 4.6 An express lane for visitor B
Covered in §2. Legal name, charity number, example wording, copy button, reachable from the top.

### 4.7 An explicit contact contract on the form
*"The guide arrives in two minutes. We will email once more, a week later. That is all, unless
you ask us for more."*

The number one reason people abandon a legacy form is fear of being pursued. Naming the limit
removes it, and it costs one line.

### 4.8 Family reassurance as a section, not an FAQ row
Promote the family-shares objection out of the accordion. It is the objection.

### 4.9 Video
Lebanon carries ambassador and field video. This page has none — and the organisation has
*proven* video performance: ARJ specifically flagged the Muqib piece-to-camera content, and
Sarah reported the twelve new creatives from it *"performing the absolute best pretty much
everywhere"*.

Sixty seconds of a scholar or a named team member to camera would outperform any static tile on
this page. Not using the one creative format you have evidence for, on your highest-value page,
is the clearest missed opportunity here.

### 4.10 Smaller, still worth doing
- **Scroll progress indicator.** The page is 12,357px with no length signal. Lebanon has one.
  It is a wayfinding device, not an urgency device, so it is a legitimate borrow.
- **A qualifier line.** *"This guide covers England and Wales."* Counter-intuitively raises
  downstream conversion by improving lead quality.
- **One exit-intent micro-offer**, and only one: *"Not ready? Take just the wording."* At this
  spend, abandoners are the largest addressable group on the page.

---

## 5. What should be removed

| Remove | Why |
|---|---|
| **The phone field** from the hero form | Friction and a trust cost at the exact moment of decision, for near-zero benefit — you cannot ring them without consent anyway. Collect it after conversion, from people who asked to be called. |
| **"Relief that arrives in hours"** impact tile | Wrong product logic. Legacy gifts do not buy speed. |
| **The tax panel**, from mid-flow | Move to the FAQ. Momentum killer, minority relevance, highest legal exposure on the page. |
| **Independent Advice** as a standalone section | Fold into How It Works step 2; keep the solicitor links. |
| **Two of the four "speak to our team" surfaces** | It appears in Impact, Gift, Contact and Closing, plus the modal. Five surfaces for the weaker of two actions dilutes the primary. |
| Nothing else | The page is long, and that is correct for this decision. The problem was never length. |

---

## 6. How to make someone emotionally committed enough to request the guide

Lebanon's emotional sequence is:

> **Shock → Scale → Belonging → Simplicity → Conviction → Proof**

That works because the need is present-tense and the emotion is approach-motivated: *look at
this, act now.*

**Legacy cannot use that sequence, and this is the single most important point in this document.**

People do not fail to write Wills because they are unconvinced. They fail because writing one
means thinking about dying. The barrier is avoidance, not scepticism. So the page's job is not to
raise the value of the outcome — the reader already agrees. Its job is to **lower the
psychological cost of starting.**

The right sequence is:

> **Recognition → Relief → Permission → Meaning → Belonging → Proof → Ease**

| Stage | The move | Present today? |
|---|---|---|
| **Recognition** | Name their actual state: they know they should, they haven't. Recognition beats persuasion because it does not ask them to change their mind, only to act on what they already believe. | Weakly — one clause in the hero lead |
| **Relief** | Reframe the Will from a reckoning into a settling. **"Your account is cleared."** | The page found this line by accident and buried it as pillar 3 |
| **Permission** | No wealth needed. Your family is untouched. Removes both disqualifiers before they form. | Yes, and well done |
| **Meaning** | Sayyida Zahra (sa). The answer to *"why bother?"* — which only lands after relief and permission have cleared the way. | Yes, but too early |
| **Belonging** | A named circle. The people who did this. | **Absent** |
| **Proof** | We will still be here in thirty years. | Generic |
| **Ease** | Three steps, your solicitor holds the pen, nothing is signed here. | Yes, and well done |

Two things follow.

**First: "Relief" should be the spine of the page, and currently it is a buried pillar.**
*"Your khums and religious dues settled first, so nothing is left uncertain for those who come
after you"* is the most emotionally effective sentence anyone has written for this project. It
should be organising the page, not sitting third in a four-card grid.

**Second, and this is a hard constraint on §4.3.** Reminding someone of mortality reliably
strengthens legacy-oriented behaviour — but only when a route to self-continuity is offered in
the same moment. Raise mortality without immediately offering continuity and you trigger
avoidance instead: the reader closes the tab and feels slightly worse about you.

So the intestacy content must never appear alone. Loss and remedy in one eyeful, every time. The
manifesto already does this correctly — *"what continues after you, in the lives of people you
will never meet"* — which is why it works. Any cost-of-inaction section has to be built to the
same rule, and if it cannot be, do not build it.

---

## 7. The strategic question nobody has asked

The compliance tension on this project has been treated as a constraint to be worded around. It
is actually a **proposition problem with a known solution.**

The highest-converting legacy propositions in the UK sector are not guides. They are free
will-writing partnerships — Bequeathed, Farewill, Octopus Legacy, and the panel arrangements
Macmillan uses. ARJ described the mechanism himself: *"What they say is a free will writing
service. And if you read very carefully, they then send you to an independent person."*

A regulated third-party will-writing partner would:

- resolve the conflict-of-interest objection **structurally** rather than lexically, because the
  drafting is done by a regulated firm that answers to the donor;
- unlock the strongest offer in the category, which converts far above a PDF;
- make "free" defensible, because there genuinely is a funded service being provided;
- remove TZT from the advice chain completely.

This is a bigger lever than every page change in this document. It is a partnership decision, not
a CRO decision — but it is the answer to the tension the last month has been spent working
around, and somebody should put it in front of ARJ.

---

## 8. Prioritised changes, ranked by expected impact

**Effect** is on guide-request rate unless the row says otherwise. Ranges are judgement.
**Value** flags changes that move revenue more than they move rate — read those columns
separately, because the top of this list is not the top of the rate list.

### Tier 0 — do this before spending the money

| # | Change | Moves | Est. effect | Conf. | Effort | Depends on |
|---|---|---|---|---|---|---|
| 0 | **Ship Beacon sync + legacy dashboard** | Measurability | Enables everything below | — | — | **Farzan** |

### Tier 1 — highest impact on the page

| # | Change | Moves | Est. effect | Conf. | Effort | Depends on |
|---|---|---|---|---|---|---|
| 1 | **Add an intention step** (checkbox now, dedicated route next) | **Value** | Rate ~0. Largest revenue change on this list. | High | S / M | Stewardship process for pledgers |
| 2 | **Printed guide by post, as a choice** | Rate **and value** | +10–20% rate, materially higher lead value | Med-high | M | Fulfilment + printed guide |
| 3 | **Cut the form to first name + email** | Rate | +8–15% | High | XS | — |
| 4 | **Add social proof — any** | Rate | +5–15% | Med-high | XS once supplied | **TZT copy** |
| 5 | **Express lane for visitor B** | **Value** | Rate ~0. Very high value per conversion. | High | S | Resolve `exampleWordingAvailable` |
| 6 | **Cost of inaction, paired with remedy** | Rate | +5–12% | Medium | S | Must obey §6 |
| 7 | **Explicit contact contract on the form** | Rate | +3–8% | Med-high | XS | — |

### Tier 2 — sequencing and clarity

| # | Change | Moves | Est. effect | Conf. | Effort |
|---|---|---|---|---|---|
| 8 | Make **Relief** the page's spine; promote the "account is cleared" idea | Rate | +5–10% | Medium | M |
| 9 | Move **manifesto** from position 3 to ~8 | Rate | +2–5% | Medium | XS |
| 10 | **Tax panel** out of mid-flow into FAQ | Rate | +2–5% | Med-high | XS |
| 11 | Replace the **"arrives in hours"** tile; reframe impact as permanence | Rate | +2–4% | Medium | XS |
| 12 | Promote **family reassurance** out of the FAQ | Rate | +3–6% | Medium | S |
| 13 | **Contact section: `mailto:` → form** | Conversations | +20–40% on that action | High | S |
| 14 | Fold **Independent Advice** into How It Works | Rate | +1–3% | Medium | S |
| 15 | Rebuild **trust items** around longevity and governance | Rate | +2–5% | Medium | S |
| 16 | **Hero image** → the multi-generational family photograph already in the library (`leaving-a-gift-family-legacy`), not aid delivery | Rate | +2–6% | Medium | XS |

### Tier 3 — worth doing, lower certainty

| # | Change | Moves | Est. effect | Conf. |
|---|---|---|---|---|
| 17 | **Named legacy circle** | Rate + retention | +3–8% | Low-med |
| 18 | **60-second video**, scholar or named team member | Rate | +5–15% | Low-med, but the org has evidence video works |
| 19 | Scroll progress indicator | Rate | +1–2% | Low |
| 20 | Exit-intent "just the wording" micro-offer | Rate | +2–5% | Low-med |
| 21 | Qualifier line | Lead quality | Rate slightly **down**, downstream up | Medium |

### Separate track, larger than all of the above

| # | Change | Moves | Note |
|---|---|---|---|
| 22 | **Regulated will-writing partner** (§7) | Everything | Not a CRO change. The strongest lever available and the actual answer to the compliance tension. |

---

## 9. How to test it, and an honest caveat about your traffic

### If the £500k/month is real
~11,000 sessions/day. Assume a 3% guide-request rate as a starting hypothesis. To detect a 10%
relative lift at 80% power and 5% significance you need roughly 52,000 sessions per arm, so a
two-arm test reads in **about ten days**. That is a comfortable cadence: one clean test per
fortnight, roughly twenty-four tests a year.

Sequence them so the cheap certainties bank first and compound:

1. Form field reduction (#3) — fastest, highest confidence
2. Contact contract (#7) — one line
3. Format choice (#2) — the biggest single swing
4. Cost of inaction (#6) — needs the most careful execution, test last of the Tier 1s

Run #1, #4 and #5 as ships, not tests. Reducing friction, adding proof and serving your
highest-value visitor do not need permission from a p-value.

### If it is not real — and today it is not
The status call puts UK Meta at about £200/day and Google search at £40. Call it £270/day, so
roughly 180 clicks and perhaps **five guide requests a day.** At that volume a 10% lift takes
years to detect and A/B testing is not a tool you have.

So the honest advice diverges by traffic, and I would rather say so than sell you a test plan
you cannot run:

- **At today's spend:** do not test. Ship the best-practice version of all of Tier 1, then read
  qualitative signals — five session recordings a week, the actual questions arriving in the
  legacy inbox, and what Sabine hears on the phone. Sabine's call notes are already producing
  better conversion insight than the dashboard is: *"our organisation came up on her Instagram
  feed, she decided to research us further, liked what she saw."* That is a documented journey
  no attribution model on this stack will ever show you.
- **Before scaling to £500k/month:** ship Tier 0, or you will be buying traffic you cannot read.

### What to instrument
The 16 `data-cta` values already on the page are a good start and nothing consumes them. Add:

- scroll depth at each section boundary, to find where visitor C actually leaves;
- FAQ open events by question, which is the cheapest voice-of-customer data on the site and will
  tell you which objection to promote next;
- form field abandonment, to confirm or kill my claim about the phone field;
- intention-step completion, separately from guide requests, forever. They are different
  products and must never share a KPI.
