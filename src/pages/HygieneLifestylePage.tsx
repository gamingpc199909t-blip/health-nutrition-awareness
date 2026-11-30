import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Moon,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { HEALTHYLIFE_IMAGES } from '../data/assets';
import { MediaImage } from '../components/MediaImage';

const HANDWASH_STEPS = [
  {
    step: 1,
    title: 'Wet Hands & Apply Soap',
    detail: 'Wet hands under clean running water and apply enough soap to coat all surfaces.',
    cue: 'Use clean running water',
  },
  {
    step: 2,
    title: 'Rub Palm to Palm',
    detail: 'Lather briskly palm to palm in steady circular motions to lift surface dirt.',
    cue: 'Rich lather breaks down microbes',
  },
  {
    step: 3,
    title: 'Backs of Hands & Interlaced Fingers',
    detail: 'Rub right palm over left dorsum with interlaced fingers, then switch hands.',
    cue: 'Clean between every finger',
  },
  {
    step: 4,
    title: 'Thumbs & Knuckles',
    detail: 'Clasp each thumb rotationally in the opposite palm and scrub backs of fingers.',
    cue: 'Thumbs are most often missed',
  },
  {
    step: 5,
    title: 'Fingertips & Nails',
    detail: 'Rub fingertips rotationally against opposite palm to clean under nails.',
    cue: 'Keep nails trimmed & clean',
  },
  {
    step: 6,
    title: 'Rinse Thoroughly & Dry Cleanly',
    detail: 'Rinse under clean water after at least 20 seconds and dry with a clean towel or air dry.',
    cue: 'Total scrub >= 20 seconds',
  },
];

const HYGIENE_CHECKLIST = [
  { id: 'hyg-1', area: 'Handwashing', text: 'Washed hands with soap for 20s before meals and after restroom use' },
  { id: 'hyg-2', area: 'Dental Hygiene', text: 'Brushed twice today (morning & night) for 2 minutes with fluoride paste' },
  { id: 'hyg-3', area: 'Bathing & Cleanliness', text: 'Bathed and wore clean, breathable clothing suitable for weather' },
  { id: 'hyg-4', area: 'Clean Drinking Water', text: 'Used filtered or boiled drinking water stored in a clean covered vessel' },
  { id: 'hyg-5', area: 'Food Safety', text: 'Washed raw produce thoroughly and kept cooked food safely covered' },
  { id: 'hyg-6', area: 'Sanitation', text: 'Kept kitchen surfaces dry and surroundings free of stagnant water' },
];

const LIFESTYLE_CHECKLIST = [
  { id: 'life-1', area: 'Sleep Awareness', text: 'Slept 7–9 hours with a consistent bedtime & wake schedule' },
  { id: 'life-2', area: 'Screen-Time Care', text: 'Practiced the 20-20-20 eye rule and turned off screens 30+ min before sleep' },
  { id: 'life-3', area: 'Stress Management', text: 'Took 5 minutes for deep breathing, mindfulness, or an outdoor walk' },
  { id: 'life-4', area: 'Tobacco & Alcohol Free', text: 'Maintained a tobacco-free day and avoided alcohol misuse' },
  { id: 'life-5', area: 'Mental Wellness', text: 'Connected meaningfully with family, friends, or peers today' },
];

const EDUCATION_TOPICS = [
  {
    title: 'Food Safety Five Keys',
    body: 'Keep hands and cutting boards spotless, separate raw and cooked items, cook thoroughly, refrigerate leftovers within 2 hours, and always use safe clean water.',
  },
  {
    title: 'Menstrual Hygiene Awareness',
    body: 'Change clean sanitary pads or menstrual products every 4–6 hours, wash hands before and after, bathe comfortably with clean water, dispose of used products hygienically wrapped, and foster stigma-free family dialogue.',
  },
  {
    title: 'Sleep & Circadian Rhythm',
    body: 'Get 10–15 minutes of natural morning light, limit evening caffeine, dim bright screens 45 minutes before bed, and aim for 7–9 hours (adults) or 8–10 hours (teens).',
  },
  {
    title: 'Mental Wellness & Stress Reset',
    body: 'Use 4-4-4-4 box breathing (inhale 4s, hold 4s, exhale 4s, hold 4s), break tasks into manageable steps, move daily, and speak openly with mentors or counsellors when feeling overwhelmed.',
  },
  {
    title: 'Avoiding Tobacco & Alcohol Misuse',
    body: 'All forms of smoking and smokeless tobacco harm oral, lung, and heart health; avoiding alcohol misuse protects liver, brain, and family wellbeing. Healing starts quickly whenever a person quits.',
  },
  {
    title: 'Clean Water & Dengue Prevention',
    body: 'Empty standing water from flower pots, desert coolers, and terrace trays once a week, keep drinking vessels covered with clean ladles, and segregate household waste.',
  },
];

