import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import type { CommunityDataset, CommunityMetrics } from '../types/healthylife';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/presentations',
  'https://www.googleapis.com/auth/spreadsheets',
] as const;

let auth: ReturnType<typeof getAuth> | null = null;
try {
  if (firebaseConfig && firebaseConfig.apiKey) {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
  }
} catch (err) {
  console.warn('Google Workspace auth unavailable in this hosting environment:', err);
  auth = null;
}

const provider = new GoogleAuthProvider();
WORKSPACE_SCOPES.forEach((scope) => provider.addScope(scope));

let isSigningIn = false;
// Strictly in-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export function initWorkspaceAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthCleared?: () => void
) {
  if (!auth) {
    onAuthCleared?.();
    return () => {};
  }
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthCleared?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthCleared?.();
    }
  });
}

export async function signInWithGoogleWorkspace(): Promise<{ user: User; accessToken: string }> {
  if (!auth) {
    throw new Error('Google Workspace sign-in is not configured for this static domain.');
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Workspace access token. Please try signing in again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogleWorkspace(): Promise<void> {
  if (auth) {
    await auth.signOut();
  }
  cachedAccessToken = null;
}

/**
 * Creates a real Google Slides presentation containing HealthyLife Community Impact metrics
 * or an Educational Community Workshop deck via Google Slides REST API v1.
 */
export async function createCommunityReportSlides(params: {
  title: string;
  institution: string;
  metrics: CommunityMetrics;
  includeDemoNote: boolean;
}): Promise<{ presentationId: string; url: string; slideCount: number }> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('Please sign in with Google first to create a Google Slides presentation.');
  }

  // 1. Create presentation
  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: params.title }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Google Slides API error (${createRes.status}): ${errText.slice(0, 180)}`);
  }

  const created = (await createRes.json()) as {
    presentationId: string;
    slides?: Array<{ objectId: string }>;
  };
  const presentationId = created.presentationId;
  const firstSlideId = created.slides?.[0]?.objectId;

  // 2. Build 4 structured content slides with batchUpdate
  const m = params.metrics;
  const slidesData = [
    {
      id: 'hl_slide_overview',
      title: 'HealthyLife: Community Health & Nutrition Awareness',
      body:
        `${params.institution}\n` +
        `Tagline: Eat Healthy • Stay Active • Live Better\n\n` +
        `• Total Registered Participants: ${m.totalParticipants}\n` +
        `• Pre-Program Surveys Completed: ${m.totalPreSurveys}\n` +
        `• Post-Program Surveys Completed: ${m.totalPostSurveys}\n` +
        `• Matched Pre/Post Survey Pairs: ${m.pairedCount} (${m.surveyCompletionPercent}% completion)\n` +
        (params.includeDemoNote
          ? `\nNote: Dataset includes ${m.realCount} real submission(s) and ${m.demoCount} clearly labeled demonstration record(s).`
          : `\nNote: Metrics reflect ${m.realCount} verified real community submission(s).`),
    },
    {
      id: 'hl_slide_impact',
      title: 'Measured Awareness Improvement (Paired Pre vs. Post)',
      body:
        `Paired Participants Analyzed: ${m.pairedCount} (incomplete pre-only records excluded)\n\n` +
        `• Average Pre-Program Awareness Score: ${m.avgPreScore}%\n` +
        `• Average Post-Program Awareness Score: ${m.avgPostScore}%\n` +
        `• Percentage-Point Improvement (Post - Pre): +${m.percentagePointImprovement} percentage points\n` +
        `• Relative Improvement (((Post - Pre) / Pre) × 100): +${m.relativeImprovementPercent}%\n` +
        `• Reported Healthy Habit Adoption Rate: ${m.habitAdoptionPercent}%`,
    },
    {
      id: 'hl_slide_categories',
      title: 'Category-Wise Awareness Gains Across 6 Pillars',
      body:
        `• Nutrition Awareness: ${m.categoryPreAvg.nutrition}% → ${m.categoryPostAvg.nutrition}%\n` +
        `• Healthy Food Habits: ${m.categoryPreAvg.foodHabits}% → ${m.categoryPostAvg.foodHabits}%\n` +
        `• Yoga Awareness: ${m.categoryPreAvg.yoga}% → ${m.categoryPostAvg.yoga}%\n` +
        `• Exercise Awareness: ${m.categoryPreAvg.exercise}% → ${m.categoryPostAvg.exercise}%\n` +
        `• Personal Hygiene: ${m.categoryPreAvg.hygiene}% → ${m.categoryPostAvg.hygiene}%\n` +
        `• Healthy Lifestyle: ${m.categoryPreAvg.lifestyle}% → ${m.categoryPostAvg.lifestyle}%`,
    },
    {
      id: 'hl_slide_engagement',
      title: 'Community Engagement & Sustainability',
      body:
        `• Interactive Health Quizzes Completed: ${m.quizCount} (Avg Score: ${m.avgQuizPercent}%)\n` +
        `• Daily Personal Wellness Entries Logged: ${m.wellnessLogCount}\n` +
        `• Key Practices Promoted:\n` +
        `  - Balanced Indian Food Plate (50% produce, 25% whole grains/millets, 25% dal & protein)\n` +
        `  - Daily Surya Namaskar, beginner yoga & 30-min brisk walking\n` +
        `  - 20-second soap handwashing, safe drinking water & 7–9 hours sleep`,
    },
  ];

  const requests: Record<string, unknown>[] = [];
  if (firstSlideId) {
    requests.push({ deleteObject: { objectId: firstSlideId } });
  }

  slidesData.forEach((s, index) => {
    const titleBoxId = `${s.id}_title`;
    const bodyBoxId = `${s.id}_body`;
    requests.push(
      {
        createSlide: {
          objectId: s.id,
          insertionIndex: index,
          slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
          placeholderIdMappings: [
            { layoutPlaceholder: { type: 'TITLE', index: 0 }, objectId: titleBoxId },
            { layoutPlaceholder: { type: 'BODY', index: 0 }, objectId: bodyBoxId },
          ],
        },
      },
      { insertText: { objectId: titleBoxId, text: s.title } },
      { insertText: { objectId: bodyBoxId, text: s.body } }
    );
  });

  const batchRes = await fetch(
    `https://slides.googleapis.com/v1/presentations/${encodeURIComponent(presentationId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    }
  );

  if (!batchRes.ok) {
    const errText = await batchRes.text();
    throw new Error(`Slides batch update failed (${batchRes.status}): ${errText.slice(0, 180)}`);
  }

  return {
    presentationId,
    url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    slideCount: slidesData.length,
  };
}

