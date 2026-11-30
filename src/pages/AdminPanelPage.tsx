import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Check,
  Code2,
  Database,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  LogOut,
  Presentation,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  claimAdminPasscode,
  deleteAdminRecord,
  downloadAdminCsv,
  fetchAdminStatus,
  loginAdmin,
  logoutAdmin,
  updateAdminParticipant,
  updateAdminSettings,
} from '../services/api';
import {
  createAndSyncHealthyLifeSheet,
  createCommunityReportSlides,
  syncDatasetToExistingSheet,
} from '../services/googleWorkspace';
import { computeCommunityMetrics } from '../utils/analytics';
import { useApp } from '../context/AppContext';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import type { AgeGroup, ParticipantRecord } from '../types/healthylife';

type AdminTab = 'overview' | 'participants' | 'surveys' | 'workspace' | 'settings';

const AGE_GROUPS: AgeGroup[] = [
  'Under 18',
  '18-25 (Student)',
  '26-45 (Adult)',
  '46-60 (Adult)',
  '60+ (Senior)',
];

const APPS_SCRIPT_SNIPPET = `// Full Apps Script backend is included in /google-apps-script/Code.gs
// Tabs: Participants, PreSurvey, PostSurvey, QuizResults, WellnessTracker, MealPlans, ProjectStatistics
// 1. Open Google Sheets -> Extensions -> Apps Script -> paste Code.gs
// 2. Run setupHealthyLifeSheets() once to create all 7 tabs
// 3. Deploy -> New deployment -> Web app (Execute as: Me)
// 4. Add the Web App URL to server environment as GOOGLE_APPS_SCRIPT_URL`;

