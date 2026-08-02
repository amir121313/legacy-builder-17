# Legacy of Zahra, Questionnaire Review Notes

This document tracks the Khalil-pass changes and the current classification of
every question in the flow. It is internal (never surfaced to donors).

## Khalil-pass changes applied

1. **Email captured first.** `intro_email` is now the very first screen. The
   `applicantEmail` field is required, stored in the autosaved draft
   immediately, echoed on the review screen and the confirmation summary, and
   included in every submission (even partial follow-ups).
2. **Structured, region-aware address.** The single `address` textarea is
   replaced with `addressLine1 / addressLine2 / addressCity / addressRegion /
   addressPostcode`. Labels swap per region, County (UK, optional) /
   Province (CA) / State (US); Postcode / Postal code / ZIP code. The legacy
   `address` field is kept optional so older drafts still validate.
3. **One shared form, region-tagged submission.** No forking. Every submission
   carries `submissionRegion` (UK/CA/US) and a `notifyInbox` tag pointing at
   `legacy@zahratrust.com`. TODO: confirm final per-region destination /
   mailing list with Sarah + Mehak before launch.
4. **Three-option legacy-gift question.** `leaveGiftToTzt` now offers Yes /
   "Yes, but I would like more information first" / Not at this time. The
   middle option sets `wantsMoreInfo=yes` on the payload so the legacy team
   can follow up; downstream wording/amount screens still only show for
   `yes`.
5. **Capital W on "Will".** Every reference to the document is capitalised.
   Ordinary verb "will" is untouched.
6. **Essential vs Skippable, see below.**
7. **Submission produces both an email and a stored record.** Netlify Forms
   keeps the stored record; the region-tagged payload drives the email
   notification to the legacy inbox.
8. **Confirmation returns a keepable summary.** The thank-you screen renders a
   "Your Will summary" card with the answers the supporter provided plus the
   region-appropriate suggested bequest wording. A "Print or save as PDF"
   button uses the browser print dialog, no new dependencies.
9. **Regional terminology.** `region.legalProfessional` (solicitor / lawyer)
   is used everywhere the professional is referenced. Privacy-policy line
   remains a placeholder pending per-region URLs.

## Essential vs Skippable

| Step id                       | Section        | Classification | Notes |
| ----------------------------- | -------------- | -------------- | ----- |
| intro_email                   | Introduction   | Essential      | New. Required to proceed. |
| intro_welcome                 | Introduction   | Essential (interstitial) | No input. |
| intro_region                  | Introduction   | Essential      | Drives wording. |
| intro_before_you_start        | Introduction   | Essential (interstitial) | |
| details_first_names           | Contact        | Essential      | Name + gender (Ja'fari relevance). |
| details_address               | Contact        | Essential      | Line 1 / city / postcode required. |
| details_revoke_note           | Contact        | Essential (interstitial) | Legal note. |
| family_intro                  | Family         | Essential (interstitial) | |
| family_married + children     | Family         | Essential      | Core Ja'fari inputs. |
| family_expect_marriage        | Family         | Skippable      | Candidate to remove. |
| family_grandchildren          | Family         | Essential      | Both lines under Ja'fari. |
| family_parents                | Family         | Essential      | |
| family_sibling_counts         | Family         | Skippable      | Detail, offer Skip. |
| family_non_muslim_relatives   | Family         | Skippable      | Sensitive; offer Skip. |
| executors_one                 | Executors      | Essential      | One name required. |
| executors_two                 | Executors      | Skippable      | Already ghost / Skip. |
| guardians_details             | Guardians      | Essential (when children) | |
| assets_banks / pensions / other | Assets       | Skippable      | Already Skip. |
| gift_intro                    | Bequests       | Essential (interstitial) | |
| gift_bequests_text            | Bequests       | Skippable      | Already Skip. |
| gift_leave_to_tzt             | Legacy gift    | Essential      | Three options (Khalil change 4). |
| gift_wording                  | Legacy gift    | Essential (yes-path interstitial) | |
| gift_amount                   | Legacy gift    | Essential (yes-path) | Only when yes. |
| gift_legacy_circle            | Legacy gift    | Skippable      | Relationship opt-in. |
| review                        | Review         | Essential      | |
| consent                       | Consent        | Essential      | Privacy tick. |
| thank_you                     | Confirmation   | Essential (summary) | Printable. |

No genuinely essential question has aggressive format validation added in
this pass. Skippable questions never block submission.
