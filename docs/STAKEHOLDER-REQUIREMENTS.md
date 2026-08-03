# Stakeholder Requirements

**Source:** three transcripts, all recorded Wed 29 July 2026.

1. `The Zahra Trust Weekly Status Call` — Ali Jaffar (ARJ, client), Sarah Ali, Mehak Raza, Sara Chan
2. `Daily Standup!` — Khalil G, Mehak Raza, Manaksha Memon, Hodan Mohamed
3. `TZT weekly status call debrief & next steps` — Sarah Ali, Mehak Raza, Manaksha Memon

**Scope note.** Requirements are tagged `[PAGE]` where they change the Legacy of Zahra UK
landing page, `[ASSET]` where they change the guide PDF or ads, and `[PROCESS]` where they
change how the team works. Only `[PAGE]` items are implemented here. Everything else is
recorded so nothing is lost.

**Status note.** Build 17 already carries a substantial compliance remediation layer
(`src/config/flags.ts`, `src/config/banned-copy.ts`, `src/components/legacy-compliance.tsx`).
Several mandatory items below were therefore already closed before this review. Each one is
marked `ALREADY MET` or `RESIDUAL GAP` so the client can see what is genuinely outstanding
rather than being told the same news twice.

---

## A. Mandatory

Launch blockers. ARJ was explicit that the compliance issues stop launch, and that he now
signs off everything himself before it reaches a solicitor.

### A1. A fundraiser must not give legal advice — remove the consultation offer `[PAGE]`

> ARJ: *"the code is explicit that the fundraiser must not give legal advice... What we're
> doing is go to our fundraiser who will give you exact wording to put in your will. Can you
> imagine the limitations that that has when the fundraiser is paid by TZT?"*

The flagged surface was "Thinking about leaving a gift in your will?" plus "Book a free
15-minute consultation", routing to Fatima Gulamali, a fundraiser.

**Requirement:** no consultation offer, no promise of step-by-step will guidance from a TZT
staff member. Confirmed by Mehak: *"we cannot have a fundraiser giving a will writing
advice, even a 15-minute consultation."*

**Status: ALREADY MET.** `consultation` and `free 15` are in `ALWAYS_BANNED`. The panel now
reads "Thinking About Leaving a Gift in Your Will?" with the CTA "Speak to our team about
leaving a gift", and the modal narrows scope to "the programmes your gift would support".

### A2. The word "free" must not appear `[PAGE]` `[ASSET]`

> ARJ: *"the very fact that we're using the word free would suggest that it would otherwise
> be chargeable. And if it's chargeable, that it falls under regulation."*

Same for "no cost" and "no obligation".

**Contradiction, and how it resolves.** Sarah Ali pushed back that charities legitimately
advertise free will-writing services and that the copy matched Macmillan. ARJ's counter is
the one that decides it: Macmillan says *free will-writing service* and then routes the donor
to an **independent** person, whereas this page routed to TZT's own fundraiser. The words
were never the real problem; the routing was. ARJ holds the regulatory risk, so his call
stands. There is also no will-writing service live on this page today, so "free" has nothing
to attach to.

**Status: ALREADY MET.** `free will`, `no obligation`, `no cost` all banned.

### A3. Reframe "exact wording" as example wording, with a disclaimer `[PAGE]`

> ARJ: *"Say fix, call it example wording you can pass to your solicitor. And add a line:
> this isn't legal advice. We always recommend you speak to your own solicitor."*

**Status: ALREADY MET.** `ExampleWordingBlock` is headed "Example Wording for Your Solicitor"
and closes with *"This is example wording only. It is not legal advice and it has not been
drafted for your circumstances. Your solicitor should draft the clause that goes into your
Will."*

### A4. Remove personalised tax claims `[PAGE]`

> ARJ: *"Tax savings are available to you. This personalizes tax advice, which a fundraiser
> shouldn't give. It could also be challenged as misleading under the ASA CAP advertising
> rules, implies guaranteed personal benefit. Reframe as general information... and signpost
> to their own advisor, stretchgov.uk."*

**Status: ALREADY MET.** `tax savings` and `guaranteed` are banned. The section is now "How
Charitable Gifts Are Treated for Tax", states the position in England and Wales in the third
person, links to GOV.UK, and closes with a not-tax-advice line.

