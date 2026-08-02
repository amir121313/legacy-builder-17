import { useState } from "react";
import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { StepDef, StepContext, FormValues } from "./types";
import { REGIONS } from "../config/regions";
import { ESTIMATED_MINUTES } from "../config/questionnaire";

/**
 * Section: Review.
 *
 * Rebuilt as one collapsible card per section so the page is short by default:
 * each card shows a ✓ and a concise one-line summary, expands to the full
 * answers, and has an Edit link back to that section. No totals, no
 * calculations, we only echo what was entered.
 *
 * Order matches the live questionnaire. Parked sections (Message, Inheritance
 * tax, Make a gift now) are intentionally absent, see QUESTIONNAIRE_REVIEW.md.
 */

const SECTION = "Review";

type Row = { label: string; value: string };
type Card = {
  id: string;
  title: string;
  jumpTo: string;
  complete: boolean;
  summary: string;
  rows: Row[];
};

function fmt(v: unknown): string {
  if (v === undefined || v === null || v === "") return "\u2014";
  if (v === "yes") return "Yes";
  if (v === "no") return "No";
  if (v === "more_info") return "Yes, would like more information first";
  if (v === "male") return "Male";
  if (v === "female") return "Female";
  if (v === "percent") return "Percentage of estate";
  if (v === "amount") return "Specific amount";
  return String(v);
}

function firstName(values: FormValues): string {
  return (values.firstNames ?? "").trim().split(/\s+/)[0] || "Not provided";
}

