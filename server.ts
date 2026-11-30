import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { buildCsv, computeCommunityMetrics, isValidParticipantId, round1 } from './src/utils/analytics';
import { createInitialDemoDataset as buildDemoDataset } from './src/data/demoSeed';
import type {
  AgeGroup,
  CommunityDataset,
  MealPlanRecord,
  ParticipantRecord,
  PostSurveyRecord,
  PreSurveyRecord,
  QuizResultRecord,
  WellnessLogRecord,
} from './src/types/healthylife';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const ADMIN_AUTH_PATH = path.resolve(DATA_DIR, 'admin-auth.json');

// Session signing secret: process.env override or ephemeral cryptographic random secret
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const activeTokens = new Map<string, { issuedAt: number; expiresAt: number }>();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createInitialDemoDataset(): CommunityDataset {
  return buildDemoDataset(Boolean(process.env.GOOGLE_APPS_SCRIPT_URL));
}

function readStore(): CommunityDataset {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialDemoDataset();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')) as CommunityDataset;
    parsed.settings.appsScriptConfigured = Boolean(process.env.GOOGLE_APPS_SCRIPT_URL);
    return parsed;
  } catch {
    const fallback = createInitialDemoDataset();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeStore(data: CommunityDataset) {
  ensureDataDir();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

interface AdminAuthFile {
  salt: string;
  hash: string;
  claimedAt: string;
}

function readClaimedAdmin(): AdminAuthFile | null {
  if (!fs.existsSync(ADMIN_AUTH_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(ADMIN_AUTH_PATH, 'utf-8')) as AdminAuthFile;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminToken(): string {
  const raw = crypto.randomBytes(24).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(raw).digest('hex');
  const token = `${raw}.${sig}`;
  const now = Date.now();
  activeTokens.set(token, { issuedAt: now, expiresAt: now + 1000 * 60 * 60 * 6 }); // 6 hours
  return token;
}

function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(parts[0]).digest('hex');
  if (!safeEqualHex(parts[1], expectedSig)) return false;
  const session = activeTokens.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    activeTokens.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  next();
}

/**
 * Optional server-side forwarding to a verified Google Apps Script Web App URL.
 * Enforces strict SSRF allowlist (HTTPS script.google.com / script.googleusercontent.com only).
 */
async function forwardToAppsScript(type: string, payload: unknown): Promise<{ forwarded: boolean }> {
  const rawUrl = (process.env.GOOGLE_APPS_SCRIPT_URL || '').trim();
  if (!rawUrl) return { forwarded: false };
  try {
    const parsed = new URL(rawUrl);
    const allowedHosts = new Set(['script.google.com', 'script.googleusercontent.com']);
    if (parsed.protocol !== 'https:' || !allowedHosts.has(parsed.hostname)) {
      return { forwarded: false };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, payload }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return { forwarded: true };
  } catch {
    return { forwarded: false };
  }
}

function sanitizeText(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

const VALID_AGE_GROUPS: AgeGroup[] = [
  'Under 18',
  '18-25 (Student)',
  '26-45 (Adult)',
  '46-60 (Adult)',
  '60+ (Senior)',
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'HealthyLife API' });
  });

  // Public community dataset (anonymized display names / participant IDs for analytics & post-survey matching)
  app.get('/api/data', (_req, res) => {
    const data = readStore();
    res.json(data);
  });

  // Pre-Program Survey submission
  app.post('/api/surveys/pre', async (req, res) => {
    const body = req.body || {};
    const participantId = sanitizeText(body.participantId, 24).toUpperCase();
    const name = sanitizeText(body.name, 80) || 'Community Participant';
    const ageGroup = VALID_AGE_GROUPS.includes(body.ageGroup) ? (body.ageGroup as AgeGroup) : '18-25 (Student)';
    const communityGroup = sanitizeText(body.communityGroup, 80) || 'General Community';
    const scorePercent = round1(Math.min(100, Math.max(0, Number(body.scorePercent) || 0)));

    if (!isValidParticipantId(participantId)) {
      res.status(400).json({ error: 'Invalid Participant ID format.' });
      return;
    }

    const store = readStore();
    const now = new Date().toISOString();

    const existsParticipant = store.participants.some(
      (p) => p.participantId.toUpperCase() === participantId
    );
    if (!existsParticipant) {
      store.participants.push({
        participantId,
        name,
        ageGroup,
        communityGroup,
        registeredAt: now,
        isDemo: false,
      });
    }

    const preRecord: PreSurveyRecord = {
      id: `pre-${crypto.randomUUID().slice(0, 8)}`,
      participantId,
      name,
      ageGroup,
      communityGroup,
      answers: Array.isArray(body.answers) ? body.answers.slice(0, 25).map(Number) : [],
      scorePercent,
      categoryScores: {
        nutrition: round1(Number(body.categoryScores?.nutrition) || 0),
        foodHabits: round1(Number(body.categoryScores?.foodHabits) || 0),
        yoga: round1(Number(body.categoryScores?.yoga) || 0),
        exercise: round1(Number(body.categoryScores?.exercise) || 0),
        hygiene: round1(Number(body.categoryScores?.hygiene) || 0),
        lifestyle: round1(Number(body.categoryScores?.lifestyle) || 0),
      },
      submittedAt: now,
      isDemo: false,
    };

    // Replace existing pre-survey for same participantId if re-submitted, otherwise append
    const existingIdx = store.preSurveys.findIndex(
      (p) => p.participantId.toUpperCase() === participantId
    );
    if (existingIdx >= 0) {
      store.preSurveys[existingIdx] = preRecord;
    } else {
      store.preSurveys.push(preRecord);
    }

    writeStore(store);
    const forwarded = await forwardToAppsScript('pre_survey', preRecord);
    res.status(201).json({ ok: true, record: preRecord, appsScriptForwarded: forwarded.forwarded });
  });

  // Post-Program Survey submission (verifies Participant ID exists in Pre-Survey)
  app.post('/api/surveys/post', async (req, res) => {
    const body = req.body || {};
    const participantId = sanitizeText(body.participantId, 24).toUpperCase();
    if (!isValidParticipantId(participantId)) {
      res.status(400).json({ error: 'Please provide a valid Participant ID from your Pre-Program Survey.' });
      return;
    }

    const store = readStore();
    const matchingPre = store.preSurveys.find(
      (p) => p.participantId.toUpperCase() === participantId
    );
    if (!matchingPre) {
      res.status(404).json({ error: 'No Pre-Program Survey found for this Participant ID. Please complete the Pre-Program Survey first.' });
      return;
    }

    const now = new Date().toISOString();
    const scorePercent = round1(Math.min(100, Math.max(0, Number(body.scorePercent) || 0)));
    const postRecord: PostSurveyRecord = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      participantId,
      answers: Array.isArray(body.answers) ? body.answers.slice(0, 25).map(Number) : [],
      habitAdoptionAnswers: Array.isArray(body.habitAdoptionAnswers)
        ? body.habitAdoptionAnswers.slice(0, 10).map(Number)
        : [],
      adoptedHealthyHabits: Boolean(body.adoptedHealthyHabits),
      scorePercent,
      categoryScores: {
        nutrition: round1(Number(body.categoryScores?.nutrition) || 0),
        foodHabits: round1(Number(body.categoryScores?.foodHabits) || 0),
        yoga: round1(Number(body.categoryScores?.yoga) || 0),
        exercise: round1(Number(body.categoryScores?.exercise) || 0),
        hygiene: round1(Number(body.categoryScores?.hygiene) || 0),
        lifestyle: round1(Number(body.categoryScores?.lifestyle) || 0),
      },
      submittedAt: now,
      isDemo: false,
    };

    const existingIdx = store.postSurveys.findIndex(
      (p) => p.participantId.toUpperCase() === participantId
    );
    if (existingIdx >= 0) {
      store.postSurveys[existingIdx] = postRecord;
    } else {
      store.postSurveys.push(postRecord);
    }

    writeStore(store);
    const forwarded = await forwardToAppsScript('post_survey', postRecord);
    res.status(201).json({ ok: true, record: postRecord, matchingPre, appsScriptForwarded: forwarded.forwarded });
  });

  // Quiz submission
  app.post('/api/quizzes', async (req, res) => {
    const body = req.body || {};
    const store = readStore();
    const record: QuizResultRecord = {
      id: `qz-${crypto.randomUUID().slice(0, 8)}`,
      participantName: sanitizeText(body.participantName, 80) || 'Community Learner',
      category: sanitizeText(body.category, 50) || 'General',
      score: Math.max(0, Number(body.score) || 0),
      total: Math.max(1, Number(body.total) || 10),
      percent: round1(Math.min(100, Math.max(0, Number(body.percent) || 0))),
      badge: sanitizeText(body.badge, 60) || 'Wellness Explorer',
      durationSec: Math.max(0, Number(body.durationSec) || 0),
      submittedAt: new Date().toISOString(),
      isDemo: false,
    };
    store.quizResults.unshift(record);
    writeStore(store);
    await forwardToAppsScript('quiz', record);
    res.status(201).json({ ok: true, record });
  });

  // Wellness log submission
  app.post('/api/wellness', async (req, res) => {
    const body = req.body || {};
    const store = readStore();
    const date = sanitizeText(body.date, 20) || new Date().toISOString().slice(0, 10);
    const record: WellnessLogRecord = {
      id: `wl-${crypto.randomUUID().slice(0, 8)}`,
      date,
      waterGlasses: Math.max(0, Math.min(30, Number(body.waterGlasses) || 0)),
      exerciseMinutes: Math.max(0, Math.min(360, Number(body.exerciseMinutes) || 0)),
      sleepHours: Math.max(0, Math.min(24, Number(body.sleepHours) || 0)),
      yogaMinutes: Math.max(0, Math.min(240, Number(body.yogaMinutes) || 0)),
      fruitVegServings: Math.max(0, Math.min(20, Number(body.fruitVegServings) || 0)),
      habitsCompleted: Math.max(0, Math.min(20, Number(body.habitsCompleted) || 0)),
      habitsTotal: Math.max(1, Math.min(20, Number(body.habitsTotal) || 6)),
      streakDays: Math.max(0, Math.min(365, Number(body.streakDays) || 1)),
      isDemo: false,
    };
    const existingIdx = store.wellnessLogs.findIndex((w) => w.date === date && !w.isDemo);
    if (existingIdx >= 0) {
      store.wellnessLogs[existingIdx] = record;
    } else {
      store.wellnessLogs.push(record);
    }
    writeStore(store);
    await forwardToAppsScript('wellness', record);
    res.status(201).json({ ok: true, record });
  });

  // Meal Plan save
  app.post('/api/meal-plans', async (req, res) => {
    const body = req.body || {};
    const store = readStore();
    const record: MealPlanRecord = {
      id: `mp-${crypto.randomUUID().slice(0, 8)}`,
      planName: sanitizeText(body.planName, 80) || 'Balanced Indian Meal Plan',
      mode: body.mode === 'daily' ? 'daily' : 'weekly',
      days: typeof body.days === 'object' && body.days !== null ? body.days : {},
      totalCaloriesPerDay: Math.max(0, Number(body.totalCaloriesPerDay) || 0),
      savedAt: new Date().toISOString(),
      isDemo: false,
    };
    store.mealPlans.unshift(record);
    store.mealPlans = store.mealPlans.slice(0, 25);
    writeStore(store);
    await forwardToAppsScript('meal_plan', record);
    res.status(201).json({ ok: true, record });
  });

  // --- ADMIN AUTHENTICATION ROUTES ---
  app.get('/api/admin/status', (req, res) => {
    const envConfigured = Boolean((process.env.ADMIN_PASSCODE || '').trim());
    const claimed = Boolean(readClaimedAdmin());
    const authenticated = verifyAdminToken(req.headers.authorization);
    res.json({
      configured: envConfigured || claimed,
      needsFirstRunSetup: !envConfigured && !claimed,
      envOverrideActive: envConfigured,
      authenticated,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      res.status(409).json({ error: 'Administrator passcode is already configured via server environment.' });
      return;
    }
    if (readClaimedAdmin()) {
      res.status(409).json({ error: 'Administrator passcode has already been claimed. Please sign in.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Choose an administrator passcode of at least 8 characters.' });
      return;
    }
    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    fs.writeFileSync(
      ADMIN_AUTH_PATH,
      JSON.stringify({ salt, hash, claimedAt: new Date().toISOString() }, null, 2),
      'utf-8'
    );
    const token = issueAdminToken();
    res.status(201).json({ ok: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    let valid = false;

    if (envPasscode) {
      const a = crypto.createHash('sha256').update(passcode).digest('hex');
      const b = crypto.createHash('sha256').update(envPasscode).digest('hex');
      valid = safeEqualHex(a, b);
    } else {
      const claimed = readClaimedAdmin();
      if (!claimed) {
        res.status(403).json({ error: 'Administrator account not set up yet. Complete first-run setup.' });
        return;
      }
      const computed = hashPasscode(passcode, claimed.salt);
      valid = safeEqualHex(computed, claimed.hash);
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect administrator passcode.' });
      return;
    }

    const token = issueAdminToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      activeTokens.delete(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // --- PROTECTED ADMIN CRUD ROUTES ---
  app.get('/api/admin/records', requireAdmin, (_req, res) => {
    const store = readStore();
    const metrics = computeCommunityMetrics(store);
    res.json({ ...store, metrics });
  });

  app.patch('/api/admin/records/:type/:id', requireAdmin, (req, res) => {
    const { type, id } = req.params;
    const body = req.body || {};
    const store = readStore();

    if (type === 'participant') {
      const item = store.participants.find((p) => p.participantId === id);
      if (!item) {
        res.status(404).json({ error: 'Participant not found.' });
        return;
      }
      if (typeof body.name === 'string') item.name = sanitizeText(body.name, 80) || item.name;
      if (VALID_AGE_GROUPS.includes(body.ageGroup)) item.ageGroup = body.ageGroup;
      if (typeof body.communityGroup === 'string') {
        item.communityGroup = sanitizeText(body.communityGroup, 80) || item.communityGroup;
      }
      // Keep matching pre-survey name/ageGroup synchronized
      const pre = store.preSurveys.find((p) => p.participantId === id);
      if (pre) {
        pre.name = item.name;
        pre.ageGroup = item.ageGroup;
        pre.communityGroup = item.communityGroup;
      }
      writeStore(store);
      res.json({ ok: true, item });
      return;
    }

    res.status(400).json({ error: 'Unsupported record type.' });
  });

  app.delete('/api/admin/records/:type/:id', requireAdmin, (req, res) => {
    const { type, id } = req.params;
    const store = readStore();

    if (type === 'participant') {
      store.participants = store.participants.filter((p) => p.participantId !== id);
      store.preSurveys = store.preSurveys.filter((p) => p.participantId !== id);
      store.postSurveys = store.postSurveys.filter((p) => p.participantId !== id);
      writeStore(store);
      res.json({ ok: true });
      return;
    }
    if (type === 'quiz') {
      store.quizResults = store.quizResults.filter((q) => q.id !== id);
      writeStore(store);
      res.json({ ok: true });
      return;
    }
    if (type === 'wellness') {
      store.wellnessLogs = store.wellnessLogs.filter((w) => w.id !== id);
      writeStore(store);
      res.json({ ok: true });
      return;
    }

    res.status(400).json({ error: 'Unsupported record type.' });
  });

  app.patch('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body || {};
    const store = readStore();
    if (typeof body.projectName === 'string') {
      store.settings.projectName = sanitizeText(body.projectName, 120) || store.settings.projectName;
    }
    if (typeof body.institutionName === 'string') {
      store.settings.institutionName = sanitizeText(body.institutionName, 120);
    }
    if (typeof body.coordinatorName === 'string') {
      store.settings.coordinatorName = sanitizeText(body.coordinatorName, 100);
    }
    if (typeof body.googleSpreadsheetId === 'string') {
      store.settings.googleSpreadsheetId = sanitizeText(body.googleSpreadsheetId, 120);
    }
    if (typeof body.googleSlideReportUrl === 'string') {
      const urlCandidate = sanitizeText(body.googleSlideReportUrl, 240);
      if (!urlCandidate || urlCandidate.startsWith('https://docs.google.com/presentation/')) {
        store.settings.googleSlideReportUrl = urlCandidate;
      }
    }
    writeStore(store);
    res.json({ ok: true, settings: store.settings });
  });

  app.get('/api/admin/export-csv', requireAdmin, (_req, res) => {
    const store = readStore();
    const metrics = computeCommunityMetrics(store);
    const headers = [
      'Participant ID',
      'Name',
      'Age Group',
      'Data Source',
      'Pre Score (%)',
      'Post Score (%)',
      'Percentage-Point Gain',
      'Relative Improvement (%)',
      'Adopted Healthy Habits',
    ];
    const rows = metrics.pairedRecords.map((r) => [
      r.participantId,
      r.name,
      r.ageGroup,
      r.isDemo ? 'Demonstration' : 'Real Submission',
      r.preScore,
      r.postScore,
      r.percentagePointGain,
      r.relativeImprovementPercent,
      r.adoptedHealthyHabits ? 'Yes' : 'No',
    ]);
    const csv = buildCsv(headers, rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="healthylife-community-report.csv"');
    res.send(csv);
  });

  // Serve Vite in dev or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HealthyLife server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HealthyLife server:', err);
  process.exit(1);
});
