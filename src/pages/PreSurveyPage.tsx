import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCopy,
  Printer,
  Send,
} from 'lucide-react';
import { PRE_SURVEY_QUESTIONS, SURVEY_CATEGORY_META } from '../data/questions';
import type { AgeGroup, CategoryScoreMap } from '../types/healthylife';
import { generateParticipantId, scoreSurvey } from '../utils/analytics';
import { submitPreSurvey } from '../services/api';
import { useApp } from '../context/AppContext';

const AGE_GROUPS: AgeGroup[] = [
  'Under 18',
  '18-25 (Student)',
  '26-45 (Adult)',
  '46-60 (Adult)',
  '60+ (Senior)',
];

export function PreSurveyPage() {
  const { dataset, reloadDataset, navigate, setLastParticipantId, addNotification } = useApp();
  const [stage, setStage] = useState<'intro' | 'questions' | 'done'>('intro');

  const existingIds = useMemo(
    () => dataset.participants.map((p) => p.participantId),
    [dataset.participants]
  );

  const [participantId, setParticipantId] = useState<string>(() => generateParticipantId([]));
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18-25 (Student)');
  const [communityGroup, setCommunityGroup] = useState('Community Program');
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() =>
    Array(PRE_SURVEY_QUESTIONS.length).fill(-1)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{
    scorePercent: number;
    correctCount: number;
    total: number;
    categoryScores: CategoryScoreMap;
  } | null>(null);

  const currentQuestion = PRE_SURVEY_QUESTIONS[qIndex];
  const answeredCount = answers.filter((a) => a >= 0).length;
  const progressPct = Math.round((answeredCount / PRE_SURVEY_QUESTIONS.length) * 100);

  const startSurvey = () => {
    const freshId = generateParticipantId(existingIds);
    setParticipantId(freshId);
    setError(null);
    setStage('questions');
  };

  const selectOption = (optIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[qIndex] = optIndex;
      return next;
    });
    setError(null);
  };

  const handleSubmit = async () => {
    if (answers.some((a) => a < 0)) {
      const missingIdx = answers.findIndex((a) => a < 0);
      setQIndex(missingIdx);
      setError(`Please answer Question ${missingIdx + 1} before submitting.`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const scored = scoreSurvey(PRE_SURVEY_QUESTIONS, answers);
      await submitPreSurvey({
        participantId,
        name: name.trim() || 'Community Participant',
        ageGroup,
        communityGroup: communityGroup.trim() || 'Community Program',
        answers,
        scorePercent: scored.scorePercent,
        categoryScores: scored.categoryScores,
      });
      setResult(scored);
      setLastParticipantId(participantId);
      await reloadDataset();
      addNotification(
        'Pre-Program Survey Recorded',
        `Participant ${participantId} scored ${scored.scorePercent}% baseline awareness.`,
        'post-survey'
      );
      setStage('done');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit survey right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(participantId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - progressPct / 100);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F5] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-3xl">
        {stage === 'intro' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-10 space-y-6 shadow-xs"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                05. Baseline Awareness Assessment · 18 Questions · 6 Pillars
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
                Pre-Program Health Awareness Survey
              </h1>
              <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Complete this short baseline survey before exploring the awareness program. You will receive a unique{' '}
                <strong>Participant ID</strong> to reuse during your Post-Program Survey for accurate before-and-after impact measurement.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                  Participant Name (Optional)
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Kavya Sharma or leave blank"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm focus:outline-none focus:border-[#1B6B4A]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                  Age Group (Required)
                </span>
                <select
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm focus:outline-none focus:border-[#1B6B4A]"
                >
                  {AGE_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                  Community / School / Group (Optional)
                </span>
                <input
                  type="text"
                  value={communityGroup}
                  onChange={(e) => setCommunityGroup(e.target.value)}
                  placeholder="e.g., College Batch A, Neighborhood Families, Senior Club"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm focus:outline-none focus:border-[#1B6B4A]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-xs text-neutral-500">
                Only minimal demographic details are collected for community impact reporting.
              </span>
              <button
                type="button"
                onClick={startSurvey}
                className="px-6 py-3 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                <span>Generate Participant ID &amp; Begin</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {stage === 'questions' && (
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-9 space-y-6 shadow-xs">
            {/* Assessment Top Header with Circular Progress Ring */}
            <div className="flex items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
              <div>
                <div className="font-mono text-xs text-[#1B6B4A] dark:text-[#79D49A]">
                  Participant ID: {participantId} · {SURVEY_CATEGORY_META[currentQuestion.category].label}
                </div>
                <div className="text-sm font-semibold mt-0.5">
                  Question {qIndex + 1} of {PRE_SURVEY_QUESTIONS.length}
                </div>
              </div>

              <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r={ringRadius} fill="none" stroke="#E5F5EA" strokeWidth="5" />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#1B6B4A"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute font-mono text-xs font-bold">{progressPct}%</span>
              </div>
            </div>

            {/* Sliding Question Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 26 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -26 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 min-h-[280px]"
              >
                <h2 className="font-display text-xl md:text-2xl font-bold leading-snug">
                  {currentQuestion.question}
                </h2>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const selected = answers[qIndex] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => selectOption(idx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-3.5 ${
                          selected
                            ? 'bg-[#E5F5EA] dark:bg-[#1B6B4A]/35 border-[#1B6B4A] text-[#144B34] dark:text-white font-medium'
                            : 'bg-[#F9FBF9] dark:bg-[#17241F] border-[#DCE7DF] dark:border-neutral-800 hover:border-[#55B77A]'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[#1B6B4A] text-white'
                              : 'bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm md:text-base">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">{error}</p>
            )}

            {/* Previous / Next / Submit Controls */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                disabled={qIndex === 0}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-sm font-medium disabled:opacity-40 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>

              <div className="hidden sm:flex items-center gap-1">
                {PRE_SURVEY_QUESTIONS.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`Jump to question ${idx + 1}`}
                    onClick={() => setQIndex(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      idx === qIndex
                        ? 'bg-[#1B6B4A]'
                        : answers[idx] >= 0
                          ? 'bg-[#55B77A]'
                          : 'bg-neutral-300 dark:bg-neutral-700'
                    }`}
                  />
                ))}
              </div>

              {qIndex < PRE_SURVEY_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setQIndex((i) => i + 1)}
                  className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-1.5"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Saving...' : 'Submit Pre-Survey'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {stage === 'done' && result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-10 space-y-6 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-[#E5F5EA] text-[#1B6B4A] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-bold">Pre-Program Survey Saved!</h1>
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                Keep your unique Participant ID below—you will enter it in the Post-Program Survey to measure your awareness growth.
              </p>
            </div>

            <div className="max-w-md mx-auto rounded-2xl bg-[#E5F5EA] dark:bg-[#1B6B4A]/30 border border-[#55B77A]/50 p-5 space-y-2">
              <div className="text-xs font-semibold text-[#1B6B4A] dark:text-[#AEE8C3]">
                Your Unique Participant ID
              </div>
              <div className="font-mono text-2xl md:text-3xl font-bold tracking-wider text-[#144B34] dark:text-white">
                {participantId}
              </div>
              <button
                type="button"
                onClick={() => void copyId()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A] hover:underline"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                {copied ? 'Copied to clipboard!' : 'Copy Participant ID'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left pt-2">
              <div className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620] col-span-2 sm:col-span-3 flex items-center justify-between">
                <span className="text-sm font-medium">Overall Baseline Awareness Score</span>
                <span className="font-mono text-2xl font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                  {result.scorePercent}% ({result.correctCount}/{result.total})
                </span>
              </div>
              {(Object.keys(result.categoryScores) as Array<keyof CategoryScoreMap>).map((cat) => (
                <div key={cat} className="p-3.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620]">
                  <div className="text-xs text-neutral-500">{SURVEY_CATEGORY_META[cat].short}</div>
                  <div className="font-mono text-lg font-bold mt-0.5">{result.categoryScores[cat]}%</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-sm font-semibold flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Print ID Slip
              </button>
              <button
                type="button"
                onClick={() => navigate('nutrition')}
                className="px-4 py-2.5 rounded-xl bg-[#E5F5EA] text-[#1B6B4A] text-sm font-semibold"
              >
                Explore Nutrition Program
              </button>
              <button
                type="button"
                onClick={() => navigate('post-survey')}
                className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-1.5"
              >
                Proceed to Post-Survey <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
