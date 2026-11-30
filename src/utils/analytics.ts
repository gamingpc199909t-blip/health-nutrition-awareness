import type {
  CategoryScoreMap,
  CommunityMetrics,
  PairedComparison,
  ParticipantRecord,
  PostSurveyRecord,
  PreSurveyRecord,
  QuizResultRecord,
  SurveyCategory,
  SurveyQuestion,
  WellnessLogRecord,
} from '../types/healthylife';

export const SURVEY_CATEGORIES: SurveyCategory[] = [
  'nutrition',
  'foodHabits',
  'yoga',
  'exercise',
  'hygiene',
  'lifestyle',
];

export const CATEGORY_LABELS: Record<SurveyCategory, string> = {
  nutrition: 'Nutrition Awareness',
  foodHabits: 'Healthy Food Habits',
  yoga: 'Yoga Awareness',
  exercise: 'Exercise Awareness',
  hygiene: 'Personal Hygiene',
  lifestyle: 'Healthy Lifestyle',
};

export function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

/**
 * Generates a unique, human-friendly Participant ID like HL-2026-4821.
 */
export function generateParticipantId(existingIds: Iterable<string> = []): string {
  const existing = new Set(Array.from(existingIds, (id) => id.toUpperCase()));
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 50; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `HL-${year}-${num}`;
    if (!existing.has(candidate)) {
      return candidate;
    }
  }
  return `HL-${year}-${Date.now().toString().slice(-5)}`;
}

export function isValidParticipantId(id: string): boolean {
  return /^HL-\d{4}-[A-Z0-9]{4,6}$/i.test(id.trim());
}

/**
 * Scores a survey given question definitions and selected option indices.
 */
export function scoreSurvey(
  questions: SurveyQuestion[],
  answers: number[]
): { scorePercent: number; correctCount: number; total: number; categoryScores: CategoryScoreMap } {
  const totals: Record<SurveyCategory, { correct: number; count: number }> = {
    nutrition: { correct: 0, count: 0 },
    foodHabits: { correct: 0, count: 0 },
    yoga: { correct: 0, count: 0 },
    exercise: { correct: 0, count: 0 },
    hygiene: { correct: 0, count: 0 },
    lifestyle: { correct: 0, count: 0 },
  };

  let correctCount = 0;
  questions.forEach((q, idx) => {
    totals[q.category].count += 1;
    if (answers[idx] === q.correctIndex) {
      correctCount += 1;
      totals[q.category].correct += 1;
    }
  });

  const categoryScores: CategoryScoreMap = {
    nutrition: totals.nutrition.count ? round1((totals.nutrition.correct / totals.nutrition.count) * 100) : 0,
    foodHabits: totals.foodHabits.count ? round1((totals.foodHabits.correct / totals.foodHabits.count) * 100) : 0,
    yoga: totals.yoga.count ? round1((totals.yoga.correct / totals.yoga.count) * 100) : 0,
    exercise: totals.exercise.count ? round1((totals.exercise.correct / totals.exercise.count) * 100) : 0,
    hygiene: totals.hygiene.count ? round1((totals.hygiene.correct / totals.hygiene.count) * 100) : 0,
    lifestyle: totals.lifestyle.count ? round1((totals.lifestyle.correct / totals.lifestyle.count) * 100) : 0,
  };

  const scorePercent = questions.length > 0 ? round1((correctCount / questions.length) * 100) : 0;
  return { scorePercent, correctCount, total: questions.length, categoryScores };
}

/**
 * Computes percentage-point improvement: Post - Pre
 */
export function calculatePercentagePointImprovement(preAvg: number, postAvg: number): number {
  return round1(postAvg - preAvg);
}

/**
 * Computes relative improvement: ((Post - Pre) / Pre) * 100
 * Safely returns 0 if preAvg <= 0 to avoid division by zero.
 */
export function calculateRelativeImprovement(preAvg: number, postAvg: number): number {
  if (preAvg <= 0) return 0;
  return round1(((postAvg - preAvg) / preAvg) * 100);
}

/**
 * Computes comprehensive community awareness metrics.
 * IMPORTANT: Incomplete survey pairs (participants with only Pre or only Post)
 * are strictly excluded from paired awareness improvement calculations.
 */
