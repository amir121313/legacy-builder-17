/**
 * Single region config block driving currency, the word for the legal
 * professional, charity registration details, exact bequest wording, and
 * which optional sections apply per region.
 *
 * PLACEHOLDER: every bequest wording and charity registration line must be
 * confirmed by ARJ and a solicitor before launch.
 *
 * This is the SINGLE place region-specific legal wording lives. The
 * questionnaire questions are universal; only the strings below change per
 * region. Do not fork the questionnaire by region (Task 3).
 *
 * TODO: solicitor wording review, all three bequest strings.
 * TODO: UK terminology, confirm "solicitor", charity + company numbers.
 * TODO: Ontario terminology, Canadian wills are provincial; confirm Ontario
 *   "estate trustee" wording (and whether other provinces need variants).
 * TODO: US terminology, wills are state-level; confirm "lawyer", EIN + DBA.
 * TODO: regional legal wording, name a sign-off owner per region before launch.
 */

export type RegionCode = "UK" | "CA" | "US";

export interface RegionConfig {
  code: RegionCode;
  label: string;
  currencyCode: "GBP" | "CAD" | "USD";
  currencySymbol: "£" | "C$" | "$";
  /*
   * The term for the professional who prepares the will, per region.
   *
   * A union, not a string, on purpose. ARJ's instruction was that these terms
   * must never be mixed across regions: a UK reader sees "solicitor", a
   * Canadian or US reader sees "lawyer", and "legal adviser" is not used because
   * it is not the term any of the three markets uses for a will draftsperson.
   * Typing it as a union means a future edit that puts "solicitor" on the US
   * region fails the build instead of shipping.
   */
  legalProfessional: "solicitor" | "lawyer";
  /** Plural form ("solicitors" / "lawyers"). */
  legalProfessionalPlural: "solicitors" | "lawyers";
  charity: {
    legalName: string;
    /** Used in donor-facing summaries (no dashes, per TZT vocabulary). */
    displayName: string;
    registrationLine: string;
  };
  /** Exact bequest wording. PLACEHOLDER pending solicitor sign off. */
  bequestWording: string;
  flags: {
    inheritanceTaxSection: boolean;
    giftAid: boolean;
  };
  /** Short, neutral local-tax line for regions without an IHT section. */
  localTaxNote?: string;
}

export const REGIONS: Record<RegionCode, RegionConfig> = {
  // TODO: UK terminology, solicitor; confirm charity/company registration.
  UK: {
    code: "UK",
    label: "United Kingdom",
    currencyCode: "GBP",
    currencySymbol: "£",
    legalProfessional: "solicitor",
    legalProfessionalPlural: "solicitors",
    charity: {
      legalName: "The Zahra Trust",
      displayName: "The Zahra Trust",
      registrationLine: "Registered charity number 1129501, company number 06842695.",
    },
    bequestWording:
      "I give to The Zahra Trust, registered charity number 1129501, company number 06842695, the sum of GBP ______ (or ______ percent of my estate) for its charitable purposes.",
    flags: {
      inheritanceTaxSection: true,
      giftAid: true,
    },
  },
  // TODO: Ontario terminology, provincial wills; confirm "estate trustee" +
  // CRA registration; consider per-province variants beyond Ontario.
  CA: {
    code: "CA",
    label: "Canada",
    currencyCode: "CAD",
    currencySymbol: "C$",
    legalProfessional: "lawyer",
    legalProfessionalPlural: "lawyers",
    charity: {
      legalName: "The Zahra Trust Canada",
      displayName: "The Zahra Trust Canada",
      registrationLine: "Registered charity number 731746681RR0001.",
    },
    bequestWording:
      "My estate trustees shall pay the sum of CAD ______ or ______ percent of the residue of my estate to The Zahra Trust Canada, registered charity number 731746681RR0001, for its charitable purposes.",
    flags: {
      inheritanceTaxSection: false,
      giftAid: false,
    },
    // PLACEHOLDER: confirm wording with a Canadian tax adviser.
    localTaxNote:
      "Tax treatment of charitable gifts differs in Canada. Please seek local tax advice from a qualified adviser.",
  },
  // TODO: US terminology, state-level wills; confirm "lawyer", EIN + DBA usage.
  US: {
    code: "US",
    label: "United States",
    currencyCode: "USD",
    currencySymbol: "$",
    legalProfessional: "lawyer",
    legalProfessionalPlural: "lawyers",
    charity: {
      legalName: "Zahra Foundation Ltd",
      displayName: "The Zahra Trust USA",
      registrationLine:
        "Zahra Foundation Ltd, doing business as The Zahra Trust USA. EIN 47-2790358.",
    },
    bequestWording:
      "I give to Zahra Foundation Ltd, doing business as The Zahra Trust USA, EIN 47-2790358, the sum of USD ______ (or ______ percent of my estate) for its charitable purposes.",
    flags: {
      inheritanceTaxSection: false,
      giftAid: false,
    },
    // PLACEHOLDER: confirm wording with a US tax adviser.
    localTaxNote:
      "Tax treatment of charitable gifts differs in the United States. Please seek local tax advice from a qualified adviser.",
  },
};

export const DEFAULT_REGION: RegionCode = "UK";
