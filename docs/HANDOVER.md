# Handover — what unblocks the rest

Everything in the approved CRO programme is implemented. What remains is not code:
each item below is a business decision, an asset or a legal question, and each one
has a flag or a config constant already wired so that supplying the answer is a
one-line change with no further development.

## Flags waiting on a decision

| Flag | In | Ships when |
|---|---|---|
| `postalGuideAvailable` | `src/config/flags.ts` | The printed guide exists, someone owns fulfilment and a turnaround, and address retention has had a UK GDPR review. **Verified working.** |
| `legacyCircleApproved` | `src/config/flags.ts` | ARJ names the circle and someone owns the promise in `LEGACY_CIRCLE.receives`. Model it on what Footsteps actually delivers. |
| `videoApproved` | `src/config/flags.ts` | A video, poster and **captions** exist. See `LEGACY_VIDEO`. |
| `guideRequestCountApproved` | `src/config/flags.ts` | The legacy dashboard can supply a real count with a date and a refresh cadence. |
| `testimonialApproved` | `src/config/flags.ts` | An approved supporter quote. Initials only. |
| `teamQuoteAvailable` | `src/components/legacy-compliance.tsx` | Two or three real sentences from a named person at TZT. **The page still has no social proof without this.** |
| `hadithCitationApproved` | `src/config/flags.ts` | Scholar sign-off on narration and citation. |
| `scholarReviewClaimApproved` | `src/config/flags.ts` | Confirmation that content was in fact reviewed by scholars. |
| `willServiceApproved` | `src/config/flags.ts` | The online Will service is approved. Also un-gates `/questionnaire`. |
| `impactClaimsApproved` | `src/config/flags.ts` | Sources and periods for the 91% figure, ECOSOC status and the "200+ families" claim. |

## Config waiting on content

- `NAMED_CONTACT` in `src/config/contact.ts` — **swap `AZHAR` to `FATIMA` on 17 August 2026.**
  Deliberately a manual one-line change rather than a date check, so it cannot flip
  silently on a day nobody is watching.
- `UK_ADVICE_PROVIDERS` in `src/components/legacy-compliance.tsx` — two friendly estate
  solicitors. Requested 29 June. Until then the page falls back to the Law Society
  and the SRA register, which is a legitimate destination, so this is an improvement
  rather than a blocker.
- `UK_ENTITY.registeredAddress` — the registered office address. The example wording
  falls back to a shorter form without it.


## Imagery (resolved 2026-08-03)

The official TZT asset pack is wired in. There are **no placeholder or broken
images left**: the Lovable CDN pointer files that 404d outside Lovable are gone,
and every image is a real bundled import that works in development and production.

| Where | What |
|---|---|
| `src/assets/source/` | Untouched originals. Never imported, so never bundled. |
| `scripts/optimise-images.mjs` | The pipeline. Run with `npm run images`. Needs `sharp`. |
| `src/assets/optimised/` | Generated variants. **Committed on purpose.** |
| `src/assets/images.ts` | Generated manifest. **Committed.** Do not hand edit. |
| `src/assets/alt-text.ts` | Alt text. Hand written. **Edit it here.** |
| `src/components/img.tsx` | The only way images are rendered. |

Both generated outputs are committed so that no deploy host ever has to compile a
native binary. `sharp` is a developer-only devDependency.

**To add or change an image:** drop it in `src/assets/source/`, add its alt text to
`alt-text.ts`, run `npm run images`, then reference the new key.

**Delivered bytes for a desktop pageview: 4098KB to 333KB, a 92% reduction.**
The logo alone went from 729KB to 21KB; it had been shipping a 1315x660 PNG to
render 50px tall.

**Three images in the pack are unused**, already described in `alt-text.ts` and
ready to use: `tztBoyFoodBox`, `tztGirlBox`, `tztYoungManBox`. Two are small
(257x215 and 194x259), so they suit small squares only.

**Fatima's portrait is in, and keyed to her contact record rather than to the
page.** It appears automatically when `NAMED_CONTACT` is swapped to `FATIMA` on
17 August. Until then the cover contact gets a monogram, because one person's face
above another person's name is a misrepresentation, not a placeholder.

**Still needed for the hero at very large viewports.** The family legacy image is
1600px wide, which covers up to about a 1600px viewport at 1x. On a 2560px display
it is being stretched. Nothing is broken and the heavy scrim hides most of it, but
a 2400px version of that one photograph would remove the last soft edge.

## Not implemented, and why

- **Tier 0: Beacon sync and the legacy dashboard.** Blocked on Farzan, outside this
  repo. The page now emits every event an analytics stack needs, so nothing further
  is required here once the sync lands. This remains the highest priority item
  overall: until it exists, guide requests are not attributable to a source and
  follow-ups are not traceable to an outcome.
- **A regulated will-writing partner** (`CRO-AUDIT.md` §7). A partnership decision,
  not a page change. It resolves the conflict-of-interest objection structurally
  rather than lexically, unlocks the strongest offer in the category, and removes
  TZT from the advice chain. Bigger lever than anything in this repo. Someone should
  put it in front of ARJ.
- **The other three regional guides and the Meta ads.** Different assets. The ads
  still say "free will writing guide", which is the same problem ARJ flagged.

## Two things that need a legal eye, not a developer

1. **The intestacy content** in the With/Without a Will section. It follows the exact
   pattern ARJ asked for on tax: general information, third person, attributed to
   GOV.UK, with a signpost to the reader's own solicitor. It is the same category of
   statement as the inheritance tax copy that was already approved, but it is new
   copy about the law and should be read by whoever reads the rest.
2. **The intention step wording.** It states three times that it is not binding and
   does not change anyone's Will. Worth confirming that recording an intention
   creates no expectation TZT would not want, and that the retention period for
   intention records is covered by the privacy policy.
