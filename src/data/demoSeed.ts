import type {
  CommunityDataset,
  ParticipantRecord,
  PostSurveyRecord,
  PreSurveyRecord,
  QuizResultRecord,
  WellnessLogRecord,
} from '../types/healthylife';

export function createInitialDemoDataset(appsScriptConfigured = false): CommunityDataset {
  const demoParticipants: ParticipantRecord[] = [
    { participantId: 'HL-2026-1011', name: 'Ananya Rao', ageGroup: '18-25 (Student)', communityGroup: 'Engineering Campus', registeredAt: '2026-11-04T09:15:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1012', name: 'Karthik Gowda', ageGroup: '18-25 (Student)', communityGroup: 'Engineering Campus', registeredAt: '2026-11-04T09:30:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1013', name: 'Lakshmi Devi', ageGroup: '46-60 (Adult)', communityGroup: 'Neighborhood Families', registeredAt: '2026-11-05T10:00:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1014', name: 'Ramesh Kulkarni', ageGroup: '60+ (Senior)', communityGroup: 'Senior Citizens Forum', registeredAt: '2026-11-06T08:40:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1015', name: 'Priya Nair', ageGroup: '26-45 (Adult)', communityGroup: 'Community Center', registeredAt: '2026-11-07T11:20:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1016', name: 'Aarav Sharma', ageGroup: 'Under 18', communityGroup: 'High School Outreach', registeredAt: '2026-11-08T15:00:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1017', name: 'Deepa Hegde', ageGroup: '26-45 (Adult)', communityGroup: 'Neighborhood Families', registeredAt: '2026-11-09T10:15:00.000Z', isDemo: true },
    { participantId: 'HL-2026-1018', name: 'Suresh Shetty', ageGroup: '46-60 (Adult)', communityGroup: 'Community Center', registeredAt: '2026-11-10T09:10:00.000Z', isDemo: true },
  ];

  const preSurveys: PreSurveyRecord[] = [
    { id: 'pre-d1', participantId: 'HL-2026-1011', name: 'Ananya Rao', ageGroup: '18-25 (Student)', communityGroup: 'Engineering Campus', answers: [], scorePercent: 55.6, categoryScores: { nutrition: 66.7, foodHabits: 66.7, yoga: 33.3, exercise: 66.7, hygiene: 66.7, lifestyle: 33.3 }, submittedAt: '2026-11-04T09:20:00.000Z', isDemo: true },
    { id: 'pre-d2', participantId: 'HL-2026-1012', name: 'Karthik Gowda', ageGroup: '18-25 (Student)', communityGroup: 'Engineering Campus', answers: [], scorePercent: 50.0, categoryScores: { nutrition: 33.3, foodHabits: 66.7, yoga: 33.3, exercise: 66.7, hygiene: 66.7, lifestyle: 33.3 }, submittedAt: '2026-11-04T09:35:00.000Z', isDemo: true },
    { id: 'pre-d3', participantId: 'HL-2026-1013', name: 'Lakshmi Devi', ageGroup: '46-60 (Adult)', communityGroup: 'Neighborhood Families', answers: [], scorePercent: 61.1, categoryScores: { nutrition: 66.7, foodHabits: 66.7, yoga: 66.7, exercise: 33.3, hygiene: 66.7, lifestyle: 66.7 }, submittedAt: '2026-11-05T10:12:00.000Z', isDemo: true },
    { id: 'pre-d4', participantId: 'HL-2026-1014', name: 'Ramesh Kulkarni', ageGroup: '60+ (Senior)', communityGroup: 'Senior Citizens Forum', answers: [], scorePercent: 55.6, categoryScores: { nutrition: 33.3, foodHabits: 66.7, yoga: 66.7, exercise: 33.3, hygiene: 66.7, lifestyle: 66.7 }, submittedAt: '2026-11-06T08:50:00.000Z', isDemo: true },
    { id: 'pre-d5', participantId: 'HL-2026-1015', name: 'Priya Nair', ageGroup: '26-45 (Adult)', communityGroup: 'Community Center', answers: [], scorePercent: 66.7, categoryScores: { nutrition: 66.7, foodHabits: 66.7, yoga: 66.7, exercise: 66.7, hygiene: 66.7, lifestyle: 66.7 }, submittedAt: '2026-11-07T11:30:00.000Z', isDemo: true },
    { id: 'pre-d6', participantId: 'HL-2026-1016', name: 'Aarav Sharma', ageGroup: 'Under 18', communityGroup: 'High School Outreach', answers: [], scorePercent: 44.4, categoryScores: { nutrition: 33.3, foodHabits: 33.3, yoga: 33.3, exercise: 66.7, hygiene: 66.7, lifestyle: 33.3 }, submittedAt: '2026-11-08T15:10:00.000Z', isDemo: true },
    { id: 'pre-d7', participantId: 'HL-2026-1017', name: 'Deepa Hegde', ageGroup: '26-45 (Adult)', communityGroup: 'Neighborhood Families', answers: [], scorePercent: 61.1, categoryScores: { nutrition: 66.7, foodHabits: 66.7, yoga: 33.3, exercise: 66.7, hygiene: 66.7, lifestyle: 66.7 }, submittedAt: '2026-11-09T10:22:00.000Z', isDemo: true },
    // Intentionally unpaired pre-survey to demonstrate paired exclusion logic cleanly
    { id: 'pre-d8', participantId: 'HL-2026-1018', name: 'Suresh Shetty', ageGroup: '46-60 (Adult)', communityGroup: 'Community Center', answers: [], scorePercent: 50.0, categoryScores: { nutrition: 33.3, foodHabits: 66.7, yoga: 33.3, exercise: 33.3, hygiene: 66.7, lifestyle: 66.7 }, submittedAt: '2026-11-10T09:20:00.000Z', isDemo: true },
  ];

  const postSurveys: PostSurveyRecord[] = [
    { id: 'post-d1', participantId: 'HL-2026-1011', answers: [], habitAdoptionAnswers: [0, 0, 0], adoptedHealthyHabits: true, scorePercent: 88.9, categoryScores: { nutrition: 100, foodHabits: 100, yoga: 66.7, exercise: 100, hygiene: 100, lifestyle: 66.7 }, submittedAt: '2026-11-18T10:00:00.000Z', isDemo: true },
    { id: 'post-d2', participantId: 'HL-2026-1012', answers: [], habitAdoptionAnswers: [0, 1, 0], adoptedHealthyHabits: true, scorePercent: 83.3, categoryScores: { nutrition: 100, foodHabits: 66.7, yoga: 66.7, exercise: 100, hygiene: 100, lifestyle: 66.7 }, submittedAt: '2026-11-18T10:25:00.000Z', isDemo: true },
    { id: 'post-d3', participantId: 'HL-2026-1013', answers: [], habitAdoptionAnswers: [0, 0, 0], adoptedHealthyHabits: true, scorePercent: 94.4, categoryScores: { nutrition: 100, foodHabits: 100, yoga: 100, exercise: 66.7, hygiene: 100, lifestyle: 100 }, submittedAt: '2026-11-19T09:40:00.000Z', isDemo: true },
    { id: 'post-d4', participantId: 'HL-2026-1014', answers: [], habitAdoptionAnswers: [1, 0, 0], adoptedHealthyHabits: true, scorePercent: 83.3, categoryScores: { nutrition: 66.7, foodHabits: 100, yoga: 100, exercise: 66.7, hygiene: 100, lifestyle: 66.7 }, submittedAt: '2026-11-20T08:50:00.000Z', isDemo: true },
    { id: 'post-d5', participantId: 'HL-2026-1015', answers: [], habitAdoptionAnswers: [0, 0, 0], adoptedHealthyHabits: true, scorePercent: 94.4, categoryScores: { nutrition: 100, foodHabits: 100, yoga: 100, exercise: 100, hygiene: 100, lifestyle: 66.7 }, submittedAt: '2026-11-21T11:45:00.000Z', isDemo: true },
    { id: 'post-d6', participantId: 'HL-2026-1016', answers: [], habitAdoptionAnswers: [1, 1, 0], adoptedHealthyHabits: true, scorePercent: 77.8, categoryScores: { nutrition: 66.7, foodHabits: 66.7, yoga: 66.7, exercise: 100, hygiene: 100, lifestyle: 66.7 }, submittedAt: '2026-11-22T15:30:00.000Z', isDemo: true },
    { id: 'post-d7', participantId: 'HL-2026-1017', answers: [], habitAdoptionAnswers: [2, 2, 1], adoptedHealthyHabits: false, scorePercent: 83.3, categoryScores: { nutrition: 100, foodHabits: 66.7, yoga: 66.7, exercise: 66.7, hygiene: 100, lifestyle: 100 }, submittedAt: '2026-11-23T10:10:00.000Z', isDemo: true },
  ];

  const quizResults: QuizResultRecord[] = [
    { id: 'qz-d1', participantName: 'Ananya Rao', category: 'Nutrition', score: 9, total: 10, percent: 90, badge: 'Community Health Champion', durationSec: 118, submittedAt: '2026-11-19T11:00:00.000Z', isDemo: true },
    { id: 'qz-d2', participantName: 'Karthik Gowda', category: 'Yoga', score: 8, total: 10, percent: 80, badge: 'Balanced Wellness Guardian', durationSec: 132, submittedAt: '2026-11-20T14:20:00.000Z', isDemo: true },
    { id: 'qz-d3', participantName: 'Priya Nair', category: 'Personal Hygiene', score: 10, total: 10, percent: 100, badge: 'Community Health Champion', durationSec: 94, submittedAt: '2026-11-21T16:10:00.000Z', isDemo: true },
    { id: 'qz-d4', participantName: 'Aarav Sharma', category: 'Balanced Diet', score: 7, total: 10, percent: 70, badge: 'Active Health Learner', durationSec: 145, submittedAt: '2026-11-22T17:05:00.000Z', isDemo: true },
    { id: 'qz-d5', participantName: 'Ramesh Kulkarni', category: 'Healthy Lifestyle', score: 9, total: 10, percent: 90, badge: 'Community Health Champion', durationSec: 120, submittedAt: '2026-11-23T09:15:00.000Z', isDemo: true },
  ];

  const wellnessLogs: WellnessLogRecord[] = [
    { id: 'wl-d1', date: '2026-11-22', waterGlasses: 7, exerciseMinutes: 25, sleepHours: 7.5, yogaMinutes: 15, fruitVegServings: 4, habitsCompleted: 5, habitsTotal: 6, streakDays: 3, isDemo: true },
    { id: 'wl-d2', date: '2026-11-23', waterGlasses: 8, exerciseMinutes: 30, sleepHours: 8, yogaMinutes: 20, fruitVegServings: 5, habitsCompleted: 6, habitsTotal: 6, streakDays: 4, isDemo: true },
    { id: 'wl-d3', date: '2026-11-24', waterGlasses: 8, exerciseMinutes: 35, sleepHours: 7.5, yogaMinutes: 15, fruitVegServings: 5, habitsCompleted: 6, habitsTotal: 6, streakDays: 5, isDemo: true },
    { id: 'wl-d4', date: '2026-11-25', waterGlasses: 9, exerciseMinutes: 40, sleepHours: 8, yogaMinutes: 20, fruitVegServings: 5, habitsCompleted: 6, habitsTotal: 6, streakDays: 6, isDemo: true },
    { id: 'wl-d5', date: '2026-11-26', waterGlasses: 8, exerciseMinutes: 30, sleepHours: 7, yogaMinutes: 25, fruitVegServings: 4, habitsCompleted: 5, habitsTotal: 6, streakDays: 7, isDemo: true },
  ];

  return {
    participants: demoParticipants,
    preSurveys,
    postSurveys,
    quizResults,
    wellnessLogs,
    mealPlans: [],
    settings: {
      projectName: 'HealthyLife — Health & Nutrition Awareness Program',
      institutionName: 'Community Engineering Outreach Project',
      coordinatorName: 'Program Administrator',
      googleSpreadsheetId: '',
      googleSlideReportUrl: '',
      appsScriptConfigured,
    },
  };
}
