# One product: unification plan

The landing page repo (`legacy-builder-17`) is now the product. `legacy-of-zahra-form`
becomes a reference implementation. Written 4 August 2026 from all inputs.

## What I found before planning

The landing repo already contains a copy of the questionnaire at
`src/legacy-questionnaire/`, but the two repos have **diverged in both
directions**, so this is a merge, not a port:

| | Landing copy | Standalone repo |
|---|---|---|
| Submission | `/__forms.html` (SSR-safe) — **but that file does not exist** | POST `/` (works only for a static SPA) |
| Applicant contact | `applicantEmail`, structured address, `submissionRegion`, `wantsMoreInfo` | `email` + `phone` (phone = callback consent) |
| 3 Aug UX pass | absent | merged intros, parked expect-marriage, grouped skippable siblings, honest confirmation |
| Palette | a **third** palette (`#006F7A/#022E33/#B68A4E/#FAF6EE`) + Inter/Fraunces (never loaded) | its own palette |

So: take the landing copy's richer data model, apply the standalone's UX pass,
and retheme onto the real TZT tokens.

**Three latent breakages found:**

1. `lib/api.ts` POSTs to `/__forms.html`, which was never created. Netlify would
   have no registered form, and the SSR catch-all would 404 the POST. The
   questionnaire has never been able to submit from this repo. It went unnoticed
   because the route was gated off.
2. `questionnaire.css` requests **Inter** and **Fraunces**. Neither is loaded, so
   every questionnaire screen renders in fallback faces while the landing page
   renders in Lato/Open Sans — the clearest possible "separate app" tell.
3. Questionnaire completion does not touch Mailchimp, so the workflow ARJ
   specified in the Farzan call (completion → tag → Beacon task for Fatima →
   email) cannot fire.

## Direct stakeholder requests from the 3 Aug standup, not yet implemented

These are quotes, and they override my earlier choices where they conflict.

- **Hero heading → "What will you leave behind?"** — Mehak, twice: *"instead of
  that, can we have something like a question… more provoking"*, and Khalil:
  *"that's the stronger statement."* Replaces "The Islamic Will you have been
  meaning to write."
- **Hero subline** — Mehak: *"your will protects the people you love, settles
  your duty, sets a legacy in motion"* + *"we'll email you the guide."*
- **Add the geography** — Khalil: *"Shia community **in the UK**. Because there's
  something very powerful about that geography."*
- **"Send Fatima a message" → a callback request.** Mehak: *"we are already doing
  the email. So instead of send Fatima a message, we can say request a
  callback."* Khalil: *"we keep her email there… but the button would be a
  callback button… 'have Fatima call me'. That would need the Beacon
  integration."* **This reverses the CTA label the user asked for last turn** —
  flagged in the summary.
- **Put the questionnaire on the landing page.** Mehak: *"and where is the
  questionnaire?"* — it needs a real pathway, not a hidden route.
- **Avoid "free"** (already done) and keep the repeating legal line (already done;
  Khalil praised it).
- **Mobile QA** — Khalil: keep paired items side by side rather than stacked
  where it still reads.
- **Alignment** — Mehak: the CTA card gaps should line up.
- **Headings on one line where possible** — Mehak, on "Three steps. Your
  solicitor holds the pen."

## Work

1. **Shared site chrome.** Extract `SiteHeader` used by both surfaces: same logo,
   same bar. `variant="landing"` keeps nav + CTA; `variant="questionnaire"`
   shows progress and a save-and-exit link. This is what stops the questionnaire
   reading as a different website.
2. **Retheme the questionnaire** onto `tzt-tokens.css`. Delete the third palette
   and the two unloaded font families; map its component classes onto the
   landing page's button/field/pill patterns.
3. **Apply the 3 Aug UX pass** to the landing copy: fold section intros into
   first questions, park "expect to marry soon", group + skip sibling counts,
   merge the three asset screens, rewrite the confirmation to promise only what
   is true, "suggested" → "example" wording.
4. **Add `applicantPhone`** as callback consent, matching the landing page's
   treatment and the Beacon workflow.
5. **Create `public/__forms.html`** with every field, and extend the build-time
   parity check from the standalone repo so drift fails the build.
6. **Dual submission**: Netlify Forms for the full intake record, plus the
   existing Mailchimp server function with a new `will_form_complete` action so
   the Beacon task fires. Netlify Forms failure no longer loses the lead.
7. **Landing page pass** applying every quote above, plus a questionnaire pathway
   section.
8. **Verify**: build, click-through, submission payloads, contrast, mobile,
   noindex on the questionnaire only.

## Guardrails (unchanged)

Capture only, no inheritance calculation. Ja'fari-aware tree. All religious,
legal and tax copy stays PLACEHOLDER behind the approval flags. `?review=1`
badges. The questionnaire keeps its own "in review" banner and `noindex` until
Khalil's compliance check lands — that check was still outstanding at the 3 Aug
standup, so shipping it as public-ready would misrepresent its status.
