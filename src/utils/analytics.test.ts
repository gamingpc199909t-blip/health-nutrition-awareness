import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsv,
  calculatePercentagePointImprovement,
  calculateRelativeImprovement,
  computeCommunityMetrics,
  escapeCsvCell,
  generateParticipantId,
  getQuizBadge,
  isValidParticipantId,
  scoreSurvey,
} from './analytics';
import type {
  ParticipantRecord,
  PostSurveyRecord,
  PreSurveyRecord,
  SurveyQuestion,
} from '../types/healthylife';

const sampleQuestions: SurveyQuestion[] = [
  { id: 'q1', category: 'nutrition', question: 'Q1', options: ['A', 'B', 'C', 'D'], correctIndex: 0, explanation: '' },
  { id: 'q2', category: 'foodHabits', question: 'Q2', options: ['A', 'B', 'C', 'D'], correctIndex: 1, explanation: '' },
  { id: 'q3', category: 'yoga', question: 'Q3', options: ['A', 'B', 'C', 'D'], correctIndex: 2, explanation: '' },
  { id: 'q4', category: 'exercise', question: 'Q4', options: ['A', 'B', 'C', 'D'], correctIndex: 3, explanation: '' },
  { id: 'q5', category: 'hygiene', question: 'Q5', options: ['A', 'B', 'C', 'D'], correctIndex: 0, explanation: '' },
  { id: 'q6', category: 'lifestyle', question: 'Q6', options: ['A', 'B', 'C', 'D'], correctIndex: 1, explanation: '' },
];

test('scoreSurvey computes total percentage and per-category scores accurately', () => {
  const result = scoreSurvey(sampleQuestions, [0, 1, 2, 0, 0, 0]);
  assert.equal(result.correctCount, 4);
  assert.equal(result.total, 6);
  assert.equal(result.scorePercent, 66.7);
  assert.equal(result.categoryScores.nutrition, 100);
  assert.equal(result.categoryScores.exercise, 0);
});

test('percentage-point and relative improvement formulas match required definitions', () => {
  assert.equal(calculatePercentagePointImprovement(50, 80), 30);
  assert.equal(calculateRelativeImprovement(50, 80), 60);
  assert.equal(calculateRelativeImprovement(0, 75), 0);
});

test('computeCommunityMetrics strictly excludes unpaired pre-surveys from paired improvement math', () => {
  const cats = (n: number) => ({
    nutrition: n,
    foodHabits: n,
    yoga: n,
    exercise: n,
    hygiene: n,
    lifestyle: n,
  });

  const participants: ParticipantRecord[] = [
    { participantId: 'HL-2026-1001', name: 'Asha', ageGroup: '18-25 (Student)', communityGroup: 'College', registeredAt: '2026-11-01', isDemo: false },
    { participantId: 'HL-2026-1002', name: 'Ravi', ageGroup: '26-45 (Adult)', communityGroup: 'Family', registeredAt: '2026-11-02', isDemo: false },
    { participantId: 'HL-2026-1003', name: 'Meera', ageGroup: '60+ (Senior)', communityGroup: 'Senior Club', registeredAt: '2026-11-03', isDemo: true },
  ];

  const preSurveys: PreSurveyRecord[] = [
    { id: 'pre1', participantId: 'HL-2026-1001', name: 'Asha', ageGroup: '18-25 (Student)', communityGroup: 'College', answers: [], scorePercent: 50, categoryScores: cats(50), submittedAt: '2026-11-01', isDemo: false },
    { id: 'pre2', participantId: 'HL-2026-1002', name: 'Ravi', ageGroup: '26-45 (Adult)', communityGroup: 'Family', answers: [], scorePercent: 60, categoryScores: cats(60), submittedAt: '2026-11-02', isDemo: false },
    // Unpaired pre-survey with extreme score 10% that MUST NOT distort paired averages
    { id: 'pre3', participantId: 'HL-2026-1003', name: 'Meera', ageGroup: '60+ (Senior)', communityGroup: 'Senior Club', answers: [], scorePercent: 10, categoryScores: cats(10), submittedAt: '2026-11-03', isDemo: true },
  ];

  const postSurveys: PostSurveyRecord[] = [
    { id: 'post1', participantId: 'HL-2026-1001', answers: [], habitAdoptionAnswers: [0, 0, 0], adoptedHealthyHabits: true, scorePercent: 80, categoryScores: cats(80), submittedAt: '2026-11-15', isDemo: false },
    { id: 'post2', participantId: 'HL-2026-1002', answers: [], habitAdoptionAnswers: [1, 1, 1], adoptedHealthyHabits: false, scorePercent: 85, categoryScores: cats(85), submittedAt: '2026-11-16', isDemo: false },
  ];

  const metrics = computeCommunityMetrics({
    participants,
    preSurveys,
    postSurveys,
    quizResults: [],
    wellnessLogs: [],
  });

  assert.equal(metrics.pairedCount, 2);
  assert.equal(metrics.incompletePreOnlyCount, 1);
  assert.equal(metrics.avgPreScore, 55); // (50 + 60) / 2, excluding 10
  assert.equal(metrics.avgPostScore, 82.5); // (80 + 85) / 2
  assert.equal(metrics.percentagePointImprovement, 27.5);
  assert.equal(metrics.relativeImprovementPercent, 50); // (27.5 / 55) * 100
  assert.equal(metrics.habitAdoptionPercent, 50);
  assert.equal(metrics.demoCount, 1);
  assert.equal(metrics.realCount, 2);
});

test('generateParticipantId creates valid unique IDs', () => {
  const id = generateParticipantId(['HL-2026-1111']);
  assert.equal(isValidParticipantId(id), true);
  assert.notEqual(id, 'HL-2026-1111');
  assert.equal(isValidParticipantId('INVALID'), false);
});

test('getQuizBadge assigns correct tiers', () => {
  assert.equal(getQuizBadge(95).tier, 'gold');
  assert.equal(getQuizBadge(80).tier, 'silver');
  assert.equal(getQuizBadge(60).tier, 'bronze');
  assert.equal(getQuizBadge(30).tier, 'starter');
});

test('CSV escaping neutralizes formula injection and handles commas/quotes', () => {
  assert.equal(escapeCsvCell('=CMD()'), "'=CMD()");
  assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');
  const csv = buildCsv(['Name', 'Note'], [['Asha', '+10%']]);
  assert.equal(csv, "Name,Note\nAsha,'+10%");
});