export function computeCommunityMetrics(params: {
  participants: ParticipantRecord[];
  preSurveys: PreSurveyRecord[];
  postSurveys: PostSurveyRecord[];
  quizResults: QuizResultRecord[];
  wellnessLogs: WellnessLogRecord[];
}): CommunityMetrics {
  const { participants, preSurveys, postSurveys, quizResults, wellnessLogs } = params;

  const preByPid = new Map<string, PreSurveyRecord>();
  for (const pre of preSurveys) {
    preByPid.set(pre.participantId.toUpperCase(), pre);
  }

  const postByPid = new Map<string, PostSurveyRecord>();
  for (const post of postSurveys) {
    postByPid.set(post.participantId.toUpperCase(), post);
  }

  const pairedRecords: PairedComparison[] = [];
  for (const [pid, pre] of preByPid.entries()) {
    const post = postByPid.get(pid);
    if (!post) continue; // Exclude incomplete pairs from paired improvement metrics
    const ppGain = calculatePercentagePointImprovement(pre.scorePercent, post.scorePercent);
    const relGain = calculateRelativeImprovement(pre.scorePercent, post.scorePercent);
    pairedRecords.push({
      participantId: pre.participantId,
      name: pre.name || 'Community Participant',
      ageGroup: pre.ageGroup,
      preScore: pre.scorePercent,
      postScore: post.scorePercent,
      percentagePointGain: ppGain,
      relativeImprovementPercent: relGain,
      preCategories: pre.categoryScores,
      postCategories: post.categoryScores,
      adoptedHealthyHabits: post.adoptedHealthyHabits,
      preDate: pre.submittedAt,
      postDate: post.submittedAt,
      isDemo: Boolean(pre.isDemo || post.isDemo),
    });
  }

  const pairedCount = pairedRecords.length;
  const incompletePreOnlyCount = Math.max(0, preSurveys.length - pairedCount);

  const avgPreScore =
    pairedCount > 0
      ? round1(pairedRecords.reduce((acc, r) => acc + r.preScore, 0) / pairedCount)
      : preSurveys.length > 0
        ? round1(preSurveys.reduce((acc, r) => acc + r.scorePercent, 0) / preSurveys.length)
        : 0;

  const avgPostScore =
    pairedCount > 0
      ? round1(pairedRecords.reduce((acc, r) => acc + r.postScore, 0) / pairedCount)
      : 0;

  const percentagePointImprovement =
    pairedCount > 0 ? calculatePercentagePointImprovement(avgPreScore, avgPostScore) : 0;
  const relativeImprovementPercent =
    pairedCount > 0 ? calculateRelativeImprovement(avgPreScore, avgPostScore) : 0;

  const zeroCats = (): CategoryScoreMap => ({
    nutrition: 0,
    foodHabits: 0,
    yoga: 0,
    exercise: 0,
    hygiene: 0,
    lifestyle: 0,
  });

  const categoryPreAvg = zeroCats();
  const categoryPostAvg = zeroCats();

  if (pairedCount > 0) {
    for (const cat of SURVEY_CATEGORIES) {
      categoryPreAvg[cat] = round1(
        pairedRecords.reduce((acc, r) => acc + r.preCategories[cat], 0) / pairedCount
      );
      categoryPostAvg[cat] = round1(
        pairedRecords.reduce((acc, r) => acc + r.postCategories[cat], 0) / pairedCount
      );
    }
  }

  const surveyCompletionPercent =
    preSurveys.length > 0 ? round1((pairedCount / preSurveys.length) * 100) : 0;

  const avgQuizPercent =
    quizResults.length > 0
      ? round1(quizResults.reduce((acc, q) => acc + q.percent, 0) / quizResults.length)
      : 0;

  const habitAdoptionPercent =
    postSurveys.length > 0
      ? round1(
          (postSurveys.filter((p) => p.adoptedHealthyHabits).length / postSurveys.length) * 100
        )
      : 0;

  const demoCount = participants.filter((p) => p.isDemo).length;
  const realCount = participants.length - demoCount;

  return {
    totalParticipants: participants.length,
    totalPreSurveys: preSurveys.length,
    totalPostSurveys: postSurveys.length,
    pairedCount,
    incompletePreOnlyCount,
    surveyCompletionPercent,
    avgPreScore,
    avgPostScore,
    percentagePointImprovement,
    relativeImprovementPercent,
    categoryPreAvg,
    categoryPostAvg,
    quizCount: quizResults.length,
    avgQuizPercent,
    habitAdoptionPercent,
    wellnessLogCount: wellnessLogs.length,
    pairedRecords,
    demoCount,
    realCount,
  };
}

/**
 * Determines achievement badge from quiz percentage.
 */
export function getQuizBadge(percent: number): { title: string; tier: 'gold' | 'silver' | 'bronze' | 'starter' } {
  if (percent >= 90) return { title: 'Community Health Champion', tier: 'gold' };
  if (percent >= 75) return { title: 'Balanced Wellness Guardian', tier: 'silver' };
  if (percent >= 55) return { title: 'Active Health Learner', tier: 'bronze' };
  return { title: 'Wellness Explorer', tier: 'starter' };
}

/**
 * Safely escapes CSV cell values and mitigates spreadsheet formula injection.
 */
export function escapeCsvCell(value: unknown): string {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  const headLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headLine, ...bodyLines].join('\n');
}