/**
 * Creates a Community Health Educational Workshop Deck in Google Slides
 * for teachers, students, and community health volunteers.
 */
export async function createWorkshopDeckSlides(): Promise<{
  presentationId: string;
  url: string;
  slideCount: number;
}> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('Please sign in with Google first to create a Workshop Slide Deck.');
  }

  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: 'HealthyLife — Community Health & Nutrition Workshop Deck' }),
  });
  if (!createRes.ok) {
    throw new Error(`Could not create workshop deck (${createRes.status}).`);
  }
  const created = (await createRes.json()) as {
    presentationId: string;
    slides?: Array<{ objectId: string }>;
  };
  const presentationId = created.presentationId;
  const firstSlideId = created.slides?.[0]?.objectId;

  const workshopSlides = [
    {
      id: 'wk_1',
      title: 'Welcome to HealthyLife Community Workshop',
      body: 'Eat Healthy • Stay Active • Live Better\n\nObjectives:\n• Understand the Balanced Indian Food Plate\n• Practice simple daily yoga & walking safely\n• Apply 20-second hand hygiene, food safety & restful sleep habits',
    },
    {
      id: 'wk_2',
      title: 'Module 1: Balanced Indian Plate & Affordable Nutrition',
      body: '• 50% Plate: Seasonal vegetables, dark leafy greens & local fruits (guava, papaya, amla)\n• 25% Plate: Whole grains & millets (ragi, jowar, whole wheat, hand-pounded rice)\n• 25% Plate: Dal, sprouts, chana, curd, paneer, eggs or fish\n• Hydrate with 8 glasses of clean water & limit salt below 5g/day',
    },
    {
      id: 'wk_3',
      title: 'Module 2: Yoga, Breathing & 30-Minute Daily Movement',
      body: '• Start gently: 5-minute warm-up + Surya Namaskar / Tadasana / Vrikshasana / Bhujangasana\n• Practice Vajrasana briefly after meals & 5 minutes of calm Anulom Vilom Pranayama\n• Safety Rule: Never force a joint stretch; stop immediately if experiencing pain or dizziness',
    },
    {
      id: 'wk_4',
      title: 'Module 3: Personal Hygiene, Safe Water & Restful Sleep',
      body: '• Scrub hands with soap for 20 seconds covering palms, backs, fingers, thumbs & nails\n• Keep drinking water covered, wash raw produce thoroughly, and keep surroundings dry\n• Aim for 7–9 hours of sleep, follow the 20-20-20 eye rule, and stay tobacco-free',
    },
  ];

  const requests: Record<string, unknown>[] = [];
  if (firstSlideId) requests.push({ deleteObject: { objectId: firstSlideId } });
  workshopSlides.forEach((s, index) => {
    const titleBoxId = `${s.id}_t`;
    const bodyBoxId = `${s.id}_b`;
    requests.push(
      {
        createSlide: {
          objectId: s.id,
          insertionIndex: index,
          slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
          placeholderIdMappings: [
            { layoutPlaceholder: { type: 'TITLE', index: 0 }, objectId: titleBoxId },
            { layoutPlaceholder: { type: 'BODY', index: 0 }, objectId: bodyBoxId },
          ],
        },
      },
      { insertText: { objectId: titleBoxId, text: s.title } },
      { insertText: { objectId: bodyBoxId, text: s.body } }
    );
  });

  await fetch(
    `https://slides.googleapis.com/v1/presentations/${encodeURIComponent(presentationId)}:batchUpdate`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests }),
    }
  );

  return {
    presentationId,
    url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    slideCount: workshopSlides.length,
  };
}