function buildCards(values: FormValues): Card[] {
  const region = REGIONS[values.region];
  const cur = region.currencySymbol;

  const cards: Card[] = [];

  const addrParts = [
    values.addressLine1,
    values.addressLine2,
    values.addressCity,
    values.addressRegion,
    values.addressPostcode,
  ]
    .map((p) => (p ?? "").trim())
    .filter((p) => p.length > 0);
  const addressSummary = addrParts.length > 0 ? addrParts.join(", ") : fmt(values.address);

  cards.push({
    id: "contact",
    title: "Contact details",
    jumpTo: "intro_email",
    complete: !!values.applicantEmail && !!values.firstNames && !!values.addressLine1,
    summary: `${firstName(values)} · ${region.label}`,
    rows: [
      { label: "Email", value: fmt(values.applicantEmail) },
      { label: "First names", value: fmt(values.firstNames) },
      { label: "Gender", value: fmt(values.gender) },
      { label: "Address line 1", value: fmt(values.addressLine1) },
      { label: "Address line 2", value: fmt(values.addressLine2) },
      { label: region.code === "US" ? "City" : "Town or city", value: fmt(values.addressCity) },
      {
        label:
          region.code === "UK"
            ? "County"
            : region.code === "CA"
              ? "Province"
              : "State",
        value: fmt(values.addressRegion),
      },
      {
        label:
          region.code === "UK"
            ? "Postcode"
            : region.code === "CA"
              ? "Postal code"
              : "ZIP code",
        value: fmt(values.addressPostcode),
      },
      ...(values.address ? [{ label: "Address (legacy)", value: fmt(values.address) }] : []),
      ...(addrParts.length > 0 ? [{ label: "Full address", value: addressSummary }] : []),
    ],
  });

  const marriedPart =
    values.married === "yes" ? "Married" : values.married === "no" ? "Not married" : "Not provided";
  const childPart =
    typeof values.childrenCount === "number"
      ? `${values.childrenCount} ${values.childrenCount === 1 ? "child" : "children"}`
      : "children not set";
  cards.push({
    id: "family",
    title: "Family",
    jumpTo: "family_married",
    complete: !!values.married && typeof values.childrenCount === "number",
    summary: `${marriedPart} · ${childPart}`,
    rows: [
      { label: "Married", value: fmt(values.married) },
      { label: "Spouse", value: fmt(values.spouseName) },
      { label: "More than one spouse", value: fmt(values.hasMultipleSpouses) },
      { label: "Number of spouses", value: fmt(values.spouseCount) },
      { label: "Expecting to marry soon", value: fmt(values.expectMarriageSoon) },
      { label: "Children", value: fmt(values.childrenCount) },
      { label: "Sons", value: fmt(values.sonsCount) },
      { label: "Daughters", value: fmt(values.daughtersCount) },
      {
        label: "Grandchildren through sons",
        value:
          fmt(values.hasGrandchildrenThroughSons) +
          (values.hasGrandchildrenThroughSons === "yes"
            ? ` (${fmt(values.grandchildrenThroughSonsCount)})`
            : ""),
      },
      {
        label: "Grandchildren through daughters",
        value:
          fmt(values.hasGrandchildrenThroughDaughters) +
          (values.hasGrandchildrenThroughDaughters === "yes"
            ? ` (${fmt(values.grandchildrenThroughDaughtersCount)})`
            : ""),
      },
      { label: "Father living", value: fmt(values.fatherLiving) },
      { label: "Mother living", value: fmt(values.motherLiving) },
      { label: "Has siblings", value: fmt(values.hasSiblings) },
      { label: "Full brothers", value: fmt(values.fullBrothersCount) },
      { label: "Full sisters", value: fmt(values.fullSistersCount) },
      { label: "Paternal half brothers", value: fmt(values.paternalBrothersCount) },
      { label: "Paternal half sisters", value: fmt(values.paternalSistersCount) },
      { label: "Maternal half brothers", value: fmt(values.maternalBrothersCount) },
      { label: "Maternal half sisters", value: fmt(values.maternalSistersCount) },
      {
        label: "Non-Muslim blood relatives",
        value:
          fmt(values.nonMuslimRelatives) +
          (values.nonMuslimRelatives === "yes" && values.nonMuslimRelativesDetail
            ? `: ${values.nonMuslimRelativesDetail}`
            : ""),
      },
    ],
  });

  cards.push({
    id: "executors",
    title: "Executors",
    jumpTo: "executors_one",
    complete: !!values.executor1Name,
    summary: values.executor1Name
      ? `${values.executor1Name}${values.executor2 ? " (+1 more)" : ""}`
      : "Not provided",
    rows: [
      { label: "Executor 1", value: fmt(values.executor1Name) },
      { label: "Executor 1 email", value: fmt(values.executor1Email) },
      { label: "Executor 2", value: fmt(values.executor2) },
    ],
  });

  // Guardians, only when there are children (matches conditional routing).
  if (typeof values.childrenCount === "number" && values.childrenCount > 0) {
    cards.push({
      id: "guardians",
      title: "Guardians",
      jumpTo: "guardians_details",
      complete: !!values.guardianName,
      summary: values.guardianName ?? "Not named yet",
      rows: [
        { label: "Guardian", value: fmt(values.guardianName) },
        { label: "Guardian email", value: fmt(values.guardianEmail) },
      ],
    });
  }

  const assetsProvided = [values.banks, values.pensions, values.otherAssets].filter(
    (v) => !!v && String(v).trim().length > 0,
  ).length;
  cards.push({
    id: "assets",
    title: "Assets",
    jumpTo: "assets_banks",
    complete: assetsProvided > 0,
    summary: assetsProvided > 0 ? `${assetsProvided} of 3 noted` : "None given (optional)",
    rows: [
      { label: "Banks", value: fmt(values.banks) },
      { label: "Pensions / policies held in your name", value: fmt(values.pensions) },
      { label: "Other assets", value: fmt(values.otherAssets) },
    ],
  });

  cards.push({
    id: "bequests",
    title: "Bequests",
    jumpTo: "gift_bequests_text",
    complete: !!values.bequests,
    summary: values.bequests ? "Provided" : "None given (optional)",
    rows: [{ label: "Bequests", value: fmt(values.bequests) }],
  });

  const giftSummary =
    values.leaveGiftToTzt === "no" || !values.leaveGiftToTzt
      ? "Not at this time"
      : values.leaveGiftToTzt === "more_info"
        ? "Would like more information first"
        : values.giftValue === undefined || values.giftValue === ""
          ? "Gift intended"
          : values.giftUnit === "percent"
            ? `${values.giftValue}% to The Zahra Trust`
            : `${cur}${values.giftValue} to The Zahra Trust`;
  cards.push({
    id: "legacy",
    title: "Legacy gift",
    jumpTo: "gift_leave_to_tzt",
    complete: !!values.leaveGiftToTzt,
    summary: giftSummary,
    rows: [
      { label: "Gift to The Zahra Trust", value: fmt(values.leaveGiftToTzt) },
      { label: "Gift type", value: fmt(values.giftUnit) },
      {
        label: "Gift value",
        value:
          values.giftValue === undefined || values.giftValue === ""
            ? "Not provided"
            : values.giftUnit === "percent"
              ? `${values.giftValue}%`
              : `${cur}${values.giftValue}`,
      },
      { label: "Legacy Circle", value: fmt(values.joinLegacyCircle) },
    ],
  });

  return cards;
}