export function HygieneLifestylePage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [washTimer, setWashTimer] = useState(20);
  const [washActive, setWashActive] = useState(false);
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('hl_hygiene_checks');
      return raw ? (JSON.parse(raw) as string[]) : ['hyg-1', 'life-4'];
    } catch {
      return ['hyg-1', 'life-4'];
    }
  });

  useEffect(() => {
    if (!washActive) return;
    const interval = setInterval(() => {
      setWashTimer((prev) => {
        if (prev <= 1) {
          setWashActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [washActive]);

  useEffect(() => {
    if (!washActive) return;
    const elapsed = 20 - washTimer;
    const autoStep = Math.min(5, Math.floor((elapsed / 20) * 6));
    setStepIdx(autoStep);
  }, [washActive, washTimer]);

  const toggleItem = (id: string) => {
    setChecked((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('hl_hygiene_checks', JSON.stringify(next));
      return next;
    });
  };

  const currentStep = HANDWASH_STEPS[stepIdx];
  const totalChecks = HYGIENE_CHECKLIST.length + LIFESTYLE_CHECKLIST.length;
  const completedPercent = Math.round((checked.length / totalChecks) * 100);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#F0F8FC] via-[#FFFFFF] to-[#EDF7F2] dark:from-[#0C171E] dark:via-[#0F1B1D] dark:to-[#0D1614] text-[#1A2B33] dark:text-[#EAF4F8] pb-20 md:pb-12">
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-8 space-y-10">
        {/* Clean Blue, White & Mint Hero Header */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#0284C7] dark:text-[#38BDF8]">
              04. Personal Hygiene, Sanitation &amp; Healthy Daily Routines
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight">
              Clean Habits Build Resilient Homes
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Master the animated 6-step handwashing protocol, track your daily hygiene and sleep checklists, and explore practical guidance on food safety, menstrual dignity, screen balance, and stress care.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
              <div>
                <div className="font-mono text-2xl font-bold text-[#0284C7] dark:text-[#38BDF8]">
                  {completedPercent}%
                </div>
                <div className="text-xs text-slate-500">Daily Checklist Complete</div>
              </div>
              <div className="h-8 w-px bg-sky-200 dark:bg-slate-700" aria-hidden="true" />
              <div>
                <div className="font-mono text-2xl font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                  20s
                </div>
                <div className="text-xs text-slate-500">WHO Soap Scrub Standard</div>
              </div>
              <div className="h-8 w-px bg-sky-200 dark:bg-slate-700" aria-hidden="true" />
              <div>
                <div className="font-mono text-2xl font-bold text-[#0284C7] dark:text-[#38BDF8]">
                  7–9h
                </div>
                <div className="text-xs text-slate-500">Recommended Adult Sleep</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-sky-100 dark:border-slate-800 min-h-[240px]">
            <MediaImage
              src={HEALTHYLIFE_IMAGES.hygieneLifestyle}
              alt="Clean sparkling drinking water, botanical soap, and crisp folded cotton towel"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Interactive Step-by-Step Animated Handwashing Tutorial */}
        <section className="rounded-3xl bg-white dark:bg-[#112027] border border-sky-100 dark:border-slate-800 p-6 md:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sky-50 dark:border-slate-800 pb-5 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                <Droplets className="w-6 h-6 text-[#0284C7]" aria-hidden="true" />
                Step-by-Step 20-Second Handwashing Tutorial
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Run the guided 20-second timer to animate automatically through all 6 WHO hand hygiene steps.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (washTimer === 0) setWashTimer(20);
                  setWashActive((v) => !v);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>{washActive ? `Scrubbing... ${washTimer}s` : `Start 20s Wash Timer (${washTimer}s)`}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setWashActive(false);
                  setWashTimer(20);
                  setStepIdx(0);
                }}
                aria-label="Reset handwashing timer"
                className="p-2.5 rounded-xl border border-sky-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Animated Water Ripple SVG Illustration */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#EBF7FD] to-[#E5F5EA] dark:from-[#0E2530] dark:to-[#112620] p-6 relative overflow-hidden min-h-[240px]">
              <svg viewBox="0 0 220 180" className="w-52 h-44" role="img" aria-label={`Handwashing step ${currentStep.step}`}>
                <circle
                  cx="110"
                  cy="92"
                  r="58"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2"
                  strokeOpacity="0.35"
                  className={washActive ? 'animate-ripple origin-center' : ''}
                />
                <circle cx="110" cy="92" r="46" fill="#FFFFFF" fillOpacity="0.88" />
                {/* Stylized clean palms & soap bubbles */}
                <path
                  d="M84 114 C80 94 86 72 98 68 C105 66 108 78 108 90 C112 72 122 66 130 72 C138 78 136 102 128 116 C120 128 90 128 84 114 Z"
                  fill="#0284C7"
                  fillOpacity="0.22"
                  stroke="#0284C7"
                  strokeWidth="3"
                />
                <circle cx="88" cy="56" r="7" fill="#38BDF8" className="animate-float-gentle" />
                <circle cx="136" cy="52" r="5" fill="#55B77A" className="animate-float-gentle" />
                <circle cx="148" cy="78" r="4" fill="#38BDF8" />
                <text
                  x="110"
                  y="100"
                  textAnchor="middle"
                  fill="#0369A1"
                  fontSize="24"
                  fontWeight="700"
                  className="font-mono"
                >
                  0{currentStep.step}
                </text>
              </svg>
              <span className="text-xs font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
                {currentStep.cue}
              </span>
            </div>

            {/* Active Step Explanation + Step Navigation */}
            <div className="lg:col-span-7 space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep.step}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-3"
                >
                  <div className="text-xs font-mono font-semibold text-[#0284C7]">
                    Step {currentStep.step} of {HANDWASH_STEPS.length}
                  </div>
                  <h3 className="font-display text-2xl font-bold">{currentStep.title}</h3>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentStep.detail}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="grid grid-cols-6 gap-2 pt-2">
                {HANDWASH_STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    aria-label={`Select handwashing step ${s.step}`}
                    className={`py-2 rounded-xl font-mono text-xs font-bold transition-colors ${
                      idx === stepIdx
                        ? 'bg-[#0284C7] text-white'
                        : 'bg-sky-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-100'
                    }`}
                  >
                    0{s.step}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  disabled={stepIdx === 0}
                  className="px-3.5 py-2 rounded-xl border border-sky-200 dark:border-slate-700 text-sm font-medium disabled:opacity-40 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.min(HANDWASH_STEPS.length - 1, i + 1))}
                  disabled={stepIdx === HANDWASH_STEPS.length - 1}
                  className="px-3.5 py-2 rounded-xl bg-[#1B6B4A] text-white text-sm font-medium disabled:opacity-40 flex items-center gap-1"
                >
                  Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Daily Hygiene & Healthy Lifestyle Checklists */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white dark:bg-[#112027] border border-sky-100 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0284C7]" />
                Daily Personal Hygiene Checklist
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {HYGIENE_CHECKLIST.filter((i) => checked.includes(i.id)).length}/{HYGIENE_CHECKLIST.length}
              </span>
            </div>
            <div className="space-y-2">
              {HYGIENE_CHECKLIST.map((item) => {
                const isDone = checked.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                      isDone
                        ? 'bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/25 border-[#55B77A]'
                        : 'bg-[#F8FBFD] dark:bg-slate-900/40 border-sky-100 dark:border-slate-800'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isDone ? 'bg-[#1B6B4A] text-white' : 'border border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                        {item.area}
                      </div>
                      <div className={`text-sm ${isDone ? 'line-through opacity-75' : ''}`}>
                        {item.text}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#112027] border border-sky-100 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Moon className="w-5 h-5 text-[#1B6B4A] dark:text-[#55B77A]" />
                Healthy Lifestyle &amp; Sleep Checklist
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {LIFESTYLE_CHECKLIST.filter((i) => checked.includes(i.id)).length}/{LIFESTYLE_CHECKLIST.length}
              </span>
            </div>
            <div className="space-y-2">
              {LIFESTYLE_CHECKLIST.map((item) => {
                const isDone = checked.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                      isDone
                        ? 'bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/25 border-[#55B77A]'
                        : 'bg-[#F8FBFD] dark:bg-slate-900/40 border-sky-100 dark:border-slate-800'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isDone ? 'bg-[#1B6B4A] text-white' : 'border border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                        {item.area}
                      </div>
                      <div className={`text-sm ${isDone ? 'line-through opacity-75' : ''}`}>
                        {item.text}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Educational Infographic Cards */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold">Essential Hygiene &amp; Wellbeing Guides</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {EDUCATION_TOPICS.map((topic, idx) => (
              <article
                key={topic.title}
                className="rounded-2xl bg-white dark:bg-[#112027] border border-sky-100 dark:border-slate-800 p-6 space-y-2.5"
              >
                <div className="font-mono text-xs text-[#0284C7]">0{idx + 1}. Guide</div>
                <h3 className="font-display text-lg font-bold">{topic.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {topic.body}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
