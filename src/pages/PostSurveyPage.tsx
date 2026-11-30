import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Printer,
  Send,
  TrendingUp,
} from 'lucide-react';
import {
  HABIT_ADOPTION_QUESTIONS,
  POST_SURVEY_QUESTIONS,
  SURVEY_CATEGORY_META,
} from '../data/questions';
import type { CategoryScoreMap, PreSurveyRecord } from '../types/healthylife';
import {
  calculatePercentagePointImprovement,
  calculateRelativeImprovement,
  computeCommunityMetrics,
  scoreSurvey,
} from '../utils/analytics';
import { submitPostSurvey } from '../services/api';
import { useApp } from '../context/AppContext';

export function PostSurveyPage() {
  const { dataset, reloadDataset, navigate, lastParticipantId, addNotification } = useApp();
  const [stage, setStage] = useState<'verify' | 'questions' | 'results'>('verify');
  const [pidInput, setPidInput] = useState(lastParticipantId || '');
  const [matchedPre, setMatchedPre] = useState<PreSurveyRecord | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const totalSteps = POST_SURVEY_QUESTIONS.length + HABIT_ADOPTION_QUESTIONS.length;
  const [stepIdx, setStepIdx] = useState(0);
  const [knowledgeAnswers, setKnowledgeAnswers] = useState<number[]>(() =>
    Array(POST_SURVEY_QUESTIONS.length).fill(-1)
  );
  const [habitAnswers, setHabitAnswers] = useState<number[]>(() =>
    Array(HABIT_ADOPTION_QUESTIONS.length).fill(-1)
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [postResult, setPostResult] = useState<{
    scorePercent: number;
    categoryScores: CategoryScoreMap;
    adoptedHealthyHabits: boolean;
  } | null>(null);

  const communityMetrics = useMemo(() => computeCommunityMetrics(dataset), [dataset]);

  const unpairedDemoOrRealIds = useMemo(() => {
    const postSet = new Set(dataset.postSurveys.map((p) => p.participantId.toUpperCase()));
    return dataset.preSurveys.filter((p) => !postSet.has(p.participantId.toUpperCase())).slice(0, 4);
  }, [dataset.preSurveys, dataset.postSurveys]);

  const handleVerify = () => {
    const clean = pidInput.trim().toUpperCase();
    if (!clean) {
      setVerifyError('Please enter your Participant ID from the Pre-Program Survey.');
      return;
    }
    const found = dataset.preSurveys.find((p) => p.participantId.toUpperCase() === clean);
    if (!found) {
      setVerifyError('No matching Pre-Program Survey found for this Participant ID.');
      return;
    }
    setMatchedPre(found);
    setVerifyError(null);
    setStage('questions');
  };

  const isHabitStep = stepIdx >= POST_SURVEY_QUESTIONS.length;
  const habitIdx = stepIdx - POST_SURVEY_QUESTIONS.length;

  const handleSelectOption = (optIdx: number) => {
    if (!isHabitStep) {
      setKnowledgeAnswers((prev) => {
        const next = [...prev];
        next[stepIdx] = optIdx;
        return next;
      });
    } else {
      setHabitAnswers((prev) => {
        const next = [...prev];
        next[habitIdx] = optIdx;
        return next;
      });
    }
    setSubmitError(null);
  };

  const handleSubmit = async () => {
    if (!matchedPre) return;
    if (knowledgeAnswers.some((a) => a < 0)) {
      const idx = knowledgeAnswers.findIndex((a) => a < 0);
      setStepIdx(idx);
      setSubmitError(`Please answer Question ${idx + 1} before submitting.`);
      return;
    }
    if (habitAnswers.some((a) => a < 0)) {
      const idx = habitAnswers.findIndex((a) => a < 0);
      setStepIdx(POST_SURVEY_QUESTIONS.length + idx);
      setSubmitError('Please complete all healthy habit adoption questions.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const scored = scoreSurvey(POST_SURVEY_QUESTIONS, knowledgeAnswers);
      // Adopted if at least 2 of 3 habit adoption questions are "Yes, daily/regularly" or "Yes, a few times" (index 0 or 1)
      const positiveHabits = habitAnswers.filter((a) => a === 0 || a === 1).length;
      const adoptedHealthyHabits = positiveHabits >= 2;

      await submitPostSurvey({
        participantId: matchedPre.participantId,
        answers: knowledgeAnswers,
        habitAdoptionAnswers: habitAnswers,
        adoptedHealthyHabits,
        scorePercent: scored.scorePercent,
        categoryScores: scored.categoryScores,
      });

      setPostResult({
        scorePercent: scored.scorePercent,
        categoryScores: scored.categoryScores,
        adoptedHealthyHabits,
      });
      await reloadDataset();
      addNotification(
        'Post-Program Survey Completed',
        `${matchedPre.participantId} improved from ${matchedPre.scorePercent}% to ${scored.scorePercent}%.`,
        'dashboard'
      );
      setStage('results');
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save Post-Program Survey.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F5] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-4xl">
        {stage === 'verify' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-10 space-y-6"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                06. Post-Program Awareness &amp; Habit Adoption Assessment
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
                Verify Your Participant ID
              </h1>
              <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Enter the exact Participant ID generated during your Pre-Program Survey so HealthyLife can pair your baseline score with your post-program results and generate your Awareness Certificate.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={pidInput}
                onChange={(e) => setPidInput(e.target.value)}
                placeholder="e.g., HL-2026-1018"
                aria-label="Participant ID"
                className="flex-1 px-4 py-3 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 font-mono text-base uppercase focus:outline-none focus:border-[#1B6B4A]"
              />
              <button
                type="button"
                onClick={handleVerify}
                className="px-6 py-3 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Verify &amp; Start Post-Survey</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {verifyError && (
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">{verifyError}</p>
            )}

            {unpairedDemoOrRealIds.length > 0 && (
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                <div className="text-xs font-semibold text-neutral-500">
                  Awaiting Post-Program Survey (click to auto-fill):
                </div>
                <div className="flex flex-wrap gap-2">
                  {unpairedDemoOrRealIds.map((p) => (
                    <button
                      key={p.participantId}
                      type="button"
                      onClick={() => {
                        setPidInput(p.participantId);
                        setVerifyError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#E5F5EA] dark:bg-[#1B6B4A]/25 text-[#1B6B4A] dark:text-[#79D49A] font-mono text-xs font-semibold hover:bg-[#D5EEDD]"
                    >
                      {p.participantId} · {p.name} {p.isDemo ? '(Demo)' : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 text-xs text-neutral-500 flex items-center justify-between flex-wrap gap-2">
              <span>Haven&apos;t taken the baseline survey yet?</span>
              <button
                type="button"
                onClick={() => navigate('pre-survey')}
                className="font-semibold text-[#1B6B4A] dark:text-[#79D49A] hover:underline"
              >
                Take Pre-Program Survey first →
              </button>
            </div>
          </motion.div>
        )}

        {stage === 'questions' && matchedPre && (
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-9 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
              <div>
                <div className="font-mono text-xs text-[#1B6B4A] dark:text-[#79D49A]">
                  Matched ID: {matchedPre.participantId} · Baseline: {matchedPre.scorePercent}%
                </div>
                <div className="text-sm font-semibold mt-0.5">
                  {isHabitStep
                    ? `Habit Adoption Question ${habitIdx + 1} of ${HABIT_ADOPTION_QUESTIONS.length}`
                    : `Post-Assessment Question ${stepIdx + 1} of ${POST_SURVEY_QUESTIONS.length} · ${SURVEY_CATEGORY_META[POST_SURVEY_QUESTIONS[stepIdx].category].label}`}
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#1B6B4A]">
                {stepIdx + 1} / {totalSteps}
              </span>
            </div>

            <div className="h-2 rounded-full bg-[#E5F5EA] dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-[#1B6B4A] transition-all duration-300"
                style={{ width: `${Math.round(((stepIdx + 1) / totalSteps) * 100)}%` }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={stepIdx}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.24 }}
                className="space-y-5 min-h-[270px]"
              >
                <h2 className="font-display text-xl md:text-2xl font-bold leading-snug">
                  {isHabitStep
                    ? HABIT_ADOPTION_QUESTIONS[habitIdx].question
                    : POST_SURVEY_QUESTIONS[stepIdx].question}
                </h2>
                <div className="space-y-2.5">
                  {(isHabitStep
                    ? HABIT_ADOPTION_QUESTIONS[habitIdx].options
                    : POST_SURVEY_QUESTIONS[stepIdx].options
                  ).map((opt, idx) => {
                    const selected = isHabitStep
                      ? habitAnswers[habitIdx] === idx
                      : knowledgeAnswers[stepIdx] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-3.5 ${
                          selected
                            ? 'bg-[#E5F5EA] dark:bg-[#1B6B4A]/35 border-[#1B6B4A] font-medium'
                            : 'bg-[#F9FBF9] dark:bg-[#17241F] border-[#DCE7DF] dark:border-neutral-800 hover:border-[#55B77A]'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                            selected ? 'bg-[#1B6B4A] text-white' : 'bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700'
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

            {submitError && (
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">{submitError}</p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-sm font-medium disabled:opacity-40 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>

              {stepIdx < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => i + 1)}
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
                  <span>{submitting ? 'Calculating...' : 'Complete & Compare Scores'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {stage === 'results' && matchedPre && postResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Animated Before-and-After Score Comparison */}
            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-9 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
                <div>
                  <div className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
                    Before-and-After Impact Report · {matchedPre.participantId}
                  </div>
                  <h1 className="font-display text-2xl md:text-3xl font-bold mt-1">
                    Awareness Growth Summary
                  </h1>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                  <CheckCircle2 className="w-4 h-4" />
                  {postResult.adoptedHealthyHabits ? 'Healthy Habits Adopted' : 'Awareness Completed'}
                </span>
              </div>

              {(() => {
                const ppGain = calculatePercentagePointImprovement(
                  matchedPre.scorePercent,
                  postResult.scorePercent
                );
                const relGain = calculateRelativeImprovement(
                  matchedPre.scorePercent,
                  postResult.scorePercent
                );
                return (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
                      <div className="text-xs text-neutral-500">Pre-Program Score</div>
                      <div className="font-mono text-3xl font-bold mt-1">{matchedPre.scorePercent}%</div>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#E5F5EA] dark:bg-[#1B6B4A]/30">
                      <div className="text-xs text-[#1B6B4A] dark:text-[#AEE8C3]">Post-Program Score</div>
                      <div className="font-mono text-3xl font-bold text-[#1B6B4A] dark:text-white mt-1">
                        {postResult.scorePercent}%
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
                      <div className="text-xs text-neutral-500">Percentage-Point Change</div>
                      <div className="font-mono text-3xl font-bold text-[#1B6B4A] dark:text-[#79D49A] mt-1">
                        {ppGain >= 0 ? `+${ppGain}` : ppGain} pp
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
                      <div className="text-xs text-neutral-500">Relative Improvement</div>
                      <div className="font-mono text-3xl font-bold text-[#1B6B4A] dark:text-[#79D49A] mt-1">
                        {relGain >= 0 ? `+${relGain}%` : `${relGain}%`}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Category-Wise Before vs After Bars */}
              <div className="space-y-3 pt-2">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#1B6B4A]" /> Category-Wise Progression
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {(Object.keys(SURVEY_CATEGORY_META) as Array<keyof CategoryScoreMap>).map((cat) => {
                    const before = matchedPre.categoryScores[cat];
                    const after = postResult.categoryScores[cat];
                    return (
                      <div key={cat} className="p-4 rounded-2xl bg-[#F8FAF8] dark:bg-[#17241F] space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{SURVEY_CATEGORY_META[cat].label}</span>
                          <span className="font-mono">
                            {before}% → <strong className="text-[#1B6B4A] dark:text-[#79D49A]">{after}%</strong>
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${before}%` }}
                              transition={{ duration: 0.6 }}
                              className="h-full bg-neutral-400"
                            />
                          </div>
                          <div className="h-2.5 rounded-full bg-[#E5F5EA] dark:bg-neutral-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${after}%` }}
                              transition={{ duration: 0.85 }}
                              className="h-full bg-[#1B6B4A]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Community Benchmark Comparison */}
              <div className="p-5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-neutral-500">
                    Community Paired Average Benchmark ({communityMetrics.pairedCount} pairs)
                  </div>
                  <div className="text-sm mt-1">
                    Before: <strong className="font-mono">{communityMetrics.avgPreScore}%</strong> · After:{' '}
                    <strong className="font-mono text-[#1B6B4A] dark:text-[#79D49A]">
                      {communityMetrics.avgPostScore}%
                    </strong>{' '}
                    (+{communityMetrics.percentagePointImprovement} pp / +{communityMetrics.relativeImprovementPercent}% relative)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold flex items-center gap-1.5 no-print"
                >
                  <BarChart3 className="w-4 h-4" /> View Full Community Dashboard
                </button>
              </div>
            </div>

            {/* Printable Awareness Certificate */}
            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border-2 border-[#1B6B4A] p-8 md:p-10 text-center space-y-4">
              <Award className="w-10 h-10 text-[#1B6B4A] mx-auto" />
              <p className="text-xs font-mono tracking-widest text-[#1B6B4A] uppercase">
                Certificate of Health &amp; Nutrition Awareness
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                {matchedPre.name || 'Community Health Participant'}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 max-w-xl mx-auto">
                has successfully completed both Pre-Program and Post-Program assessments under the{' '}
                <strong>HealthyLife Community Health &amp; Nutrition Awareness Program</strong> (Participant ID:{' '}
                <span className="font-mono font-semibold">{matchedPre.participantId}</span>), achieving a Post-Program score of{' '}
                <strong className="font-mono">{postResult.scorePercent}%</strong>.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Download / Print Certificate
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