function ReviewCard({
  card,
  open,
  onToggle,
  onEdit,
}: {
  card: Card;
  open: boolean;
  onToggle: () => void;
  onEdit: () => void;
}) {
  const panelId = `review-card-${card.id}`;
  return (
    <section className="rounded-2xl border border-ink/10 bg-white shadow-sm overflow-hidden">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex flex-1 items-center gap-3 px-4 py-4 text-left hover:bg-teal/5"
        >
          <span
            aria-hidden
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm ${
              card.complete ? "bg-teal-deep text-ivory" : "border border-ink/25 text-ink/40"
            }`}
          >
            {card.complete ? "✓" : "-"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-serif text-lg text-teal-deep leading-tight">
              {card.title}
            </span>
            <span className="block truncate text-sm text-ink/60">{card.summary}</span>
          </span>
          <span
            aria-hidden
            className={`text-ink/40 transition-transform ${open ? "rotate-180" : ""}`}
          >
            ⌄
          </span>
        </button>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${card.title}`}
          className="shrink-0 px-4 text-sm font-medium text-teal-deep underline underline-offset-4 hover:text-teal"
        >
          Edit
        </button>
      </div>
      {open ? (
        <div
          id={panelId}
          role="region"
          aria-label={`${card.title} details`}
          className="border-t border-ink/10 px-4 py-4"
        >
          <dl className="grid gap-2">
            {card.rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[minmax(0,11rem)_1fr] gap-3 text-sm">
                <dt className="text-ink/55">{r.label}</dt>
                <dd className="text-ink/90 whitespace-pre-wrap break-words">{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </section>
  );
}

function ReviewScreen({ ctx }: { ctx: StepContext }) {
  const values = ctx.form.getValues();
  const cards = buildCards(values);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <div>
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-teal-deep">
        Review before submitting
      </h1>
      <p className="mt-2 text-sm font-medium text-teal-deep/70">
        {cards.length} sections · about {ESTIMATED_MINUTES} minutes to complete
      </p>

      {/* Required notice. PLACEHOLDER wording, confirm with ARJ + solicitor. */}
      <div className="mt-5">
        <Disclaimer>
          This questionnaire is not a legal Will. It helps The Zahra Trust understand your
          intentions before any formal legal documentation.
        </Disclaimer>
      </div>

      <p className="mt-5 text-ink/65">Tap a section to see your answers, or Edit to change them.</p>

      <div className="mt-4 grid gap-3">
        {cards.map((card) => (
          <ReviewCard
            key={card.id}
            card={card}
            open={!!open[card.id]}
            onToggle={() => setOpen((o) => ({ ...o, [card.id]: !o[card.id] }))}
            onEdit={() => ctx.jumpTo(card.jumpTo)}
          />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={ctx.goNext}>Looks right, continue</Button>
      </div>
    </div>
  );
}

export const reviewSteps: StepDef[] = [
  {
    id: "review",
    sectionLabel: SECTION,
    eyebrow: SECTION,
    render: (ctx: StepContext) => <ReviewScreen ctx={ctx} />,
  },
];