/**
 * Reads an existing Google Slides presentation by Presentation ID and extracts
 * slide titles & text previews for viewing inside Health Resources.
 */
export async function fetchGoogleSlidesPreview(presentationId: string): Promise<{
  title: string;
  slides: Array<{ index: number; heading: string; text: string }>;
  url: string;
}> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('Please sign in with Google first to inspect a Google Slides deck.');
  }
  const cleanId = presentationId.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId) throw new Error('Enter a valid Google Slides Presentation ID.');

  const res = await fetch(
    `https://slides.googleapis.com/v1/presentations/${encodeURIComponent(cleanId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) {
    throw new Error(`Unable to read presentation (${res.status}). Check the ID and permissions.`);
  }
  const data = (await res.json()) as {
    title?: string;
    slides?: Array<{
      pageElements?: Array<{
        shape?: {
          text?: {
            textElements?: Array<{ textRun?: { content?: string } }>;
          };
        };
      }>;
    }>;
  };

  const slides = (data.slides || []).map((slide, idx) => {
    const blocks: string[] = [];
    for (const el of slide.pageElements || []) {
      const content = (el.shape?.text?.textElements || [])
        .map((te) => te.textRun?.content || '')
        .join('')
        .trim();
      if (content) blocks.push(content);
    }
    return {
      index: idx + 1,
      heading: blocks[0] || `Slide ${idx + 1}`,
      text: blocks.slice(1).join('\n') || 'Visual / layout slide',
    };
  });

  return {
    title: data.title || 'HealthyLife Presentation',
    slides,
    url: `https://docs.google.com/presentation/d/${cleanId}/edit`,
  };
}

/**
 * Creates a brand-new HealthyLife Google Spreadsheet with all 7 required tabs
 * and syncs the current records cleanly.
 */