export function AdminPanelPage() {
  const {
    dataset,
    reloadDataset,
    requestConfirmation,
    workspaceConnected,
    workspaceLoading,
    connectWorkspace,
    addNotification,
    navigate,
  } = useApp();

  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsFirstRunSetup: boolean;
    envOverrideActive: boolean;
    authenticated: boolean;
    staticMode: boolean;
  }>({ loading: true, needsFirstRunSetup: false, envOverrideActive: false, authenticated: false, staticMode: false });

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [editing, setEditing] = useState<ParticipantRecord | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Settings form state
  const [projectName, setProjectName] = useState(dataset.settings.projectName);
  const [institutionName, setInstitutionName] = useState(dataset.settings.institutionName);
  const [coordinatorName, setCoordinatorName] = useState(dataset.settings.coordinatorName);
  const [spreadsheetId, setSpreadsheetId] = useState(dataset.settings.googleSpreadsheetId);
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  const [workspaceUrl, setWorkspaceUrl] = useState<string | null>(null);

  useEffect(() => {
    setProjectName(dataset.settings.projectName);
    setInstitutionName(dataset.settings.institutionName);
    setCoordinatorName(dataset.settings.coordinatorName);
    setSpreadsheetId(dataset.settings.googleSpreadsheetId);
  }, [dataset.settings]);

  const checkStatus = async () => {
    try {
      const s = await fetchAdminStatus();
      setAuthStatus({
        loading: false,
        needsFirstRunSetup: s.needsFirstRunSetup,
        envOverrideActive: s.envOverrideActive,
        authenticated: s.authenticated,
        staticMode: Boolean(s.staticMode),
      });
    } catch {
      setAuthStatus((prev) => ({ ...prev, loading: false, staticMode: true }));
    }
  };

  useEffect(() => {
    void checkStatus();
  }, []);

  const metrics = useMemo(() => computeCommunityMetrics(dataset), [dataset]);

  const handleFirstRunClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Choose a passcode of at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      await claimAdminPasscode(passcode.trim());
      setPasscode('');
      setConfirmPasscode('');
      setAuthStatus({
        loading: false,
        needsFirstRunSetup: false,
        envOverrideActive: false,
        authenticated: true,
        staticMode: false,
      });
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to complete setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      await loginAdmin(passcode.trim());
      setPasscode('');
      setAuthStatus((prev) => ({ ...prev, authenticated: true }));
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid administrator passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
  };

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dataset.participants;
    return dataset.participants.filter(
      (p) =>
        p.participantId.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.ageGroup.toLowerCase().includes(q) ||
        p.communityGroup.toLowerCase().includes(q)
    );
  }, [dataset.participants, searchQuery]);

  const handleSaveEdit = async () => {
    if (!editing) return;
    try {
      await updateAdminParticipant(editing.participantId, {
        name: editing.name,
        ageGroup: editing.ageGroup,
        communityGroup: editing.communityGroup,
      });
      await reloadDataset();
      setActionMsg(`Updated participant ${editing.participantId}.`);
      setEditing(null);
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = (type: 'participant' | 'quiz' | 'wellness', id: string, label: string) => {
    requestConfirmation({
      title: `Delete ${label}?`,
      description: `This permanently removes "${label}" (${id}) from the HealthyLife project store. This action cannot be undone.`,
      confirmLabel: 'Delete Record',
      destructive: true,
      onConfirm: async () => {
        await deleteAdminRecord(type, id);
        await reloadDataset();
        setActionMsg(`Deleted ${label} (${id}).`);
      },
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAdminSettings({
        projectName,
        institutionName,
        coordinatorName,
        googleSpreadsheetId: spreadsheetId,
      });
      await reloadDataset();
      setActionMsg('Project settings saved.');
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Could not save settings.');
    }
  };

  const handleProvisionSheet = () => {
    requestConfirmation({
      title: 'Create New 7-Tab HealthyLife Spreadsheet?',
      description:
        'Creates a new Google Sheets database containing Participants, PreSurvey, PostSurvey, QuizResults, WellnessTracker, MealPlans, and ProjectStatistics tabs.',
      confirmLabel: 'Create & Sync Sheet',
      onConfirm: async () => {
        setWorkspaceBusy(true);
        try {
          const res = await createAndSyncHealthyLifeSheet(dataset, metrics);
          setSpreadsheetId(res.spreadsheetId);
          setWorkspaceUrl(res.url);
          await updateAdminSettings({ googleSpreadsheetId: res.spreadsheetId });
          await reloadDataset();
          setActionMsg(`Created & synced 7-tab Google Sheet (${res.spreadsheetId}).`);
          addNotification('Admin Synced Google Sheets', `Spreadsheet ID ${res.spreadsheetId} is now linked.`, 'admin');
        } catch (err: unknown) {
          setActionMsg(err instanceof Error ? err.message : 'Sheet creation failed.');
        } finally {
          setWorkspaceBusy(false);
        }
      },
    });
  };

  const handleSyncExistingSheet = () => {
    if (!spreadsheetId.trim()) {
      setActionMsg('Enter a Google Spreadsheet ID first or create a new 7-tab sheet.');
      return;
    }
    requestConfirmation({
      title: 'Overwrite & Sync Connected Google Sheet?',
      description: `Updates the 7 HealthyLife tabs inside Spreadsheet ID "${spreadsheetId.trim()}" with current community records and statistics.`,
      confirmLabel: 'Confirm Sync',
      onConfirm: async () => {
        setWorkspaceBusy(true);
        try {
          const res = await syncDatasetToExistingSheet(spreadsheetId.trim(), dataset, metrics);
          setWorkspaceUrl(res.url);
          setActionMsg(`Synced ${res.syncedTabs.length} tabs successfully.`);
        } catch (err: unknown) {
          setActionMsg(err instanceof Error ? err.message : 'Sync failed.');
        } finally {
          setWorkspaceBusy(false);
        }
      },
    });
  };

  const handleGenerateExecutiveSlides = () => {
    requestConfirmation({
      title: 'Generate Executive Google Slides Project Deck?',
      description:
        'Creates a structured Google Slides deck containing overall participation, paired awareness improvement, category scores, and engagement stats.',
      confirmLabel: 'Generate Slides Deck',
      onConfirm: async () => {
        setWorkspaceBusy(true);
        try {
          const res = await createCommunityReportSlides({
            title: `${projectName} — Executive Review`,
            institution: institutionName,
            metrics,
            includeDemoNote: metrics.demoCount > 0,
          });
          setWorkspaceUrl(res.url);
          await updateAdminSettings({ googleSlideReportUrl: res.url });
          await reloadDataset();
          setActionMsg('Executive Google Slides presentation created!');
        } catch (err: unknown) {
          setActionMsg(err instanceof Error ? err.message : 'Slide generation failed.');
        } finally {
          setWorkspaceBusy(false);
        }
      },
    });
  };

  // --- AUTHENTICATION GATE (First-Run Claim or Secure Server Login) ---
  if (authStatus.loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#F5F7F5] dark:bg-[#0D1512]">
        <p className="text-sm text-neutral-500">Checking administrator session...</p>
      </div>
    );
  }

  if (authStatus.staticMode) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F5] dark:bg-[#0D1512] flex items-center justify-center px-4 py-10 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-7 md:p-9 space-y-5 shadow-xs text-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#E5F5EA] dark:bg-[#1B6B4A]/30 text-[#1B6B4A] dark:text-[#79D49A] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
            12. Protected Administration Console
          </p>
          <h1 className="font-display text-2xl font-bold">Static Hosting Mode Detected</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            HealthyLife is running on a static host (such as GitHub Pages). Surveys, quizzes, meal
            plans, wellness tracking, and dashboard charts work locally in this browser, while
            server-protected administrator login requires running the Node/Express backend (for
            example, on AI Studio or Cloud Run).
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold transition-colors"
            >
              Open Community Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('resources')}
              className="px-5 py-2.5 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-sm font-semibold hover:bg-[#F5F7F5] dark:hover:bg-[#192620] transition-colors"
            >
              View Health Resources
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!authStatus.authenticated) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F5] dark:bg-[#0D1512] flex items-center justify-center px-4 py-10 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-7 md:p-9 space-y-6 shadow-xs"
        >
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E5F5EA] dark:bg-[#1B6B4A]/30 text-[#1B6B4A] dark:text-[#79D49A] mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
              12. Protected Administration Console
            </p>
            <h1 className="font-display text-2xl font-bold">
              {authStatus.needsFirstRunSetup ? 'First-Run Admin Setup' : 'Administrator Sign In'}
            </h1>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {authStatus.needsFirstRunSetup
                ? 'Set your initial administrator passcode below. It is hashed server-side with scrypt and locks setup once claimed (or configure ADMIN_PASSCODE in server environment secrets).'
                : 'Enter your server-verified administrator passcode to manage participant records, exports, and Google Workspace settings.'}
            </p>
          </div>

          <form
            onSubmit={authStatus.needsFirstRunSetup ? handleFirstRunClaim : handleLogin}
            className="space-y-4"
          >
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                {authStatus.needsFirstRunSetup ? 'Create Administrator Passcode (8+ chars)' : 'Administrator Passcode'}
              </span>
              <input
                type="password"
                required
                minLength={authStatus.needsFirstRunSetup ? 8 : 1}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm focus:outline-none focus:border-[#1B6B4A]"
              />
            </label>

            {authStatus.needsFirstRunSetup && (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                  Confirm Passcode
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm focus:outline-none focus:border-[#1B6B4A]"
                />
              </label>
            )}

            {authError && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {authBusy
                ? 'Verifying...'
                : authStatus.needsFirstRunSetup
                  ? 'Claim Administrator Access'
                  : 'Sign In to Admin Panel'}
            </button>
          </form>

          <p className="text-[11px] text-neutral-500 text-center">
            No passwords are stored in frontend code or browser localStorage.
          </p>
        </motion.div>
      </div>
    );
  }

  // --- AUTHENTICATED ADMIN DASHBOARD WITH SIDEBAR ---
  const navItems: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'overview', label: 'Project Overview', icon: BarChart3 },
    { id: 'participants', label: 'Participants & IDs', icon: Users },
    { id: 'surveys', label: 'Surveys, Quiz & Wellness', icon: Activity },
    { id: 'workspace', label: 'Sheets, Slides & Script', icon: Database },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F5] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-8 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-white dark:bg-[#131E1A] border-b md:border-b-0 md:border-r border-[#DCE7DF] dark:border-neutral-800 p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="px-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
              <ShieldCheck className="w-4 h-4" /> Authenticated Admin
            </div>
            <h1 className="font-display text-lg font-bold mt-0.5">Project Console</h1>
          </div>

          <nav className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#1B6B4A] text-white'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex flex-col gap-2 pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => void downloadAdminCsv()}
            className="w-full py-2 px-3 rounded-xl bg-[#E5F5EA] text-[#1B6B4A] text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Full CSV
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full py-2 px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-red-600 flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Admin Viewport */}
      <div className="flex-1 p-5 md:p-8 max-w-6xl space-y-6">
        {actionMsg && (
          <div className="rounded-xl bg-[#1B6B4A] text-white px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4" /> {actionMsg}
            </span>
            <button type="button" onClick={() => setActionMsg(null)} className="underline">
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">Community Project Summary</h2>
                <p className="text-xs text-neutral-500">{dataset.settings.projectName}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void downloadAdminCsv()}
                  className="px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download CSV Report
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="md:hidden px-3 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-red-600"
                >
                  Sign Out
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-5">
                <div className="text-xs text-neutral-500">Participants</div>
                <div className="font-mono text-3xl font-bold mt-1">{metrics.totalParticipants}</div>
                <div className="text-xs text-neutral-500 mt-1">
                  Real: {metrics.realCount} · Demo: {metrics.demoCount}
                </div>
              </div>
              <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-5">
                <div className="text-xs text-neutral-500">Paired Pre/Post</div>
                <div className="font-mono text-3xl font-bold mt-1">{metrics.pairedCount}</div>
                <div className="text-xs text-neutral-500 mt-1">
                  {metrics.surveyCompletionPercent}% completion
                </div>
              </div>
              <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-5">
                <div className="text-xs text-neutral-500">Awareness Improvement</div>
                <div className="font-mono text-3xl font-bold text-[#1B6B4A] dark:text-[#79D49A] mt-1">
                  +{metrics.percentagePointImprovement} pp
                </div>
                <div className="text-xs text-neutral-500 mt-1 font-mono">
                  +{metrics.relativeImprovementPercent}% relative gain
                </div>
              </div>
              <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-5">
                <div className="text-xs text-neutral-500">Quizzes &amp; Wellness Logs</div>
                <div className="font-mono text-3xl font-bold mt-1">
                  {metrics.quizCount + metrics.wellnessLogCount}
                </div>
                <div className="text-xs text-neutral-500 mt-1">
                  {metrics.quizCount} quizzes · {metrics.wellnessLogCount} logs
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'participants' && (
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">Participant Directory</h2>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Participant ID or name..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-xs"
                />
              </div>
            </div>

            {editing && (
              <div className="p-4 rounded-2xl bg-[#E5F5EA]/60 dark:bg-[#1B6B4A]/20 border border-[#55B77A]/50 grid sm:grid-cols-4 gap-3 items-end">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Name ({editing.participantId})</span>
                  <input
                    type="text"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131E1A] border border-[#DCE7DF] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Age Group</span>
                  <select
                    value={editing.ageGroup}
                    onChange={(e) => setEditing({ ...editing, ageGroup: e.target.value as AgeGroup })}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131E1A] border border-[#DCE7DF] text-xs"
                  >
                    {AGE_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Community Group</span>
                  <input
                    type="text"
                    value={editing.communityGroup}
                    onChange={(e) => setEditing({ ...editing, communityGroup: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131E1A] border border-[#DCE7DF] text-xs"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveEdit()}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#1B6B4A] text-white text-xs font-semibold"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="py-2 px-3 rounded-lg border border-neutral-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-neutral-500 border-b border-neutral-100 dark:border-neutral-800">
                    <th className="pb-2.5 pr-3">Participant ID</th>
                    <th className="pb-2.5 px-2">Name</th>
                    <th className="pb-2.5 px-2">Age Group</th>
                    <th className="pb-2.5 px-2">Group</th>
                    <th className="pb-2.5 px-2">Source</th>
                    <th className="pb-2.5 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                  {filteredParticipants.map((p) => (
                    <tr key={p.participantId}>
                      <td className="py-2.5 pr-3 font-mono text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                        {p.participantId}
                      </td>
                      <td className="py-2.5 px-2 font-medium">{p.name}</td>
                      <td className="py-2.5 px-2 text-xs">{p.ageGroup}</td>
                      <td className="py-2.5 px-2 text-xs text-neutral-500">{p.communityGroup}</td>
                      <td className="py-2.5 px-2 text-xs text-neutral-500">
                        {p.isDemo ? 'Demo' : 'Real'}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(p)}
                            aria-label={`Edit ${p.name}`}
                            className="p-1.5 rounded-lg hover:bg-[#E5F5EA] text-[#1B6B4A]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('participant', p.participantId, p.name)}
                            aria-label={`Delete ${p.name}`}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'surveys' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
              <h2 className="font-display text-lg font-bold mb-3">Quiz Results Management</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-neutral-500 border-b border-neutral-100 dark:border-neutral-800">
                      <th className="pb-2">Learner</th>
                      <th className="pb-2">Category</th>
                      <th className="pb-2 text-right">Score</th>
                      <th className="pb-2">Badge</th>
                      <th className="pb-2 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                    {dataset.quizResults.map((q) => (
                      <tr key={q.id}>
                        <td className="py-2.5 font-medium">{q.participantName}</td>
                        <td className="py-2.5 text-xs">{q.category}</td>
                        <td className="py-2.5 text-right font-mono">{q.percent}%</td>
                        <td className="py-2.5 text-xs text-neutral-500">{q.badge}</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('quiz', q.id, `${q.participantName}'s quiz`)}
                            aria-label={`Delete quiz ${q.id}`}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
              <h2 className="font-display text-lg font-bold mb-3">Wellness Tracker Entries</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-neutral-500 border-b border-neutral-100 dark:border-neutral-800">
                      <th className="pb-2">Date</th>
                      <th className="pb-2 text-right">Water</th>
                      <th className="pb-2 text-right">Exercise</th>
                      <th className="pb-2 text-right">Yoga</th>
                      <th className="pb-2 text-right">Sleep</th>
                      <th className="pb-2 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                    {dataset.wellnessLogs.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 font-mono text-xs">{w.date}</td>
                        <td className="py-2.5 text-right font-mono">{w.waterGlasses} gl</td>
                        <td className="py-2.5 text-right font-mono">{w.exerciseMinutes}m</td>
                        <td className="py-2.5 text-right font-mono">{w.yogaMinutes}m</td>
                        <td className="py-2.5 text-right font-mono">{w.sleepHours}h</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('wellness', w.id, `Wellness log ${w.date}`)}
                            aria-label={`Delete wellness log ${w.date}`}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'workspace' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    Google Sheets (7 Tabs) &amp; Google Slides Reporting
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Sign in with Google to provision the 7-tab HealthyLife database directly or export a live Slides deck.
                  </p>
                </div>
                {!workspaceConnected && (
                  <GoogleSignInButton
                    onClick={() => void connectWorkspace()}
                    loading={workspaceLoading}
                  />
                )}
              </div>

              {workspaceConnected && (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={spreadsheetId}
                      onChange={(e) => setSpreadsheetId(e.target.value)}
                      placeholder="Existing Google Spreadsheet ID (optional)"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleSyncExistingSheet}
                      disabled={workspaceBusy}
                      className="px-4 py-2.5 rounded-xl bg-[#E5F5EA] text-[#1B6B4A] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> Sync Existing Sheet
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleProvisionSheet}
                      disabled={workspaceBusy}
                      className="px-4 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold flex items-center gap-2"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> Create New 7-Tab HealthyLife Sheet
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateExecutiveSlides}
                      disabled={workspaceBusy}
                      className="px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold flex items-center gap-2"
                    >
                      <Presentation className="w-4 h-4" /> Generate Executive Google Slides Deck
                    </button>
                  </div>
                </div>
              )}

              {workspaceUrl && (
                <a
                  href={workspaceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] underline"
                >
                  Open Created Google Workspace Document <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-3">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#1B6B4A]" /> Google Apps Script Backend &amp; Deployment
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                Server Apps Script Webhook Status:{' '}
                <strong className="text-[#1B6B4A] dark:text-[#79D49A]">
                  {dataset.settings.appsScriptConfigured
                    ? 'Connected via GOOGLE_APPS_SCRIPT_URL'
                    : 'Not set in environment (Direct Workspace API + Local Store active)'}
                </strong>
              </p>
              <pre className="p-4 rounded-2xl bg-[#0E1914] text-[#D8F3E1] font-mono text-xs overflow-x-auto leading-relaxed">
                {APPS_SCRIPT_SNIPPET}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-4 max-w-2xl"
          >
            <h2 className="font-display text-xl font-bold">Website &amp; Project Settings</h2>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-neutral-500">Project Title</span>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-neutral-500">Institution / Community Organization</span>
              <input
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-neutral-500">Coordinator Display Name</span>
              <input
                type="text"
                value={coordinatorName}
                onChange={(e) => setCoordinatorName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm"
              />
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold"
            >
              Save Project Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
