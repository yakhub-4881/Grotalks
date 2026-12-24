export const BASE_CREDITS_PER_STUDENT = 3;
export const CREDIT_PRICE_INR = 2000;
export const ALUMNI_SHARE_PERCENT = 90;
export const PLATFORM_SHARE_PERCENT = 10;

export type EvidenceStatus = 'not-started' | 'submitted' | 'approved' | 'revision-needed';

export function getCreditSplit(price = CREDIT_PRICE_INR) {
  const alumni = Math.round((price * ALUMNI_SHARE_PERCENT) / 100);
  return { alumni, platform: price - alumni };
}

export function getAvailableCredits(approvedExtraCredits: number, creditsUsed: number) {
  return Math.max(0, BASE_CREDITS_PER_STUDENT + approvedExtraCredits - creditsUsed);
}

export function canStartPlacementJourney(consentGiven: boolean, alumniMatched: boolean) {
  return consentGiven && alumniMatched;
}

export function areAllEvidenceApproved(statuses: EvidenceStatus[]) {
  return statuses.length > 0 && statuses.every((status) => status === 'approved');
}

export function canContinueReview(
  sessionOneCompleted: boolean,
  evidenceStatuses: EvidenceStatus[],
  reviewNeedsMore: boolean,
  revisionWeekIndex: number | null,
) {
  if (!sessionOneCompleted) return false;
  if (reviewNeedsMore) {
    return revisionWeekIndex !== null && evidenceStatuses[revisionWeekIndex] === 'approved';
  }
  return areAllEvidenceApproved(evidenceStatuses);
}

export function canApproveExtraSession(approvedExtraCredits: number, maximumSessionsPerStudent: number) {
  return BASE_CREDITS_PER_STUDENT + approvedExtraCredits < maximumSessionsPerStudent;
}

export function getCompletedSessionCharge(creditsUsed: number, sessionCompleted: boolean) {
  return sessionCompleted ? creditsUsed + 1 : creditsUsed;
}