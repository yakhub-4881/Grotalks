import { createContext, ReactNode, useContext, useState } from 'react';
import {
  areAllEvidenceApproved,
  canApproveExtraSession,
  canContinueReview,
  canStartPlacementJourney,
  getAvailableCredits,
  getCompletedSessionCharge,
  EvidenceStatus,
} from './v2-rules';

export type V2Week = {
  week: number;
  do: string;
  where: string;
  learnFrom: string;
  upload: string;
  by: string;
  status: EvidenceStatus;
  fileName: string;
};

export type V2DemoState = {
  studentName: string;
  targetRole: string;
  gaps: string[];
  consentGiven: boolean;
  journeyStarted: boolean;
  alumniName: string;
  planCurated: boolean;
  prioritySkill: string;
  learningResource: string;
  weeklyHours: number;
  placementTimeline: string;
  weeks: V2Week[];
  sessionOneCompleted: boolean;
  creditsUsed: number;
  approvedExtraCredits: number;
  maximumSessionsPerStudent: number;
  reviewSessionsCompleted: number;
  reviewNeedsMore: boolean;
  revisionWeekIndex: number | null;
  reviewReady: boolean;
  reviewScores: number[];
  interviewCompleted: boolean;
  interviewPassed: boolean;
  interviewScores: number[];
  badgeEarned: boolean;
  referralSent: boolean;
  placed: boolean;
  returnedAsAlumni: boolean;
  extraSessionRequested: boolean;
  studentRating: number;
  roleDemands: string[];
  outreachCreated: boolean;
  demoSessionOutcome: 'Scheduled' | 'Rescheduled' | 'Reassigned';
}

type V2ContextValue = {
  state: V2DemoState;
  availableCredits: number;
  allEvidenceApproved: boolean;
  canReview: boolean;
  canApproveExtra: boolean;
  canInterview: boolean;
  canRetryInterview: boolean;
  setTargetRole: (role: string) => void;
  setConsentGiven: (consent: boolean) => void;
  draftRoleGaps: () => void;
  startJourney: () => void;
  requestRoleSupport: () => void;
  setPrioritySkill: (skill: string) => void;
  setLearningResource: (resource: string) => void;
  setWeeklyHours: (hours: number) => void;
  setPlacementTimeline: (timeline: string) => void;
  saveCuratedPlan: () => void;
  completeSessionOne: () => void;
  submitEvidence: (weekIndex: number, fileName: string) => void;
  approveEvidence: (weekIndex: number) => void;
  completeReview: (readyForInterview: boolean, scores: number[]) => void;
  completeInterview: (passed: boolean, scores: number[]) => void;
  requestExtraSession: () => void;
  approveExtraSession: () => void;
  setMaximumSessionsPerStudent: (maximum: number) => void;
  setStudentRating: (rating: number) => void;
  sendReferral: () => void;
  markPlaced: () => void;
  returnAsAlumni: () => void;
  createOutreachList: () => void;
  rescheduleDemoSession: () => void;
  reassignDemoSession: () => void;
};

const V2Context = createContext<V2ContextValue | null>(null);

const initialState: V2DemoState = {
  studentName: 'Demo Student',
  targetRole: '',
  gaps: [],
  consentGiven: false,
  journeyStarted: false,
  alumniName: 'Demo Alumni',
  planCurated: false,
  prioritySkill: 'SQL queries',
  learningResource: 'HackerRank practice',
  weeklyHours: 6,
  placementTimeline: '8 weeks',
  weeks: [],
  sessionOneCompleted: false,
  creditsUsed: 0,
  approvedExtraCredits: 0,
  maximumSessionsPerStudent: 5,
  reviewSessionsCompleted: 0,
  reviewNeedsMore: false,
  revisionWeekIndex: null,
  reviewReady: false,
  reviewScores: [3, 3, 2],
  interviewCompleted: false,
  interviewPassed: false,
  interviewScores: [4, 4, 3],
  badgeEarned: false,
  referralSent: false,
  placed: false,
  returnedAsAlumni: false,
  extraSessionRequested: false,
  studentRating: 0,
  roleDemands: [],
  outreachCreated: false,
  demoSessionOutcome: 'Scheduled',
};

const gapsByRole: Record<string, string[]> = {
  'data analyst': ['SQL queries', 'Portfolio project', 'Statistics basics'],
  'ai engineer': ['LLM application project', 'Retrieval evaluation', 'Technical communication'],
};

