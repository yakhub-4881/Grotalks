import { describe, expect, it } from 'bun:test';
import {
  areAllEvidenceApproved,
  BASE_CREDITS_PER_STUDENT,
  canApproveExtraSession,
  canContinueReview,
  canStartPlacementJourney,
  getCompletedSessionCharge,
  getCreditSplit,
  getAvailableCredits,
} from '../src/lib/v2-rules';

describe('Version 2 placement rules', () => {
  it('allocates three base session credits per student', () => {
    expect(BASE_CREDITS_PER_STUDENT).toBe(3);
    expect(getAvailableCredits(0, 0)).toBe(3);
  });

  it('deducts a credit only after a session is completed', () => {
    expect(getCompletedSessionCharge(1, false)).toBe(1);
    expect(getCompletedSessionCharge(1, true)).toBe(2);
  });

  it('splits each ₹2,000 credit into ₹1,800 for Alumni and ₹200 for the platform', () => {
    expect(getCreditSplit()).toEqual({ alumni: 1800, platform: 200 });
  });

  it('requires student consent and an Alumni match before the journey starts', () => {
    expect(canStartPlacementJourney(false, true)).toBe(false);
    expect(canStartPlacementJourney(true, false)).toBe(false);
    expect(canStartPlacementJourney(true, true)).toBe(true);
  });

  it('requires all proof approved before the first review and revised proof before repeats', () => {
    expect(areAllEvidenceApproved(['approved', 'approved', 'approved', 'approved'])).toBe(true);
    expect(areAllEvidenceApproved(['approved', 'submitted'])).toBe(false);
    expect(canContinueReview(true, ['approved', 'approved'], false, null)).toBe(true);
    expect(canContinueReview(true, ['approved', 'approved'], true, 0)).toBe(true);
    expect(canContinueReview(true, ['submitted', 'approved'], true, 0)).toBe(false);
  });

  it('approves extra sessions only inside the university-set cap', () => {
    expect(canApproveExtraSession(0, 5)).toBe(true);
    expect(canApproveExtraSession(2, 5)).toBe(false);
  });
});