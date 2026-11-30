import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  History,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { HEALTH_QUIZ_BANK, QUIZ_CATEGORIES, type QuizQuestionItem } from '../data/questions';
import { getQuizBadge } from '../utils/analytics';
import { submitQuizResult } from '../services/api';
import { useApp } from '../context/AppContext';

type QuizSelection = QuizQuestionItem['category'] | 'Full Mixed Challenge';

export function HealthQuizPage() {
  const { dataset, reloadDataset, addNotification } = useApp();
  const [stage, setStage] = useState<'lobby' | 'playing' | 'summary'>('lobby');
  const [category, setCategory] = useState<QuizSelection>('Nutrition');
  const [playerName, setPlayerName] = useState('');
  const [timedMode, setTimedMode] = useState(true);
  const [questions, setQuestions] = useState<QuizQuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(25);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [saving, setSaving] = useState(false);

  const startQuiz = (selectedCat: QuizSelection) => {
    const pool =
      selectedCat === 'Full Mixed Challenge'
        ? [...HEALTH_QUIZ_BANK].sort(() => Math.random() - 0.5).slice(0, 15)
        : HEALTH_QUIZ_BANK.filter((q) => q.category === selectedCat);
    setCategory(selectedCat);
    setQuestions(pool);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setSecondsLeft(25);
    setStartedAt(Date.now());
    setStage('playing');
  };

  useEffect(() => {
    if (stage !== 'playing' || !timedMode || picked !== null) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPicked(-1); // Time expired
          setStreak(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, timedMode, picked]);

  const currentQ = questions[idx];

  const handleChoose = (optIndex: number) => {
    if (picked !== null || !currentQ) return;
    setPicked(optIndex);
    if (optIndex === currentQ.correctIndex) {
      setScore((s) => s + 1);
      setStreak((st) => {
        const next = st + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = async () => {
    if (idx < questions.length - 1) {
      setIdx((i) => i + 1);
      setPicked(null);
      setSecondsLeft(25);
    } else {
      const percent = Math.round((score / Math.max(1, questions.length)) * 100);
      const badge = getQuizBadge(percent);
      const durationSec = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
      setStage('summary');
      setSaving(true);
      try {
        await submitQuizResult({
          participantName: playerName.trim() || 'Community Learner',
          category,
          score,
          total: questions.length,
          percent,
          badge: badge.title,
          durationSec,
        });
        await reloadDataset();
        addNotification(
          'Health Quiz Badge Earned',
          `Scored ${percent}% on ${category} — ${badge.title}!`,
          'quiz'
        );
      } finally {
        setSaving(false);
      }
    }
  };

  const percent = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const badge = getQuizBadge(percent);
  const recentHistory = useMemo(() => dataset.quizResults.slice(0, 6), [dataset.quizResults]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#EDF7F0] via-[#F5F7F5] to-[#FFFFFF] dark:from-[#0E1D17] dark:via-[#0D1512] dark:to-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 px-4 md:px-8 py-8">
      <div className="max-w-5xl mx-auto">
        {stage === 'lobby' && (
          <div className="space-y-8">
            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-9 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                    07. Interactive Gamified Health Quiz · 60 Curated Questions
                  </p>
                  <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">
                    Test Your Health &amp; Nutrition Knowledge
                  </h1>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1 max-w-xl">
                    Choose a topic for 10 focused questions or take the 15-question Mixed Challenge with instant explanations and achievement badges.
                  </p>
                </div>

                <label className="flex items-center gap-2.5 text-sm font-medium bg-[#F5F7F5] dark:bg-[#192620] px-4 py-2.5 rounded-xl cursor-pointer self-start">
                  <Clock className="w-4 h-4 text-[#1B6B4A]" />
                  <span>25s Countdown Timer</span>
                  <input
                    type="checkbox"
                    checked={timedMode}
                    onChange={(e) => setTimedMode(e.target.checked)}
                    className="w-4 h-4 accent-[#1B6B4A]"
                  />
                </label>
              </div>

              <div className="max-w-sm">
                <label className="block text-xs font-semibold text-neutral-500 mb-1.5">
                  Your Name (Optional — for Quiz History)
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-sm focus:outline-none focus:border-[#1B6B4A]"
                />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                {QUIZ_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => startQuiz(cat)}
                    className="text-left p-5 rounded-2xl bg-[#F8FAF8] dark:bg-[#182520] border border-[#DCE7DF] dark:border-neutral-800 hover:border-[#1B6B4A] hover:bg-[#E5F5EA]/60 dark:hover:bg-[#1B6B4A]/25 transition-all group"
                  >
                    <div className="font-mono text-xs text-[#1B6B4A] dark:text-[#79D49A]">10 Questions</div>
                    <div className="font-display text-lg font-bold mt-1">{cat}</div>
                    <div className="text-xs text-neutral-500 mt-2 group-hover:text-[#1B6B4A]">
                      Start Quiz →
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => startQuiz('Full Mixed Challenge')}
                  className="sm:col-span-2 lg:col-span-3 text-left p-5 rounded-2xl bg-[#1B6B4A] text-white hover:bg-[#15553A] transition-colors flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-mono text-xs text-[#AEE8C3]">15 Randomized Questions Across All 6 Pillars</div>
                    <div className="font-display text-xl font-bold mt-0.5">Full Community Health Challenge</div>
                  </div>
                  <Trophy className="w-8 h-8 text-[#AEE8C3] shrink-0" />
                </button>
              </div>
            </div>

            {/* Quiz History Table */}
            <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <History className="w-5 h-5 text-[#1B6B4A]" /> Recent Community Quiz History
                </h2>
                <span className="text-xs text-neutral-500 font-mono">{dataset.quizResults.length} attempts</span>
              </div>
              {recentHistory.length === 0 ? (
                <p className="text-sm text-neutral-500">No quiz attempts yet. Start a category above!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-neutral-500 border-b border-neutral-100 dark:border-neutral-800">
                        <th className="pb-2.5 font-semibold">Learner</th>
                        <th className="pb-2.5 font-semibold">Category</th>
                        <th className="pb-2.5 font-semibold text-right">Score</th>
                        <th className="pb-2.5 font-semibold">Badge Earned</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                      {recentHistory.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2.5 font-medium">
                            {item.participantName}{' '}
                            {item.isDemo && <span className="text-[11px] text-neutral-400">(Demo)</span>}
                          </td>
                          <td className="py-2.5 text-neutral-600 dark:text-neutral-300">{item.category}</td>
                          <td className="py-2.5 text-right font-mono font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                            {item.score}/{item.total} ({item.percent}%)
                          </td>
                          <td className="py-2.5 text-xs text-neutral-600 dark:text-neutral-300">{item.badge}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {stage === 'playing' && currentQ && (
          <div className="max-w-3xl mx-auto bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-9 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
                {category} · Q{idx + 1}/{questions.length}
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                  <Flame className="w-4 h-4" /> Streak: {streak}
                </span>
                <span className="font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                  Score: {score}
                </span>
                {timedMode && (
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      secondsLeft <= 6 ? 'text-red-600' : 'text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> {secondsLeft}s
                  </span>
                )}
              </div>
            </div>

            <div className="h-2 rounded-full bg-[#E5F5EA] dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-[#1B6B4A] transition-all duration-300"
                style={{ width: `${Math.round(((idx + 1) / questions.length) * 100)}%` }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-4"
              >
                <h2 className="font-display text-xl md:text-2xl font-bold leading-snug">
                  {currentQ.question}
                </h2>

                <div className="space-y-2.5">
                  {currentQ.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === currentQ.correctIndex;
                    const isPicked = picked === optIdx;
                    let cls =
                      'bg-[#F9FBF9] dark:bg-[#17241F] border-[#DCE7DF] dark:border-neutral-800 hover:border-[#1B6B4A]';
                    if (picked !== null) {
                      if (isCorrect) {
                        cls =
                          'bg-[#E5F5EA] dark:bg-[#1B6B4A]/40 border-[#1B6B4A] text-[#144B34] dark:text-white font-semibold';
                      } else if (isPicked && !isCorrect) {
                        cls =
                          'bg-red-50 dark:bg-red-950/50 border-red-500 text-red-700 dark:text-red-300';
                      } else {
                        cls = 'opacity-55 border-neutral-200 dark:border-neutral-800';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={picked !== null}
                        onClick={() => handleChoose(optIdx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${cls}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-white/80 dark:bg-neutral-800 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="text-sm md:text-base">{opt}</span>
                        </div>
                        {picked !== null && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-[#1B6B4A] shrink-0" />
                        )}
                        {picked !== null && isPicked && !isCorrect && (
                          <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {picked !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/25 text-sm space-y-1"
                  >
                    <div className="font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                      {picked === currentQ.correctIndex
                        ? 'Correct!'
                        : picked === -1
                          ? 'Time Up!'
                          : 'Not quite — here is why:'}
                    </div>
                    <p className="text-neutral-700 dark:text-neutral-200">{currentQ.explanation}</p>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between pt-3 border-t border-neutral-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-white"
              >
                Exit Quiz
              </button>
              <button
                type="button"
                disabled={picked === null}
                onClick={() => void handleNext()}
                className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold disabled:opacity-40"
              >
                {idx < questions.length - 1 ? 'Next Question →' : 'See Results & Badge'}
              </button>
            </div>
          </div>
        )}

        {stage === 'summary' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-8 md:p-10 text-center space-y-6 relative overflow-hidden"
          >
            {/* Subtle celebration burst */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-around opacity-70" aria-hidden="true">
              {['#1B6B4A', '#55B77A', '#D97706', '#0284C7', '#55B77A'].map((c, i) => (
                <span
                  key={i}
                  className="w-2.5 h-2.5 rounded-xs animate-confetti"
                  style={{ backgroundColor: c, animationDelay: `${i * 0.14}s` }}
                />
              ))}
            </div>

            <div className="w-20 h-20 rounded-full bg-[#E5F5EA] text-[#1B6B4A] mx-auto flex items-center justify-center">
              <Award className="w-10 h-10" />
            </div>

            <div>
              <p className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
                Achievement Unlocked · {category}
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">{badge.title}</h1>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
                {saving ? 'Saving result to HealthyLife leaderboard...' : 'Your result has been added to Community Quiz History.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="text-xs text-neutral-500">Score</div>
                <div className="font-mono text-2xl font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                  {score}/{questions.length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="text-xs text-neutral-500">Accuracy</div>
                <div className="font-mono text-2xl font-bold">{percent}%</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="text-xs text-neutral-500">Best Streak</div>
                <div className="font-mono text-2xl font-bold">{bestStreak}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startQuiz(category)}
                className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Retry Category
              </button>
              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="px-5 py-2.5 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-sm font-semibold"
              >
                Choose Another Topic
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