### A5. Remove crypto, shares and life insurance as things "our team can answer questions on" `[PAGE]`

> ARJ: *"This is the riskiest bit. Positioning your team as answering questions on gifting
> shares, crypto, and life insurance can stray into advising on or arranging investments,
> which is FCA regulated."*

**Contradiction, and how it resolves.** Khalil noted crypto is *"actually a huge market
opportunity"* and asked whether TZT objects to crypto itself or to the conversation. Answer,
from the transcript itself: the conversation. Crypto giving can still be accepted; it just
cannot be advertised as something a fundraiser will advise on. Off the page, into the gift
acceptance policy.

**Status: ALREADY MET.** `crypto` and `cryptocurrency` banned. The page now says only that
TZT *"considers gifts of certain assets, such as shares or property, case by case. We cannot
advise on whether such a gift is suitable for you."*

### A6. Route donors to independent, regulated advice, not to TZT `[PAGE]`

The structural fix behind A1 to A5. ARJ: *"the guide won't save us with this kind of
front-end information."*

**Status: MET IN COPY, RESIDUAL GAP IN JOURNEY.** `IndependentAdviceSection` states TZT does
not draft wills and does not advise, and signposts the Law Society and the SRA. What is
missing is that the *page never shows the donor the journey* — request guide, take it to your
own solicitor, tell us afterwards if you decide to include us. Today the independent-advice
message reads as a disclaimer wall in the middle of the page rather than as step two of a
three-step path. **Implemented in this build** as a "How it works" section, so the compliant
route is also the persuasive route.

### A7. Named legacy contact must be someone available at launch `[PAGE]`

> Mehak: *"Fatma and Gulamali will be available after the 17th of August."*
> ARJ: *"We can send the stuff to Azhar."*

`namedContactApproved` is the one flag currently `true`, and the section names Fatima
Gulamali. If the page goes live before 17 August it names an unavailable contact.

**Status: RESIDUAL GAP.** **Fixed in this build** by moving the contact to a single
`NAMED_CONTACT` config object so the swap is a one-line change, with a dated note recording
why.

### A8. Sanity-check the will form and landing pages, not just the guide `[PAGE]`

> Manaksha: *"if you can just give it one more sanity check to the will writing form and
> landing pages as well."*

**Status: RESIDUAL GAPS FOUND.** Four, all fixed in this build:

| # | Where | Problem |
|---|---|---|
| 1 | FAQ, "difference between an Islamic Will and a regular Will" | Contains **"legally valid"**, which `banned-copy.ts` bans while `willServiceApproved` is false. A banned phrase renders on the live page today. |
| 2 | FAQ, "Will leaving a gift affect what my family receives?" | Opens **"Not meaningfully."** That is a conclusion about the reader's own estate. Reframed to describe the mechanism only. |
| 3 | `Block6WriteWill` "What's Included" card | Claims "Reviewed by qualified Shia scholars" gated only by `willServiceApproved`, not by `scholarReviewClaimApproved`. If the service is approved before the scholar review is, an unapproved claim ships. |
| 4 | Both lead forms | No link to the privacy policy at the point of collection. UK GDPR Article 13 transparency. |

### A9. Substantiate or remove factual claims `[PAGE]`

Not raised in the transcripts, but it sits squarely inside the ASA CAP and Fundraising Code
exposure ARJ is worried about, and it is cheaper to fix now than to defend later.

- Footer: **"91% of every pound reaching those we serve"** — needs a source and a period.
- Footer: **"Holds ECOSOC consultative status with the United Nations"** — verifiable, should
  be dated.
- Impact tile: **"serves 200+ families for decades"** — an impact claim.

**Status: RESIDUAL GAP.** **Fixed in this build** by gating all numeric claims behind a new
`impactClaimsApproved` flag, with the required source named in the code comment, matching the
existing flag pattern. While false, the copy renders without the number rather than
disappearing.

---

## B. Recommended

Strongly advised, not launch-blocking.

- **B1. Friendly estate solicitors per region, for warm intros `[PROCESS]`.** ARJ: *"I still
  need to find you the attorneys as well, for each of the regions."* Sarah: *"it's not
  necessary for launch, but it is ideal."* The page already has the mechanism:
  `UK_ADVICE_PROVIDERS` holds two placeholder slots, and `ProviderList` refuses to render
  until both are resolved, falling back to the Law Society and SRA. Nothing to build; two
  names to supply.
