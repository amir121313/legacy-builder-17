/**
 * Alt text for the official TZT asset pack.
 *
 * Deliberately hand written and deliberately NOT generated. A generator can
 * resize an image; it cannot describe one, and alt text derived from a filename
 * ("tzt boy box winter") is worse than useless because it passes an automated
 * check while telling a screen reader nothing.
 *
 * Rules applied here:
 *
 *   - Describe what a sighted reader gains from the photograph, in context. Not
 *     the file, not the composition, and never "image of".
 *   - Name the country or programme where the photograph shows it, because that
 *     is the part carrying the meaning on this page.
 *   - Do not editorialise about the people in the photograph. Several of these
 *     images show named programmes and identifiable faces; describing somebody as
 *     "grateful" or "desperate" is an assumption about a real person.
 *   - Keep each one under roughly 150 characters, which is where screen readers
 *     and their users start to lose the thread.
 *
 * These are the DEFAULTS. Where an image is used decoratively, the usage passes
 * alt="" explicitly and overrides this, which is correct: the same photograph can
 * be content in one place and decoration in another. See the Img component.
 */

export const ALT_TEXT = {
  /** Nav and footer. */
  zahraTrustLogo: "The Zahra Trust",

  /** The guide itself, wherever it is referenced. */
  legacyOfZahraGuideCover:
    "The Legacy of Zahra (sa) Islamic Wills Guide, United Kingdom edition, front cover",

  /** Named contact portrait. Only ever rendered beside her own name. */
  fatimaCircle320: "Fatima Gulamali, Donor Relations at The Zahra Trust",

  /**
   * Hero and the gift section. A mother and her three daughters: the pack's only
   * multi-generational family photograph, which is why it carries the legacy
   * proposition better than any aid-delivery image can.
   */
  leavingAGiftFamilyLegacy:
    "A mother and her three daughters, supported by The Zahra Trust, standing together and smiling",

  /** Impact: clean water. The programme banner is visible in the photograph. */
  impactWellBamyan:
    "Two young girls carrying water containers at a Zahra Trust water aid point in Bamyan, Afghanistan",

  /** Impact: orphan care. */
  impactOrphan: "A young boy held in his mother's arms at a Zahra Trust distribution",

  /** Impact: vocational training for widows. */
  impactWidowTraining:
    "A woman at a sewing machine during vocational training supported by The Zahra Trust",

  /** Impact: midwifery training, the most self-perpetuating programme in the pack. */
  tztMidwifery:
    "Trainees receiving equipment on The Zahra Trust Midwifery Training Programme in Afghanistan",

  /** Gift section and trust. Aid handed over at a family's door. */
  tztAidDelivery:
    "A Zahra Trust field worker handing a food parcel to a woman at the door of her home",

  /** Gift section. */
  tztBoyBoxWinter: "A boy in winter clothing carrying a Zahra Trust aid box",

  /** Gift section and trust: our own teams on the ground. */
  tztWorkerChildren: "A Zahra Trust field worker standing with a group of children he has visited",

  /** Closing band. Photographed in Syria during Ramadan. */
  tztSyriaRamadan: "Four young children beside a Zahra Trust Ramadan food parcel in Syria",

  /** Trust section. Carries the Zahra Trust mark in the photograph itself. */
  tztFamilyGroup: "A family standing in the doorway of their home, supported by The Zahra Trust",

  /** Available, currently unused on this page. Kept described so it is ready. */
  tztBoyFoodBox: "A boy carrying a Zahra Trust food parcel outside his home",
  tztGirlBox: "A girl holding a Zahra Trust aid parcel",
  tztYoungManBox: "A young man carrying a Zahra Trust aid parcel",
} as const;
