import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Presentation,
  Printer,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { buildCsv, computeCommunityMetrics } from '../utils/analytics';
import {
  createAndSyncHealthyLifeSheet,
  createCommunityReportSlides,
} from '../services/googleWorkspace';
import { useApp } from '../context/AppContext';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import type { AgeGroup } from '../types/healthylife';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const AGE_FILTERS: Array<'All' | AgeGroup> = [
  'All',
  'Under 18',
  '18-25 (Student)',
  '26-45 (Adult)',
  '46-60 (Adult)',
  '60+ (Senior)',
];

export function CommunityDashboardPage() {
  const {
    dataset,
    loadingData,
    reloadDataset,
    workspaceConnected,
    workspaceLoading,
    connectWorkspace,
    requestConfirmation,
    addNotification,
  } = useApp();

  const [sourceFilter, setSourceFilter] = useState<'all' | 'real'>('all');
  const [ageFilter, setAgeFilter] = useState<'All' | AgeGroup>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [slidesBusy, setSlidesBusy] = useState(false);
  const [slidesLink, setSlidesLink] = useState<string | null>(null);
  const [sheetsBusy, setSheetsBusy] = useState(false);
  const [sheetsLink, setSheetsLink] = useState<string | null>(null);
  const [workspaceStatusMsg, setWorkspaceStatusMsg] = useState<string | null>(null);

  const filteredData = useMemo(() => {
    const matchesDate = (iso: string) => {
      const day = iso.slice(0, 10);
      if (dateFrom && day < dateFrom) return false;
      if (dateTo && day > dateTo) return false;
      return true;
    };

    const participants = dataset.participants.filter((p) => {
      if (sourceFilter === 'real' && p.isDemo) return false;
      if (ageFilter !== 'All' && p.ageGroup !== ageFilter) return false;
      return matchesDate(p.registeredAt);
    });

    const allowedIds = new Set(participants.map((p) => p.participantId.toUpperCase()));

    const preSurveys = dataset.preSurveys.filter((s) => {
      if (sourceFilter === 'real' && s.isDemo) return false;
      if (ageFilter !== 'All' && s.ageGroup !== ageFilter) return false;
      return matchesDate(s.submittedAt);
    });

    const postSurveys = dataset.postSurveys.filter((s) => {
      if (sourceFilter === 'real' && s.isDemo) return false;
      if (ageFilter !== 'All' && !allowedIds.has(s.participantId.toUpperCase())) return false;
      return matchesDate(s.submittedAt);
    });

    const quizResults = dataset.quizResults.filter((q) => {
      if (sourceFilter === 'real' && q.isDemo) return false;
      return matchesDate(q.submittedAt);
    });

    const wellnessLogs = dataset.wellnessLogs.filter((w) => {
      if (sourceFilter === 'real' && w.isDemo) return false;
      return matchesDate(w.date);
    });

    return { participants, preSurveys, postSurveys, quizResults, wellnessLogs };
  }, [dataset, sourceFilter, ageFilter, dateFrom, dateTo]);

  const metrics = useMemo(() => computeCommunityMetrics(filteredData), [filteredData]);

  // Chart 1: Pre vs Post Paired Average Comparison
  const preVsPostData = useMemo(
    () => ({
      labels: ['Pre-Program Average', 'Post-Program Average'],
      datasets: [
        {
          label: 'Paired Awareness Score (%)',
          data: [metrics.avgPreScore, metrics.avgPostScore],
          backgroundColor: ['#94A3B8', '#1B6B4A'],
          borderRadius: 10,
          barThickness: 56,
        },
      ],
    }),
    [metrics.avgPreScore, metrics.avgPostScore]
  );

  // Chart 2: Category Breakdown (Nutrition, Food Habits, Yoga, Exercise, Hygiene, Lifestyle)
  const categoryData = useMemo(
    () => ({
      labels: ['Nutrition', 'Food Habits', 'Yoga', 'Exercise', 'Hygiene', 'Lifestyle'],
      datasets: [
        {
          label: 'Pre-Program (%)',
          data: [
            metrics.categoryPreAvg.nutrition,
            metrics.categoryPreAvg.foodHabits,
            metrics.categoryPreAvg.yoga,
            metrics.categoryPreAvg.exercise,
            metrics.categoryPreAvg.hygiene,
            metrics.categoryPreAvg.lifestyle,
          ],
          backgroundColor: '#A7C4B5',
          borderRadius: 6,
        },
        {
          label: 'Post-Program (%)',
          data: [
            metrics.categoryPostAvg.nutrition,
            metrics.categoryPostAvg.foodHabits,
            metrics.categoryPostAvg.yoga,
            metrics.categoryPostAvg.exercise,
            metrics.categoryPostAvg.hygiene,
            metrics.categoryPostAvg.lifestyle,
          ],
          backgroundColor: '#1B6B4A',
          borderRadius: 6,
        },
      ],
    }),
    [metrics.categoryPreAvg, metrics.categoryPostAvg]
  );

  // Chart 3: Age Group Participation Doughnut
  const ageGroupData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredData.participants.forEach((p) => {
      counts.set(p.ageGroup, (counts.get(p.ageGroup) || 0) + 1);
    });
    const labels = Array.from(counts.keys());
    const values = Array.from(counts.values());
    return {
      labels: labels.length ? labels : ['No Participants'],
      datasets: [
        {
          data: values.length ? values : [1],
          backgroundColor: ['#1B6B4A', '#55B77A', '#0284C7', '#D97706', '#6366F1'],
          borderWidth: 0,
        },
      ],
    };
  }, [filteredData.participants]);

  // Chart 4: Quiz Performance by Category
  const quizChartData = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    filteredData.quizResults.forEach((q) => {
      const cur = map.get(q.category) || { sum: 0, count: 0 };
      cur.sum += q.percent;
      cur.count += 1;
      map.set(q.category, cur);
    });
    const labels = Array.from(map.keys());
    const values = labels.map((l) => Math.round((map.get(l)!.sum / map.get(l)!.count) * 10) / 10);
    return {
      labels: labels.length ? labels : ['No Quizzes Yet'],
      datasets: [
        {
          label: 'Average Quiz Score (%)',
          data: values.length ? values : [0],
          backgroundColor: '#55B77A',
          borderRadius: 8,
        },
      ],
    };
  }, [filteredData.quizResults]);

  // Chart 5: Habit Adoption & Survey Completion
  const adoptionData = useMemo(
    () => ({
      labels: ['Paired Survey Completion', 'Healthy Habit Adoption', 'Quiz Avg Score'],
      datasets: [
        {
          label: 'Community Percentage (%)',
          data: [
            metrics.surveyCompletionPercent,
            metrics.habitAdoptionPercent,
            metrics.avgQuizPercent,
          ],
          backgroundColor: ['#1B6B4A', '#55B77A', '#0E7490'],
          borderRadius: 8,
        },
      ],
    }),
    [metrics.surveyCompletionPercent, metrics.habitAdoptionPercent, metrics.avgQuizPercent]
  );

  const handleExportCsv = () => {
    const headers = [
      'Participant ID',
      'Name',
      'Age Group',
      'Data Source',
      'Pre Score (%)',
      'Post Score (%)',
      'Percentage-Point Gain',
      'Relative Improvement (%)',
      'Healthy Habits Adopted',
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
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthylife-impact-${sourceFilter}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCreateSlidesReport = () => {
    requestConfirmation({
      title: 'Export Community Report to Google Slides?',
      description: `This will create a new 4-slide Google Slides presentation in your connected Google account summarizing ${metrics.pairedCount} paired survey records (+${metrics.percentagePointImprovement} percentage points / +${metrics.relativeImprovementPercent}% relative improvement).`,
      confirmLabel: 'Create Google Slides Deck',
      onConfirm: async () => {
        setSlidesBusy(true);
        setWorkspaceStatusMsg(null);
        try {
          const res = await createCommunityReportSlides({
            title: `HealthyLife Community Impact Report (${new Date().toISOString().slice(0, 10)})`,
            institution: dataset.settings.institutionName || 'HealthyLife Community Project',
            metrics,
            includeDemoNote: sourceFilter === 'all' && metrics.demoCount > 0,
          });
          setSlidesLink(res.url);
          setWorkspaceStatusMsg(`Created ${res.slideCount}-slide Google Slides report successfully!`);
          addNotification('Google Slides Report Created', 'Your community impact presentation is ready in Google Slides.', 'dashboard');
        } catch (err: unknown) {
          setWorkspaceStatusMsg(err instanceof Error ? err.message : 'Unable to create Google Slides report.');
        } finally {
          setSlidesBusy(false);
        }
      },
    });
  };

  const handleCreateGoogleSheet = () => {
    requestConfirmation({
      title: 'Create & Sync 7-Tab HealthyLife Google Sheet?',
      description:
        'This will create a new Google Spreadsheet with all 7 HealthyLife tabs (Participants, PreSurvey, PostSurvey, QuizResults, WellnessTracker, MealPlans, ProjectStatistics) and populate it with the current records.',
      confirmLabel: 'Create & Sync Google Sheet',
      onConfirm: async () => {
        setSheetsBusy(true);
        setWorkspaceStatusMsg(null);
        try {
          const res = await createAndSyncHealthyLifeSheet(dataset, metrics);
          setSheetsLink(res.url);
          setWorkspaceStatusMsg(`Synced all 7 tabs to Google Sheets (${res.spreadsheetId}).`);
          addNotification('Google Sheets Synced', 'All 7 HealthyLife database tabs were exported to Google Sheets.', 'dashboard');
        } catch (err: unknown) {
          setWorkspaceStatusMsg(err instanceof Error ? err.message : 'Unable to sync Google Sheet.');
        } finally {
          setSheetsBusy(false);
        }
      },
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F5] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 px-4 md:px-10 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Leafit-Inspired Analytics Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
              10. Community Impact Analytics &amp; Project Reporting
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">
              Community Health Dashboard
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
              Tracks baseline vs. post-program awareness scores, strictly excluding incomplete survey pairs from paired improvement calculations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => void reloadDataset()}
              className="px-3.5 py-2 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 bg-white dark:bg-[#131E1A] text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 bg-white dark:bg-[#131E1A] text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print Report
            </button>
          </div>
        </div>

        {/* Transparent Data Provenance Banner (Real vs. Demonstration Data) */}
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Data Transparency Notice:</strong>{' '}
              {sourceFilter === 'all' ? (
                <>
                  Showing <strong>{metrics.realCount}</strong> real community participant(s) and{' '}
                  <strong>{metrics.demoCount}</strong> clearly labeled <em>Demonstration</em> record(s).{' '}
                  {metrics.incompletePreOnlyCount} incomplete pre-only survey(s) are automatically excluded from paired improvement averages.
                </>
              ) : (
                <>
                  Filtered to <strong>Real Community Submissions Only</strong> ({metrics.realCount} participant(s)). Submit Pre and Post surveys to populate live real-world impact metrics.
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white dark:bg-[#131E1A] p-1 rounded-xl border border-amber-200 dark:border-neutral-700 shrink-0 no-print">
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                sourceFilter === 'all' ? 'bg-[#1B6B4A] text-white' : 'text-neutral-600 dark:text-neutral-300'
              }`}
            >
              All (+ Demo)
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter('real')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                sourceFilter === 'real' ? 'bg-[#1B6B4A] text-white' : 'text-neutral-600 dark:text-neutral-300'
              }`}
            >
              Real Only ({dataset.participants.filter((p) => !p.isDemo).length})
            </button>
          </div>
        </div>

        {/* Google Slides & Google Sheets Live Workspace Action Strip */}
        <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold">
              Google Slides &amp; Google Sheets Project Integration
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300">
              Generate a ready-to-present Google Slides project deck or sync all 7 HealthyLife database tabs directly to Google Sheets.
            </p>
            {workspaceStatusMsg && (
              <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A] pt-1">
                {workspaceStatusMsg}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              {slidesLink && (
                <a
                  href={slidesLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#1B6B4A] underline inline-flex items-center gap-1"
                >
                  Open Created Google Slides Deck <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {sheetsLink && (
                <a
                  href={sheetsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#0284C7] underline inline-flex items-center gap-1"
                >
                  Open Synced Google Sheet <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!workspaceConnected ? (
              <GoogleSignInButton
                onClick={() => void connectWorkspace()}
                loading={workspaceLoading}
                label="Sign in with Google"
              />
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCreateSlidesReport}
                  disabled={slidesBusy}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center gap-2"
                >
                  <Presentation className="w-4 h-4" />
                  <span>{slidesBusy ? 'Creating Deck...' : 'Export to Google Slides'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCreateGoogleSheet}
                  disabled={sheetsBusy}
                  className="px-4 py-2.5 rounded-xl bg-[#E5F5EA] hover:bg-[#D5EEDD] text-[#1B6B4A] text-xs font-semibold flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>{sheetsBusy ? 'Syncing Sheet...' : 'Sync 7 Tabs to Google Sheets'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Filters Row (Age Group + Date Range) */}
        <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4 flex flex-wrap items-center gap-4 no-print">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-neutral-500">Age Group:</span>
            <select
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value as 'All' | AgeGroup)}
              className="px-3 py-1.5 rounded-lg bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-xs"
            >
              {AGE_FILTERS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-neutral-500">From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-xs font-mono"
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-neutral-500">To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-xs font-mono"
            />
          </label>
          {(ageFilter !== 'All' || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => {
                setAgeFilter('All');
                setDateFrom('');
                setDateTo('');
              }}
              className="text-xs font-semibold text-[#1B6B4A] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Primary KPI Metrics Grid (with Explicit Percentage-Point AND Relative Improvement) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5">
            <div className="text-xs text-neutral-500">Registered Participants</div>
            <div className="font-mono text-3xl font-bold mt-1">{metrics.totalParticipants}</div>
            <div className="text-xs text-neutral-500 mt-1">
              Pre: {metrics.totalPreSurveys} · Post: {metrics.totalPostSurveys}
            </div>
          </div>

          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5">
            <div className="text-xs text-neutral-500">Paired Survey Completion</div>
            <div className="font-mono text-3xl font-bold mt-1">{metrics.surveyCompletionPercent}%</div>
            <div className="text-xs text-neutral-500 mt-1">
              {metrics.pairedCount} matched pairs ({metrics.incompletePreOnlyCount} pre-only)
            </div>
          </div>

          <div className="bg-[#1B6B4A] text-white rounded-3xl p-5">
            <div className="text-xs text-[#E5F5EA]/85 flex items-center justify-between">
              <span>Percentage-Point Gain</span>
              <TrendingUp className="w-4 h-4 text-[#AEE8C3]" />
            </div>
            <div className="font-mono text-3xl font-bold mt-1">
              {metrics.percentagePointImprovement >= 0
                ? `+${metrics.percentagePointImprovement}`
                : metrics.percentagePointImprovement}{' '}
              pp
            </div>
            <div className="text-xs text-[#E5F5EA]/90 mt-1 font-mono">
              Post ({metrics.avgPostScore}%) − Pre ({metrics.avgPreScore}%)
            </div>
          </div>

          <div className="bg-[#E5F5EA] dark:bg-[#1B6B4A]/30 rounded-3xl border border-[#55B77A]/40 p-5">
            <div className="text-xs text-[#1B6B4A] dark:text-[#AEE8C3]">Relative Improvement</div>
            <div className="font-mono text-3xl font-bold text-[#1B6B4A] dark:text-white mt-1">
              {metrics.relativeImprovementPercent >= 0
                ? `+${metrics.relativeImprovementPercent}%`
                : `${metrics.relativeImprovementPercent}%`}
            </div>
            <div className="text-xs text-[#164E37] dark:text-[#C6DFCF] mt-1 font-mono">
              ((Post − Pre) / Pre) × 100
            </div>
          </div>
        </div>

        {/* Secondary Engagement Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4">
            <div className="text-xs text-neutral-500">Avg Pre-Program Score</div>
            <div className="font-mono text-2xl font-bold mt-0.5">{metrics.avgPreScore}%</div>
          </div>
          <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4">
            <div className="text-xs text-neutral-500">Avg Post-Program Score</div>
            <div className="font-mono text-2xl font-bold text-[#1B6B4A] dark:text-[#79D49A] mt-0.5">
              {metrics.avgPostScore}%
            </div>
          </div>
          <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4">
            <div className="text-xs text-neutral-500">Healthy Habit Adoption</div>
            <div className="font-mono text-2xl font-bold text-[#1B6B4A] dark:text-[#79D49A] mt-0.5">
              {metrics.habitAdoptionPercent}%
            </div>
          </div>
          <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4">
            <div className="text-xs text-neutral-500">Quiz Participation</div>
            <div className="font-mono text-2xl font-bold mt-0.5">
              {metrics.quizCount} <span className="text-sm font-normal text-neutral-500">({metrics.avgQuizPercent}% avg)</span>
            </div>
          </div>
        </div>

        {/* Interactive Chart.js Analytics Grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
            <h2 className="font-display text-lg font-bold mb-1">Pre vs. Post Awareness Score</h2>
            <p className="text-xs text-neutral-500 mb-4">Matched paired participants only</p>
            <div className="h-64">
              <Bar
                data={preVsPostData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, max: 100 } },
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
            <h2 className="font-display text-lg font-bold mb-1">
              6-Pillar Awareness Growth (Nutrition, Yoga, Hygiene, Lifestyle)
            </h2>
            <p className="text-xs text-neutral-500 mb-4">Category averages before and after program</p>
            <div className="h-64">
              <Bar
                data={categoryData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom' } },
                  scales: { y: { beginAtZero: true, max: 100 } },
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
            <h2 className="font-display text-lg font-bold mb-1">Participant Age Distribution</h2>
            <p className="text-xs text-neutral-500 mb-4">Students, families, adults &amp; seniors</p>
            <div className="h-60">
              <Doughnut
                data={ageGroupData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
            <h2 className="font-display text-lg font-bold mb-1">Health Quiz Performance</h2>
            <p className="text-xs text-neutral-500 mb-4">Average accuracy by quiz category</p>
            <div className="h-60">
              <Bar
                data={quizChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, max: 100 } },
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
            <h2 className="font-display text-lg font-bold mb-1">Adoption &amp; Completion Rates</h2>
            <p className="text-xs text-neutral-500 mb-4">Program follow-through metrics</p>
            <div className="h-60">
              <Bar
                data={adoptionData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, max: 100 } },
                }}
              />
            </div>
          </div>
        </div>

        {/* Paired Participant Comparison Table */}
        <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold">Paired Pre- &amp; Post-Survey Records</h2>
              <p className="text-xs text-neutral-500">
                Individual improvement records verified by matching Participant ID
              </p>
            </div>
            <span className="font-mono text-xs text-neutral-500">{metrics.pairedRecords.length} rows</span>
          </div>

          {metrics.pairedRecords.length === 0 ? (
            <p className="text-sm text-neutral-500 py-6 text-center">
              No paired survey records match the current filter. Complete both Pre-Survey and Post-Survey with the same Participant ID to see real paired gains here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-neutral-500 border-b border-neutral-100 dark:border-neutral-800">
                    <th className="pb-2.5 pr-3">Participant ID</th>
                    <th className="pb-2.5 px-2">Name</th>
                    <th className="pb-2.5 px-2">Age Group</th>
                    <th className="pb-2.5 px-2">Source</th>
                    <th className="pb-2.5 px-2 text-right">Pre %</th>
                    <th className="pb-2.5 px-2 text-right">Post %</th>
                    <th className="pb-2.5 px-2 text-right">PP Gain</th>
                    <th className="pb-2.5 pl-2 text-right">Relative %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                  {metrics.pairedRecords.map((row) => (
                    <tr key={row.participantId}>
                      <td className="py-2.5 pr-3 font-mono text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                        {row.participantId}
                      </td>
                      <td className="py-2.5 px-2 font-medium">{row.name}</td>
                      <td className="py-2.5 px-2 text-xs text-neutral-600 dark:text-neutral-300">
                        {row.ageGroup}
                      </td>
                      <td className="py-2.5 px-2 text-xs text-neutral-500">
                        {row.isDemo ? 'Demonstration' : 'Real Submission'}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono">{row.preScore}%</td>
                      <td className="py-2.5 px-2 text-right font-mono font-semibold">{row.postScore}%</td>
                      <td className="py-2.5 px-2 text-right font-mono font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                        +{row.percentagePointGain} pp
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono text-xs">
                        +{row.relativeImprovementPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