export async function createAndSyncHealthyLifeSheet(
  dataset: CommunityDataset,
  metrics: CommunityMetrics
): Promise<{ spreadsheetId: string; url: string }> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('Please sign in with Google first to create the HealthyLife Google Sheet.');
  }

  const tabs = [
    'Participants',
    'PreSurvey',
    'PostSurvey',
    'QuizResults',
    'WellnessTracker',
    'MealPlans',
    'ProjectStatistics',
  ];

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: 'HealthyLife Community Health Database' },
      sheets: tabs.map((title) => ({ properties: { title } })),
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Google Sheets API error (${createRes.status}): ${errText.slice(0, 180)}`);
  }

  const created = (await createRes.json()) as { spreadsheetId: string };
  const spreadsheetId = created.spreadsheetId;

  await syncDatasetToExistingSheet(spreadsheetId, dataset, metrics);

  return {
    spreadsheetId,
    url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

/**
 * Reads sheet metadata first (never assuming "Sheet1"), then batch-writes
 * all matching HealthyLife tabs cleanly.
 */
export async function syncDatasetToExistingSheet(
  spreadsheetId: string,
  dataset: CommunityDataset,
  metrics: CommunityMetrics
): Promise<{ syncedTabs: string[]; url: string }> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('Please sign in with Google first to sync with Google Sheets.');
  }
  const cleanId = spreadsheetId.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId) throw new Error('Enter a valid Google Spreadsheet ID.');

  // Fetch metadata first to inspect actual tab titles
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}?fields=sheets.properties.title`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!metaRes.ok) {
    throw new Error(`Cannot inspect Spreadsheet metadata (${metaRes.status}). Check the ID.`);
  }
  const meta = (await metaRes.json()) as {
    sheets?: Array<{ properties?: { title?: string } }>;
  };
  const existingTitles = new Set(
    (meta.sheets || []).map((s) => s.properties?.title || '').filter(Boolean)
  );

  const requiredTabs = [
    'Participants',
    'PreSurvey',
    'PostSurvey',
    'QuizResults',
    'WellnessTracker',
    'MealPlans',
    'ProjectStatistics',
  ];

  // Create any missing tabs first
  const missingTabs = requiredTabs.filter((t) => !existingTitles.has(t));
  if (missingTabs.length > 0) {
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}:batchUpdate`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: missingTabs.map((title) => ({ addSheet: { properties: { title } } })),
        }),
      }
    );
  }

  const now = new Date().toISOString();
  const dataPayload = [
    {
      range: 'Participants!A1',
      values: [
        ['ParticipantID', 'Name', 'AgeGroup', 'CommunityGroup', 'DataSource', 'RegisteredAt'],
        ...dataset.participants.map((p) => [
          p.participantId,
          p.name,
          p.ageGroup,
          p.communityGroup,
          p.isDemo ? 'Demonstration' : 'Real',
          p.registeredAt,
        ]),
      ],
    },
    {
      range: 'PreSurvey!A1',
      values: [
        ['RecordID', 'ParticipantID', 'Name', 'AgeGroup', 'ScorePercent', 'Nutrition', 'FoodHabits', 'Yoga', 'Exercise', 'Hygiene', 'Lifestyle', 'DataSource', 'SubmittedAt'],
        ...dataset.preSurveys.map((s) => [
          s.id,
          s.participantId,
          s.name,
          s.ageGroup,
          s.scorePercent,
          s.categoryScores.nutrition,
          s.categoryScores.foodHabits,
          s.categoryScores.yoga,
          s.categoryScores.exercise,
          s.categoryScores.hygiene,
          s.categoryScores.lifestyle,
          s.isDemo ? 'Demonstration' : 'Real',
          s.submittedAt,
        ]),
      ],
    },
    {
      range: 'PostSurvey!A1',
      values: [
        ['RecordID', 'ParticipantID', 'ScorePercent', 'Nutrition', 'FoodHabits', 'Yoga', 'Exercise', 'Hygiene', 'Lifestyle', 'AdoptedHealthyHabits', 'DataSource', 'SubmittedAt'],
        ...dataset.postSurveys.map((s) => [
          s.id,
          s.participantId,
          s.scorePercent,
          s.categoryScores.nutrition,
          s.categoryScores.foodHabits,
          s.categoryScores.yoga,
          s.categoryScores.exercise,
          s.categoryScores.hygiene,
          s.categoryScores.lifestyle,
          s.adoptedHealthyHabits ? 'Yes' : 'No',
          s.isDemo ? 'Demonstration' : 'Real',
          s.submittedAt,
        ]),
      ],
    },
    {
      range: 'QuizResults!A1',
      values: [
        ['RecordID', 'ParticipantName', 'Category', 'Score', 'Total', 'Percent', 'Badge', 'DurationSec', 'SubmittedAt'],
        ...dataset.quizResults.map((q) => [
          q.id,
          q.participantName,
          q.category,
          q.score,
          q.total,
          q.percent,
          q.badge,
          q.durationSec,
          q.submittedAt,
        ]),
      ],
    },
    {
      range: 'WellnessTracker!A1',
      values: [
        ['RecordID', 'Date', 'WaterGlasses', 'ExerciseMinutes', 'SleepHours', 'YogaMinutes', 'FruitVegServings', 'HabitsCompleted', 'StreakDays'],
        ...dataset.wellnessLogs.map((w) => [
          w.id,
          w.date,
          w.waterGlasses,
          w.exerciseMinutes,
          w.sleepHours,
          w.yogaMinutes,
          w.fruitVegServings,
          w.habitsCompleted,
          w.streakDays,
        ]),
      ],
    },
    {
      range: 'MealPlans!A1',
      values: [
        ['RecordID', 'PlanName', 'Mode', 'TotalCaloriesPerDay', 'SavedAt'],
        ...dataset.mealPlans.map((m) => [
          m.id,
          m.planName,
          m.mode,
          m.totalCaloriesPerDay,
          m.savedAt,
        ]),
      ],
    },
    {
      range: 'ProjectStatistics!A1',
      values: [
        ['Metric', 'Value', 'UpdatedAt'],
        ['Total Registered Participants', metrics.totalParticipants, now],
        ['Pre-Program Surveys', metrics.totalPreSurveys, now],
        ['Post-Program Surveys', metrics.totalPostSurveys, now],
        ['Matched Pre/Post Pairs', metrics.pairedCount, now],
        ['Average Pre-Program Score (%)', metrics.avgPreScore, now],
        ['Average Post-Program Score (%)', metrics.avgPostScore, now],
        ['Percentage-Point Improvement', metrics.percentagePointImprovement, now],
        ['Relative Improvement (%)', metrics.relativeImprovementPercent, now],
        ['Healthy Habit Adoption (%)', metrics.habitAdoptionPercent, now],
      ],
    },
  ];

  const writeRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: dataPayload,
      }),
    }
  );

  if (!writeRes.ok) {
    const errText = await writeRes.text();
    throw new Error(`Sync to Google Sheets failed (${writeRes.status}): ${errText.slice(0, 180)}`);
  }

  return {
    syncedTabs: requiredTabs,
    url: `https://docs.google.com/spreadsheets/d/${cleanId}/edit`,
  };
}
