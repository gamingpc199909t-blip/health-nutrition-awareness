import type {
  AgeGroup,
  CategoryScoreMap,
  CommunityDataset,
  SiteSettings,
} from '../types/healthylife';
import { createInitialDemoDataset } from '../data/demoSeed';
import { isValidParticipantId, round1 } from '../utils/analytics';

// Admin Bearer token strictly kept in JS memory (never localStorage or sessionStorage)
let adminTokenMemory: string | null = null;
let backendUnavailable = false;
const LOCAL_STORE_KEY = 'hl_static_community_store_v1';

export function setAdminToken(token: string | null) {
  adminTokenMemory = token;
}

export function getAdminToken(): string | null {
  return adminTokenMemory;
}

export function isStaticHostingMode(): boolean {
  return backendUnavailable;
}

function authHeaders(): HeadersInit {
  return adminTokenMemory
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${adminTokenMemory}` }
    : { 'Content-Type': 'application/json' };
}

function readLocalDataset(): CommunityDataset {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (raw) {
      return JSON.parse(raw) as CommunityDataset;
    }
  } catch {
    // ignore storage errors
  }
  const seeded = createInitialDemoDataset(false);
  writeLocalDataset(seeded);
  return seeded;
}

function writeLocalDataset(dataset: CommunityDataset) {
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(dataset));
  } catch {
    // ignore quota errors
  }
}

async function tryJsonFetch(input: string, init?: RequestInit): Promise<Response | null> {
  if (backendUnavailable) return null;
  try {
    const res = await fetch(input, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Static hosts (e.g., GitHub Pages) return HTML 404/index pages for /api/*
      backendUnavailable = true;
      return null;
    }
    return res;
  } catch {
    backendUnavailable = true;
    return null;
  }
}

export async function fetchCommunityData(): Promise<CommunityDataset> {
  const res = await tryJsonFetch('/api/data');
  if (!res) {
    return readLocalDataset();
  }
  if (!res.ok) throw new Error('Unable to load community data.');
  return (await res.json()) as CommunityDataset;
}

export async function submitPreSurvey(payload: {
  participantId: string;
  name: string;
  ageGroup: AgeGroup;
  communityGroup: string;
  answers: number[];
  scorePercent: number;
  categoryScores: CategoryScoreMap;
}) {
  const res = await tryJsonFetch('/api/surveys/pre', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) {
    const cleanId = payload.participantId.trim().toUpperCase();
    if (!isValidParticipantId(cleanId)) throw new Error('Invalid Participant ID format.');
    const ds = readLocalDataset();
    if (ds.preSurveys.some((s) => s.participantId === cleanId)) {
      throw new Error('This Participant ID already has a Pre-Program Survey.');
    }
    const now = new Date().toISOString();
    const participant = {
      participantId: cleanId,
      name: payload.name.trim(),
      ageGroup: payload.ageGroup,
      communityGroup: payload.communityGroup.trim() || 'General Community',
      registeredAt: now,
      isDemo: false,
    };
    const record = {
      id: `pre-${Date.now()}`,
      participantId: cleanId,
      name: participant.name,
      ageGroup: participant.ageGroup,
      communityGroup: participant.communityGroup,
      answers: payload.answers,
      scorePercent: round1(payload.scorePercent),
      categoryScores: payload.categoryScores,
      submittedAt: now,
      isDemo: false,
    };
    ds.participants.push(participant);
    ds.preSurveys.push(record);
    writeLocalDataset(ds);
    return { ok: true, participant, preSurvey: record };
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save Pre-Program Survey.');
  return data;
}

export async function submitPostSurvey(payload: {
  participantId: string;
  answers: number[];
  habitAdoptionAnswers: number[];
  adoptedHealthyHabits: boolean;
  scorePercent: number;
  categoryScores: CategoryScoreMap;
}) {
  const res = await tryJsonFetch('/api/surveys/post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) {
    const cleanId = payload.participantId.trim().toUpperCase();
    const ds = readLocalDataset();
    if (!ds.preSurveys.some((s) => s.participantId === cleanId)) {
      throw new Error('Participant ID not found in Pre-Program Survey records.');
    }
    if (ds.postSurveys.some((s) => s.participantId === cleanId)) {
      throw new Error('Post-Program Survey already submitted for this Participant ID.');
    }
    const record = {
      id: `post-${Date.now()}`,
      participantId: cleanId,
      answers: payload.answers,
      habitAdoptionAnswers: payload.habitAdoptionAnswers,
      adoptedHealthyHabits: payload.adoptedHealthyHabits,
      scorePercent: round1(payload.scorePercent),
      categoryScores: payload.categoryScores,
      submittedAt: new Date().toISOString(),
      isDemo: false,
    };
    ds.postSurveys.push(record);
    writeLocalDataset(ds);
    return { ok: true, postSurvey: record };
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save Post-Program Survey.');
  return data;
}

export async function submitQuizResult(payload: {
  participantName: string;
  category: string;
  score: number;
  total: number;
  percent: number;
  badge: string;
  durationSec: number;
}) {
  const res = await tryJsonFetch('/api/quizzes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) {
    const ds = readLocalDataset();
    const record = {
      id: `qz-${Date.now()}`,
      ...payload,
      submittedAt: new Date().toISOString(),
      isDemo: false,
    };
    ds.quizResults.unshift(record);
    writeLocalDataset(ds);
    return { ok: true, quizResult: record };
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save quiz score.');
  return data;
}

export async function submitWellnessLog(payload: {
  date: string;
  waterGlasses: number;
  exerciseMinutes: number;
  sleepHours: number;
  yogaMinutes: number;
  fruitVegServings: number;
  habitsCompleted: number;
  habitsTotal: number;
  streakDays: number;
}) {
  const res = await tryJsonFetch('/api/wellness', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) {
    const ds = readLocalDataset();
    const existingIdx = ds.wellnessLogs.findIndex((w) => w.date === payload.date && !w.isDemo);
    const record = {
      id: existingIdx >= 0 ? ds.wellnessLogs[existingIdx].id : `wl-${Date.now()}`,
      ...payload,
      isDemo: false,
    };
    if (existingIdx >= 0) {
      ds.wellnessLogs[existingIdx] = record;
    } else {
      ds.wellnessLogs.push(record);
    }
    writeLocalDataset(ds);
    return { ok: true, wellnessLog: record };
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save wellness log.');
  return data;
}

export async function saveMealPlanToServer(payload: {
  planName: string;
  mode: 'daily' | 'weekly';
  days: Record<string, { breakfast: string[]; lunch: string[]; snacks: string[]; dinner: string[] }>;
  totalCaloriesPerDay: number;
}) {
  const res = await tryJsonFetch('/api/meal-plans', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) {
    const ds = readLocalDataset();
    const record = {
      id: `mp-${Date.now()}`,
      ...payload,
      savedAt: new Date().toISOString(),
    };
    ds.mealPlans.unshift(record);
    writeLocalDataset(ds);
    return { ok: true, mealPlan: record };
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save meal plan.');
  return data;
}

export async function fetchAdminStatus(): Promise<{
  configured: boolean;
  needsFirstRunSetup: boolean;
  envOverrideActive: boolean;
  authenticated: boolean;
  staticMode?: boolean;
}> {
  const res = await tryJsonFetch('/api/admin/status', { headers: authHeaders() });
  if (!res) {
    return {
      configured: false,
      needsFirstRunSetup: false,
      envOverrideActive: false,
      authenticated: false,
      staticMode: true,
    };
  }
  if (!res.ok) throw new Error('Unable to check admin status.');
  return res.json();
}

export async function claimAdminPasscode(passcode: string): Promise<{ token: string }> {
  const res = await tryJsonFetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (!res) {
    throw new Error('Administrator authentication requires the Node/Express backend server.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not claim administrator passcode.');
  setAdminToken(data.token);
  return data;
}

export async function loginAdmin(passcode: string): Promise<{ token: string }> {
  const res = await tryJsonFetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (!res) {
    throw new Error('Administrator authentication requires the Node/Express backend server.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed.');
  setAdminToken(data.token);
  return data;
}

export async function logoutAdmin(): Promise<void> {
  await tryJsonFetch('/api/admin/logout', { method: 'POST', headers: authHeaders() });
  setAdminToken(null);
}

export async function updateAdminParticipant(
  participantId: string,
  payload: { name: string; ageGroup: AgeGroup; communityGroup: string }
) {
  const res = await fetch(`/api/admin/records/participant/${encodeURIComponent(participantId)}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update participant.');
  return data;
}

export async function deleteAdminRecord(type: 'participant' | 'quiz' | 'wellness', id: string) {
  const res = await fetch(`/api/admin/records/${type}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete record.');
  return data;
}

export async function updateAdminSettings(payload: Partial<SiteSettings>) {
  const res = await fetch('/api/admin/settings', {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update settings.');
  return data;
}

export async function downloadAdminCsv(): Promise<void> {
  const res = await fetch('/api/admin/export-csv', { headers: authHeaders() });
  if (!res.ok) throw new Error('Administrator authorization required to export CSV.');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'healthylife-community-report.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