export function getSuggestedRoleGaps(role: string) {
  return gapsByRole[role.trim().toLowerCase()] ?? ['Role-specific project', 'Core technical skills', 'Interview communication'];
}

export function hasAvailableAlumni(role: string) {
  return /data analyst|ai engineer/i.test(role.trim());
}

function makeFourWeekPlan(role: string, priority: string, resource: string): V2Week[] {
  const isAi = /ai engineer/i.test(role);
  const weeks = isAi
    ? [
        ['Build a document chatbot with an LLM API', 'Starter repository and local setup', 'LLM API documentation · 2 hours', 'Working app screenshot and README'],
        ['Push the code to GitHub with a clear README', 'GitHub repository', 'Open-source README examples · 1 hour', 'Repository link and screenshot'],
        ['Test retrieval quality with 10 sample questions', 'Your chatbot project', 'Evaluation checklist · 90 minutes', 'Results table and two improved cases'],
        ['Record a 3-minute walkthrough and explain design choices', 'Screen recorder', 'Demo interview prompts · 1 hour', 'Three-minute demo link'],
      ]
    : [
        [`Solve 30 ${priority.toLowerCase()} practice problems`, resource, 'Free SQL video course · 2 hours', 'Screenshot of solved problems'],
        ['Build a small portfolio dashboard from a public dataset', 'Public sample dataset', 'Dashboard design guide · 2 hours', 'Dashboard link and screenshot'],
        ['Explain three findings from your dashboard in writing', 'Your portfolio project', 'Statistics refresher · 90 minutes', 'One-page findings summary'],
        ['Present the project in a 3-minute walkthrough', 'Screen recorder', 'Analyst interview prompts · 1 hour', 'Three-minute demo link'],
      ];

  return weeks.map((item, index) => ({
    week: index + 1,
    do: item[0],
    where: item[1],
    learnFrom: item[2],
    upload: item[3],
    by: ['Sunday · Week 1', 'Sunday · Week 2', 'Sunday · Week 3', 'Sunday · Week 4'][index],
    status: 'not-started',
    fileName: '',
  }));
}

