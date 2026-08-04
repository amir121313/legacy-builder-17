import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { REGIONS, DEFAULT_REGION, RegionCode } from "./config/regions";
import { useAutosave, loadDraft, clearDraft } from "./lib/useAutosave";
import { StepShell } from "./components/StepShell";
import { introSteps } from "./steps/intro";
import { familySteps } from "./steps/family";
import { executorsSteps } from "./steps/executors";
import { guardiansSteps } from "./steps/guardians";
import { assetsSteps } from "./steps/assets";
import { bequestsSteps, legacyGiftSteps } from "./steps/giftBequests";
import { reviewSteps } from "./steps/review";
import { consentSteps, thanksSteps } from "./steps/submitThanks";
import { REVIEW_META } from "./config/questionnaire";
import type { FormValues, StepDef } from "./steps/types";

/*
 * PARKED (post-MVP review), these sections are intentionally NOT in the active
 * flow. They are not part of Khalil's recommended section order.
 *
 *   import { messageSteps } from "./steps/message";          // emotional extra
 *   import { inheritanceTaxSteps } from "./steps/inheritanceTax"; // UK-only tax
 *   import { giveNowSteps } from "./steps/giveNow";          // donate-now + Gift Aid
 */

/*
 * QUESTION CLASSIFICATION (Khalil change 6), Essential vs Skippable
 * -------------------------------------------------------------------
 * ESSENTIAL (required to proceed, needed to prepare the Will):
 *   intro_email               (Change 1, captured first for follow-up)
 *   intro_region              (drives all regional wording)
 *   details_first_names       (name + gender)
 *   details_address           (structured address line 1 / city / postcode)
 *   family_married, family_children, family_parents  (core Ja'fari inputs)
 *   executors_one             (at least one named executor)
 *   guardians_details         (only when there are children)
 *   gift_leave_to_tzt         (three-option answer, the campaign question)
 *   consent                   (privacy tick)
 *
 * SKIPPABLE (Skip button, do not block submission):
 *   gift_bequests_text        (any specific bequests)
 *   assets_banks, assets_pensions, assets_other
 *   family_expect_marriage    (low signal, candidate to remove)
 *   family_sibling_counts     (detail, nice to have)
 *   family_non_muslim_relatives (sensitive, optional)
 *   guardians extra emails
 *   executor 2 + emails
 *   gift_legacy_circle        (relationship opt-in)
 *   review edits              (all inline)
 *
 * See QUESTIONNAIRE_REVIEW.md for the full rationale + Khalil-pass changes.
 */

const DRAFT_KEY = "legacy-of-zahra-draft";

/**
 * Full step registry, in Khalil's section order:
 *   Introduction → Contact Details → Family → Executors → Guardians → Assets →
 *   Bequests → Legacy Gift → Review → Consent → Confirmation.
 *
 * (Introduction and Contact Details both live in introSteps; Bequests and
 * Legacy Gift both live in giftBequests.)
 *
 * The router applies each step's `when` condition against live values so
 * conditional sections (spouse, children, guardians) appear and disappear
 * correctly.
 */
const ALL_STEPS: StepDef[] = [
  ...introSteps, // Introduction + Contact Details
  ...familySteps,
  ...executorsSteps,
  ...guardiansSteps,
  ...assetsSteps,
  ...bequestsSteps,
  ...legacyGiftSteps,
  ...reviewSteps,
  ...consentSteps,
  ...thanksSteps,
];

interface SavedDraft {
  values: FormValues;
  stepId: string;
}

export function WillIntakeForm() {
  const initial = useMemo<SavedDraft | null>(() => loadDraft<SavedDraft>(DRAFT_KEY), []);

  const form = useForm<FormValues>({
    mode: "onChange",
    defaultValues: initial?.values ?? { region: DEFAULT_REGION },
  });

  const region = REGIONS[(form.watch("region") ?? DEFAULT_REGION) as RegionCode];

  const values = form.watch();
  const visibleSteps = useMemo(
    () => ALL_STEPS.filter((s) => (s.when ? s.when(values) : true)),
    [values],
  );

  const [stepId, setStepId] = useState<string>(initial?.stepId ?? visibleSteps[0]?.id ?? "");
  const stepIndex = Math.max(
    0,
    visibleSteps.findIndex((s) => s.id === stepId),
  );
  const step = visibleSteps[stepIndex] ?? visibleSteps[0];

  useEffect(() => {
    if (!visibleSteps.find((s) => s.id === stepId) && visibleSteps[0]) {
      setStepId(visibleSteps[0].id);
    }
  }, [visibleSteps, stepId]);

  // Once the supporter reaches the final confirmation, the submission has
  // succeeded, stop autosaving and clear the draft so a returning visitor
  // starts fresh instead of being stranded on the thank-you screen.
  const isComplete = step?.id === "thank_you";

  useAutosave(
    DRAFT_KEY,
    { values, stepId },
    {
      enabled: !isComplete,
      draftEndpoint: (import.meta as unknown as { env?: { VITE_DRAFT_ENDPOINT?: string } }).env
        ?.VITE_DRAFT_ENDPOINT,
    },
  );

  useEffect(() => {
    if (isComplete) clearDraft(DRAFT_KEY);
  }, [isComplete]);

  // Section-aware progress: distinct section labels in their visible order, so
  // the progress indicator can say "Section X of Y" as well as a percentage.
  const sectionOrder = useMemo(() => {
    const seen: string[] = [];
    for (const s of visibleSteps) {
      if (!seen.includes(s.sectionLabel)) seen.push(s.sectionLabel);
    }
    return seen;
  }, [visibleSteps]);

  const goNext = () => {
    const next = visibleSteps[stepIndex + 1];
    if (next) {
      setStepId(next.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const goBack = () => {
    const prev = visibleSteps[stepIndex - 1];
    if (prev) {
      setStepId(prev.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const jumpTo = (id: string) => {
    if (ALL_STEPS.find((s) => s.id === id)) {
      setStepId(id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!step) return null;

  return (
    <StepShell
      current={stepIndex}
      total={visibleSteps.length}
      sectionLabel={step.sectionLabel}
      sectionIndex={sectionOrder.indexOf(step.sectionLabel) + 1}
      sectionCount={sectionOrder.length}
      review={REVIEW_META[step.id]}
      region={region}
      onBack={goBack}
      canBack={stepIndex > 0}
    >
      {step.render({
        form,
        region,
        goNext,
        goBack,
        jumpTo,
        canBack: stepIndex > 0,
        current: stepIndex,
        total: visibleSteps.length,
        sectionCount: sectionOrder.length,
      })}
    </StepShell>
  );
}