- **B2. Independent solicitor review before the client sees copy `[PROCESS]`.** Mehak will
  approach Bates Wells for a small retainer. ARJ wants internal AI review first so the
  solicitor is only signing off: *"I want to be in a position where we've done all of our due
  diligence first so that she just gives it a sign off."*
- **B3. Gift acceptance policy `[PROCESS]`.** Sarah: the policy is what makes it safe for a
  donor care officer to discuss non-cash gifts at all. This is the correct long-term home for
  the crypto and shares conversation removed in A5.
- **B4. Pause the "free will writing guide" Meta ads `[ASSET]`.** Khalil: *"even the meta-ads,
  the meta-ads was free will writing guide... I'll let Sarah just say, pause on that."* Same
  A2 problem, outside this repo.
- **B5. Confirm the Muhammad Rizvi reference with Sheikh `[ASSET]`.** Guide only. The page
  already gates all scholar attribution behind `scholarAttributionApproved`.

---

## C. Nice to have

- **C1. Guide PDF redesigned by TZT's internal team `[ASSET]`.** Reassigned to TZT (Farhan or
  Zahra Batul). The three-week-old design ticket was the other launch blocker. Does not touch
  this repo.
- **C2. MailChimp tag to Beacon sync `[PROCESS]`.** Blocked on Farzan. The page already posts
  a `sourceTag` and an `action` field, so no page change is needed when the sync lands.
- **C3. Regional guides for US, Australia and Canada `[ASSET]`.** All four need the same A1 to
  A5 treatment. This page is UK only, and `legacy-compliance.tsx` is deliberately UK-scoped
  with a comment forbidding reuse of the entity details across regions.

---

## D. Questions and assumptions

Things I could not resolve from the transcripts or the code. I have made a call on each and
proceeded, so nothing is blocked; each one is cheap to reverse.

| # | Question | Assumption taken |
|---|---|---|
| D1 | Does the page launch before or after 17 August? | Assumed **before**, so the named contact must not be Fatima. Change one line in `NAMED_CONTACT` if it launches later. |
| D2 | Is the 91% figure current, and for which financial year? | Assumed **unverified**. Gated. Copy reads without it until `impactClaimsApproved` is true. |
| D3 | Will `willServiceApproved` ever be true for this page, or has the online will service been dropped? | Assumed **still intended but unapproved**. All gating preserved, no gated code deleted, and the A8/3 scholar-claim bug fixed so it is safe if the flag flips. |
| D4 | Is there an approved supporter quote, or is the K.T. testimonial still placeholder? | Assumed **still placeholder** (`testimonialApproved` is false). Added an attributable TZT team quote instead, which needs no donor consent, so the page is not left with zero social proof. |
| D5 | Is `legacy@zahratrust.com` monitored, and is `info@zahratrust.com` the right address for the deliverability note? | Assumed both are live. The two were inconsistent; unified on `legacy@` for legacy enquiries. |
| D6 | Which hadith, and with which citation, has been approved? | Assumed **none yet** (`hadithCitationApproved` is false). The new emotional copy therefore carries no narration or citation at all, and works without one. |
| D7 | Is the Fundraising Regulator badge licensed for TZT? | Assumed **not confirmed**. Added the Charity Commission register link, which is public and needs no licence, and left a gated slot for the badge. |

---

## E. Superseded, and deliberately not implemented

Recorded so it is clear these were read and set aside, not missed.

- **Launch on 3 August.** Superseded within the same call: *"we're going to have to delay the
  legacy launch... we may just need to delay it by a week."* Then in standup: *"end of next
  week."*
- **All legacy calls to Fatima Gulamali.** Superseded twice: by Azhar until 17 August, and in
  principle by A6, which sends will questions to the donor's own solicitor.
- **SA Philanthropy designs the guide.** Superseded: ARJ *"I do think we're have to get this
  design by the marketing team."*
- **Sarah Ali's position that the existing copy was already sector-compliant.** Superseded by
  ARJ's decision. See A2.
- **Everything in transcript 3.** Agency process, reporting cadence, Asana discipline,
  stakeholder chasing. Real and important, but it does not touch the page. Not implemented,
  not forgotten.
