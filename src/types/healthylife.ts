export type PageId =
  | 'home'
  | 'nutrition'
  | 'yoga'
  | 'hygiene'
  | 'pre-survey'
  | 'post-survey'
  | 'quiz'
  | 'meal-planner'
  | 'wellness'
  | 'dashboard'
  | 'resources'
  | 'admin';

export type Language = 'en' | 'kn';

export type AgeGroup =
  | 'Under 18'
  | '18-25 (Student)'
  | '26-45 (Adult)'
  | '46-60 (Adult)'
  | '60+ (Senior)';

export type SurveyCategory =
  | 'nutrition'
  | 'foodHabits'
  | 'yoga'
  | 'exercise'
  | 'hygiene'
  | 'lifestyle';

export interface SurveyQuestion {
  id: string;
  category: SurveyCategory;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface HabitAdoptionQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
}

export interface CategoryScoreMap {
  nutrition: number;
  foodHabits: number;
  yoga: number;
  exercise: number;
  hygiene: number;
  lifestyle: number;
}

export interface ParticipantRecord {
  participantId: string;
  name: string;
  ageGroup: AgeGroup;
  communityGroup: string;
  registeredAt: string;
  isDemo?: boolean;
}

export interface PreSurveyRecord {
  id: string;
  participantId: string;
  name: string;
  ageGroup: AgeGroup;
  communityGroup: string;
  answers: number[];
  scorePercent: number;
  categoryScores: CategoryScoreMap;
  submittedAt: string;
  isDemo?: boolean;
}

export interface PostSurveyRecord {
  id: string;
  participantId: string;
  answers: number[];
  habitAdoptionAnswers: number[];
  adoptedHealthyHabits: boolean;
  scorePercent: number;
  categoryScores: CategoryScoreMap;
  submittedAt: string;
  isDemo?: boolean;
}

export interface QuizResultRecord {
  id: string;
  participantName: string;
  category: string;
  score: number;
  total: number;
  percent: number;
  badge: string;
  durationSec: number;
  submittedAt: string;
  isDemo?: boolean;
}

export interface WellnessLogRecord {
  id: string;
  date: string;
  waterGlasses: number;
  exerciseMinutes: number;
  sleepHours: number;
  yogaMinutes: number;
  fruitVegServings: number;
  habitsCompleted: number;
  habitsTotal: number;
  streakDays: number;
  isDemo?: boolean;
}

export interface MealPlanRecord {
  id: string;
  planName: string;
  mode: 'daily' | 'weekly';
  days: Record<string, { breakfast: string[]; lunch: string[]; snacks: string[]; dinner: string[] }>;
  totalCaloriesPerDay: number;
  savedAt: string;
  isDemo?: boolean;
}

export interface PairedComparison {
  participantId: string;
  name: string;
  ageGroup: AgeGroup;
  preScore: number;
  postScore: number;
  percentagePointGain: number;
  relativeImprovementPercent: number;
  preCategories: CategoryScoreMap;
  postCategories: CategoryScoreMap;
  adoptedHealthyHabits: boolean;
  preDate: string;
  postDate: string;
  isDemo: boolean;
}

export interface CommunityMetrics {
  totalParticipants: number;
  totalPreSurveys: number;
  totalPostSurveys: number;
  pairedCount: number;
  incompletePreOnlyCount: number;
  surveyCompletionPercent: number;
  avgPreScore: number;
  avgPostScore: number;
  percentagePointImprovement: number;
  relativeImprovementPercent: number;
  categoryPreAvg: CategoryScoreMap;
  categoryPostAvg: CategoryScoreMap;
  quizCount: number;
  avgQuizPercent: number;
  habitAdoptionPercent: number;
  wellnessLogCount: number;
  pairedRecords: PairedComparison[];
  demoCount: number;
  realCount: number;
}

export interface SiteSettings {
  projectName: string;
  institutionName: string;
  coordinatorName: string;
  googleSpreadsheetId: string;
  googleSlideReportUrl: string;
  appsScriptConfigured: boolean;
}

export interface CommunityDataset {
  participants: ParticipantRecord[];
  preSurveys: PreSurveyRecord[];
  postSurveys: PostSurveyRecord[];
  quizResults: QuizResultRecord[];
  wellnessLogs: WellnessLogRecord[];
  mealPlans: MealPlanRecord[];
  settings: SiteSettings;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetPage?: PageId;
}

export interface AccessibilityPrefs {
  darkMode: boolean;
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
}