export function V2DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<V2DemoState>(initialState);
  const availableCredits = getAvailableCredits(state.approvedExtraCredits, state.creditsUsed);
  const allEvidenceApproved = areAllEvidenceApproved(state.weeks.map((week) => week.status));
  const canReview =
    canContinueReview(
      state.sessionOneCompleted,
      state.weeks.map((week) => week.status),
      state.reviewNeedsMore,
      state.revisionWeekIndex,
    ) && availableCredits > 0;
  const canApproveExtra =
    state.extraSessionRequested &&
    canApproveExtraSession(state.approvedExtraCredits, state.maximumSessionsPerStudent);
  const canInterview = state.reviewReady && !state.interviewCompleted && availableCredits > 0;
  const canRetryInterview =
    state.reviewReady && state.interviewCompleted && !state.interviewPassed && availableCredits > 0;

  const value: V2ContextValue = {
    state,
    availableCredits,
    allEvidenceApproved,
    canReview,
    canApproveExtra,
    canInterview,
    canRetryInterview,
    setTargetRole: (targetRole) => setState((current) => ({ ...current, targetRole, gaps: [] })),
    setConsentGiven: (consentGiven) => setState((current) => ({ ...current, consentGiven })),
    draftRoleGaps: () =>
      setState((current) => ({ ...current, gaps: getSuggestedRoleGaps(current.targetRole) })),
    startJourney: () =>
      setState((current) =>
        canStartPlacementJourney(current.consentGiven, hasAvailableAlumni(current.targetRole)) && current.gaps.length
          ? { ...current, journeyStarted: true, alumniName: `Demo Alumni · ${current.targetRole}` }
          : current,
      ),
    requestRoleSupport: () =>
      setState((current) => ({
        ...current,
        roleDemands: current.roleDemands.includes(current.targetRole)
          ? current.roleDemands
          : [...current.roleDemands, current.targetRole],
        outreachCreated: false,
      })),
    setPrioritySkill: (prioritySkill) => setState((current) => ({ ...current, prioritySkill })),
    setLearningResource: (learningResource) => setState((current) => ({ ...current, learningResource })),
    setWeeklyHours: (weeklyHours) => setState((current) => ({ ...current, weeklyHours })),
    setPlacementTimeline: (placementTimeline) => setState((current) => ({ ...current, placementTimeline })),
    saveCuratedPlan: () =>
      setState((current) => ({
        ...current,
        planCurated: true,
        weeks: makeFourWeekPlan(current.targetRole, current.prioritySkill, current.learningResource),
      })),
    completeSessionOne: () =>
      setState((current) => {
        if (!current.planCurated || current.sessionOneCompleted || getAvailableCredits(current.approvedExtraCredits, current.creditsUsed) < 1) return current;
        return {
          ...current,
          sessionOneCompleted: true,
          creditsUsed: getCompletedSessionCharge(current.creditsUsed, true),
        };
      }),
    submitEvidence: (weekIndex, fileName) =>
      setState((current) => ({
        ...current,
        weeks: current.weeks.map((week, index) =>
          index === weekIndex ? { ...week, status: 'submitted', fileName } : week,
        ),
      })),
    approveEvidence: (weekIndex) =>
      setState((current) => ({
        ...current,
        weeks: current.weeks.map((week, index) =>
          index === weekIndex && week.status === 'submitted' ? { ...week, status: 'approved' } : week,
        ),
      })),
    completeReview: (readyForInterview, scores) =>
      setState((current) => {
        const hasReviewCredit = getAvailableCredits(current.approvedExtraCredits, current.creditsUsed) > 0;
        const canComplete =
          canContinueReview(
            current.sessionOneCompleted,
            current.weeks.map((week) => week.status),
            current.reviewNeedsMore,
            current.revisionWeekIndex,
          ) && hasReviewCredit;
        if (!canComplete) return current;
        const nextWeeks = current.weeks.map((week, index) => {
          if (readyForInterview || index !== 0) return week;
          return { ...week, status: 'revision-needed' as EvidenceStatus, fileName: '' };
        });
        return {
          ...current,
          weeks: nextWeeks,
          creditsUsed: getCompletedSessionCharge(current.creditsUsed, true),
          reviewSessionsCompleted: current.reviewSessionsCompleted + 1,
          reviewNeedsMore: !readyForInterview,
          revisionWeekIndex: readyForInterview ? null : 0,
          reviewReady: readyForInterview,
          reviewScores: scores,
          extraSessionRequested: false,
        };
      }),
    completeInterview: (passed, scores) =>
      setState((current) => {
        if (!current.reviewReady || getAvailableCredits(current.approvedExtraCredits, current.creditsUsed) < 1) return current;
        return {
          ...current,
          creditsUsed: getCompletedSessionCharge(current.creditsUsed, true),
          interviewCompleted: true,
          interviewPassed: passed,
          interviewScores: scores,
          badgeEarned: passed,
        };
      }),
    requestExtraSession: () =>
      setState((current) => ({
        ...current,
        extraSessionRequested: current.reviewNeedsMore || (current.interviewCompleted && !current.interviewPassed),
      })),
    approveExtraSession: () =>
      setState((current) => {
        if (!current.extraSessionRequested || !canApproveExtraSession(current.approvedExtraCredits, current.maximumSessionsPerStudent)) return current;
        return { ...current, approvedExtraCredits: current.approvedExtraCredits + 1, extraSessionRequested: false };
      }),
    setMaximumSessionsPerStudent: (maximumSessionsPerStudent) =>
      setState((current) => ({ ...current, maximumSessionsPerStudent: Math.max(3, Math.min(10, maximumSessionsPerStudent)) })),
    setStudentRating: (studentRating) => setState((current) => ({ ...current, studentRating })),
    sendReferral: () => setState((current) => (current.badgeEarned ? { ...current, referralSent: true } : current)),
    markPlaced: () => setState((current) => (current.badgeEarned ? { ...current, placed: true } : current)),
    returnAsAlumni: () => setState((current) => (current.placed ? { ...current, returnedAsAlumni: true } : current)),
    createOutreachList: () => setState((current) => ({ ...current, outreachCreated: true })),
    rescheduleDemoSession: () => setState((current) => ({ ...current, demoSessionOutcome: 'Rescheduled' })),
    reassignDemoSession: () => setState((current) => ({ ...current, demoSessionOutcome: 'Reassigned' })),
  };

  return <V2Context.Provider value={value}>{children}</V2Context.Provider>;
}

export function useV2Demo() {
  const context = useContext(V2Context);
  if (!context) throw new Error('useV2Demo must be used inside V2DemoProvider');
  return context;
}