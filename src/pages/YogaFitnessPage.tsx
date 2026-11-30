import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { COMMUNITY_CHALLENGES } from '../data/content';
import { HEALTHYLIFE_IMAGES } from '../data/assets';
import { MediaImage } from '../components/MediaImage';
import { useApp } from '../context/AppContext';

interface RoutineItem {
  id: string;
  section: 'yoga' | 'fitness';
  name: string;
  sanskritOrType: string;
  level: string;
  defaultMinutes: number;
  benefits: string;
  steps: string[];
  poseVariant: 'sun' | 'mountain' | 'tree' | 'cobra' | 'seated' | 'breath' | 'walk' | 'stretch';
}

const ROUTINES: RoutineItem[] = [
  {
    id: 'surya',
    section: 'yoga',
    name: 'Surya Namaskar',
    sanskritOrType: '12-Pose Sun Salutation',
    level: 'Beginner Friendly',
    defaultMinutes: 5,
    benefits: 'Warms up the entire body, improves spinal flexibility, circulation, and breath coordination.',
    steps: [
      'Stand tall in Pranamasana (palms together) and inhale steadily.',
      'Raise arms overhead, then fold gently forward with soft knees.',
      'Step smoothly into lunge, plank, gentle cobra (Bhujangasana), and downward stretch.',
      'Step forward and rise slowly with an open chest; repeat 4–6 mindful rounds.',
    ],
    poseVariant: 'sun',
  },
  {
    id: 'tadasana',
    section: 'yoga',
    name: 'Tadasana',
    sanskritOrType: 'Mountain Pose',
    level: 'All Ages',
    defaultMinutes: 3,
    benefits: 'Aligns posture, strengthens ankles and thighs, and relieves desk slouching.',
    steps: [
      'Stand with feet hip-width apart and weight balanced evenly.',
      'Interlace fingers, inhale deeply, and stretch arms gently overhead.',
      'Lift heels slightly only if steady, gaze at a fixed point, and breathe calmly.',
    ],
    poseVariant: 'mountain',
  },
  {
    id: 'vrikshasana',
    section: 'yoga',
    name: 'Vrikshasana',
    sanskritOrType: 'Tree Pose',
    level: 'Balance & Focus',
    defaultMinutes: 3,
    benefits: 'Develops leg stability, core control, and calm mental concentration.',
    steps: [
      'Shift weight onto your left foot; place right sole gently on ankle or calf (avoid pressing the knee joint).',
      'Bring palms together at chest or raise smoothly overhead.',
      'Hold 20–30 seconds with steady breath, then switch legs.',
    ],
    poseVariant: 'tree',
  },
  {
    id: 'bhujangasana',
    section: 'yoga',
    name: 'Bhujangasana',
    sanskritOrType: 'Gentle Cobra Pose',
    level: 'Spinal Mobility',
    defaultMinutes: 3,
    benefits: 'Opens the chest and shoulders while gently strengthening lower-back muscles.',
    steps: [
      'Lie comfortably on your stomach with palms under shoulders and elbows close.',
      'Inhale and lift chest lightly using back muscles without locking elbows.',
      'Keep shoulders relaxed away from ears and exhale smoothly as you lower.',
    ],
    poseVariant: 'cobra',
  },
  {
    id: 'vajrasana',
    section: 'yoga',
    name: 'Vajrasana',
    sanskritOrType: 'Thunderbolt Pose',
    level: 'Post-Meal Gentle',
    defaultMinutes: 5,
    benefits: 'Traditionally practiced after meals to assist calm digestion and upright seated posture.',
    steps: [
      'Kneel softly on a cushioned mat and sit back over your heels (place a folded towel under ankles if needed).',
      'Rest palms comfortably on thighs with spine tall and relaxed.',
      'Breathe slowly through the nose for 3–5 minutes; release immediately if knees feel strained.',
    ],
    poseVariant: 'seated',
  },
  {
    id: 'pranayama',
    section: 'yoga',
    name: 'Pranayama & Meditation',
    sanskritOrType: 'Anulom Vilom & Calm Relaxation',
    level: 'Stress Relief',
    defaultMinutes: 5,
    benefits: 'Activates relaxation response, slows racing thoughts, and improves lung efficiency.',
    steps: [
      'Sit comfortably upright with shoulders soft and eyes gently closed.',
      'Inhale slowly through the left nostril for 4 counts, exhale smoothly through the right for 4 counts.',
      'Alternate gently for 5 minutes, ending with 1 minute of quiet stillness.',
    ],
    poseVariant: 'breath',
  },
  {
    id: 'walking',
    section: 'fitness',
    name: 'Brisk Walking & Light Jog',
    sanskritOrType: 'Aerobic Cardio Routine',
    level: 'Daily 30 Min Goal',
    defaultMinutes: 10,
    benefits: 'Strengthens heart health, regulates blood sugar, and lifts mood with zero equipment.',
    steps: [
      'Start with 3 minutes of easy warm-up strolling and ankle/arm circles.',
      'Increase pace to a brisk walk where you can speak short sentences comfortably.',
      'Finish with 2 minutes of slow walking and gentle calf stretches.',
    ],
    poseVariant: 'walk',
  },
  {
    id: 'home-workout',
    section: 'fitness',
    name: 'Full-Body Home Workout',
    sanskritOrType: 'Warm-Up · Strength · Cool-Down',
    level: 'Equipment-Free',
    defaultMinutes: 10,
    benefits: 'Builds functional leg, core, and upper-body strength suitable for students and families.',
    steps: [
      'Warm-up (2 min): Marching in place, shoulder rolls, gentle torso twists.',
      'Main circuit (6 min): 10 chair/bodyweight squats, 10 wall push-ups, 20-sec plank, rest 40 sec; repeat.',
      'Cool-down (2 min): Hamstring stretch, chest opener, and slow nasal breathing.',
    ],
    poseVariant: 'stretch',
  },
  {
    id: 'stretching',
    section: 'fitness',
    name: 'Mobility & Desk Stretch',
    sanskritOrType: 'Warm-Up & Cool-Down Flow',
    level: 'Office & Study Break',
    defaultMinutes: 5,
    benefits: 'Relieves neck, shoulder, and lower-back stiffness from studying or screen work.',
    steps: [
      'Perform gentle ear-to-shoulder neck tilts without pulling.',
      'Interlace fingers behind your back to open chest and shoulders.',
      'Add standing side bends and seated ankle rotations while breathing deeply.',
    ],
    poseVariant: 'stretch',
  },
];

function PoseIllustration({ variant, running }: { variant: RoutineItem['poseVariant']; running: boolean }) {
  return (
    <svg
      viewBox="0 0 220 180"
      className={`w-48 h-40 mx-auto ${running ? 'animate-float-gentle' : ''}`}
      role="img"
      aria-label="Animated exercise posture illustration"
    >
      <circle
        cx="110"
        cy="92"
        r="68"
        fill="#55B77A"
        fillOpacity="0.14"
        className={running ? 'animate-breathe origin-center' : ''}
      />
      <line x1="40" y1="152" x2="180" y2="152" stroke="#55B77A" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      {variant === 'tree' && (
        <g stroke="#E5F5EA" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="110" cy="40" r="11" fill="#55B77A" stroke="none" />
          <path d="M110 54 V102 M110 102 V150 M110 102 L134 114 L112 124 M110 66 L86 44 L110 24 L134 44 L110 66" />
        </g>
      )}
      {variant === 'cobra' && (
        <g stroke="#E5F5EA" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="148" cy="84" r="11" fill="#55B77A" stroke="none" />
          <path d="M56 146 Q106 148 136 104 M134 106 L146 146" />
        </g>
      )}
      {(variant === 'seated' || variant === 'breath') && (
        <g stroke="#E5F5EA" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="110" cy="58" r="11" fill="#55B77A" stroke="none" />
          <path d="M110 72 V116 M110 86 L84 112 L94 128 M110 86 L136 112 L126 128 M82 146 Q110 130 138 146" />
        </g>
      )}
      {(variant === 'sun' || variant === 'mountain' || variant === 'stretch') && (
        <g stroke="#E5F5EA" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="110" cy="44" r="11" fill="#55B77A" stroke="none" />
          <path d="M110 58 V108 M110 108 L92 148 M110 108 L128 148 M110 70 L78 46 M110 70 L142 46" />
        </g>
      )}
      {variant === 'walk' && (
        <g stroke="#E5F5EA" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="116" cy="44" r="11" fill="#55B77A" stroke="none" />
          <path d="M114 58 L106 104 M106 104 L82 148 M106 104 L136 146 M111 72 L84 94 M111 72 L138 90" />
        </g>
      )}
    </svg>
  );
}

export function YogaFitnessPage() {
  const { isSpeaking, speakText, stopSpeaking, addNotification } = useApp();
  const [tab, setTab] = useState<'yoga' | 'fitness'>('yoga');
  const [selected, setSelected] = useState<RoutineItem>(ROUTINES[0]);
  const [durationMin, setDurationMin] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('hl_yoga_completed');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [joinedChallenges, setJoinedChallenges] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('hl_challenges');
      return raw ? (JSON.parse(raw) as string[]) : ['ch-yoga'];
    } catch {
      return ['ch-yoga'];
    }
  });

  const filteredRoutines = ROUTINES.filter((r) => r.section === tab);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setCompletedIds((done) => {
            const next = done.includes(selected.id) ? done : [...done, selected.id];
            localStorage.setItem('hl_yoga_completed', JSON.stringify(next));
            return next;
          });
          addNotification('Workout Session Completed', `Great job finishing ${selected.name}!`, 'yoga');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, selected.id, selected.name, addNotification]);

  const selectRoutine = (item: RoutineItem) => {
    setSelected(item);
    setRunning(false);
    setDurationMin(item.defaultMinutes);
    setSecondsLeft(item.defaultMinutes * 60);
  };

  const changeDuration = (min: number) => {
    setDurationMin(min);
    setRunning(false);
    setSecondsLeft(min * 60);
  };

  const toggleChallenge = (id: string) => {
    setJoinedChallenges((prev) => {
      const next = prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id];
      localStorage.setItem('hl_challenges', JSON.stringify(next));
      return next;
    });
  };

  const totalSec = durationMin * 60;
  const progress = totalSec > 0 ? (totalSec - secondsLeft) / totalSec : 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#0F241B] via-[#133124] to-[#0B1913] text-[#EDF4F0] pb-20 md:pb-12">
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-8 space-y-8">
        {/* Top Athletic Studio Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#79D49A]">
              03. Yoga, Pranayama &amp; Everyday Fitness Studio
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight mt-1">
              Move Mindfully Every Day
            </h1>
            <p className="text-sm md:text-base text-[#C6DFCF] mt-2 max-w-2xl">
              Follow beginner-safe yoga sequences, guided breathing, and equipment-free home workouts with a live circular timer.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => {
                setTab('yoga');
                selectRoutine(ROUTINES.find((r) => r.section === 'yoga')!);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === 'yoga' ? 'bg-[#55B77A] text-[#0B1D14]' : 'text-[#DCECE2] hover:bg-white/10'
              }`}
            >
              Yoga &amp; Pranayama (6)
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('fitness');
                selectRoutine(ROUTINES.find((r) => r.section === 'fitness')!);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === 'fitness' ? 'bg-[#55B77A] text-[#0B1D14]' : 'text-[#DCECE2] hover:bg-white/10'
              }`}
            >
              Fitness Routines (3)
            </button>
          </div>
        </div>

        {/* Beginner Safety Notice */}
        <div className="rounded-2xl bg-amber-500/12 border border-amber-400/30 px-5 py-3.5 flex items-start gap-3 text-xs md:text-sm text-amber-100">
          <AlertCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Beginner Safety Guideline:</strong> Warm up gently, keep breathing steady, and never force any stretch.{' '}
            <strong>Stop immediately if you experience sharp pain, chest discomfort, or dizziness</strong>, and consult a qualified doctor before starting new exercises if you have chronic conditions or recent injuries.
          </p>
        </div>

        {/* Main Two-Column Workout Player + Exercise Picker */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Exercise List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filteredRoutines.map((item) => {
              const active = item.id === selected.id;
              const done = completedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectRoutine(item)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-[#1B6B4A] border-[#55B77A] shadow-lg'
                      : 'bg-white/6 border-white/12 hover:bg-white/10'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-bold text-white">{item.name}</span>
                      {done && <CheckCircle2 className="w-4 h-4 text-[#79D49A]" aria-label="Completed" />}
                    </div>
                    <div className="text-xs text-[#B9D9C6] mt-0.5">
                      {item.sanskritOrType} · {item.level}
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#AEE8C3] shrink-0">
                    {item.defaultMinutes} min
                  </span>
                </button>
              );
            })}

            <div className="rounded-2xl overflow-hidden border border-white/12 mt-4 h-44 relative">
              <MediaImage
                src={HEALTHYLIFE_IMAGES.morningYoga}
                alt="Multi-generational Indian family practicing morning yoga"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1913]/90 via-transparent to-transparent flex items-end p-4">
                <p className="text-xs text-[#E5F5EA]">
                  Sessions completed today:{' '}
                  <strong className="font-mono text-[#79D49A]">{completedIds.length}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Active Full-Screen Style Workout Player & Circular Timer */}
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 rounded-3xl bg-white/8 backdrop-blur-md border border-white/15 p-6 md:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#79D49A]">{selected.sanskritOrType}</p>
                <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">{selected.name}</h2>
                <p className="text-sm text-[#C6DFCF] mt-1">{selected.benefits}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) stopSpeaking();
                  else speakText(`${selected.name}. ${selected.steps.join(' ')}`);
                }}
                className="px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Stop Voice' : 'Voice Guide'}</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 items-center py-2">
              <div className="rounded-2xl bg-[#0B1B14]/70 border border-white/10 p-4 text-center">
                <PoseIllustration variant={selected.poseVariant} running={running} />
                <p className="text-xs text-[#AEE8C3] mt-1">
                  {running ? 'Breathe steadily & hold with ease' : 'Ready to start session'}
                </p>
              </div>

              {/* Circular Countdown Timer */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-40 h-40 -rotate-90" viewBox="0 0 150 150">
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="9"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke="#55B77A"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-3xl font-bold tabular-nums">
                      {mm}:{ss}
                    </span>
                    <span className="text-[11px] text-[#AEE8C3]">
                      {running ? 'Active' : 'Paused'}
                    </span>
                  </div>
                </div>

                {/* Duration selector */}
                <div className="flex items-center gap-1.5">
                  {[1, 3, 5, 10, 15].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => changeDuration(m)}
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs transition-colors ${
                        durationMin === m
                          ? 'bg-[#55B77A] text-[#0B1D14] font-bold'
                          : 'bg-white/10 text-[#DCECE2] hover:bg-white/20'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>

                {/* Start / Pause / Reset Controls */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="px-5 py-2.5 rounded-xl bg-[#55B77A] hover:bg-[#6BC88E] text-[#0B1D14] text-sm font-bold flex items-center gap-2 transition-colors"
                  >
                    {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{running ? 'Pause' : 'Start Timer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setSecondsLeft(durationMin * 60);
                    }}
                    aria-label="Reset workout timer"
                    className="p-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="border-t border-white/12 pt-5">
              <h3 className="text-xs font-semibold text-[#79D49A] mb-3">Step-by-Step Instructions</h3>
              <ol className="space-y-2 text-sm text-[#DCECE2]">
                {selected.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs w-6 h-6 rounded-full bg-white/12 flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>
        </div>

        {/* Healthy Community Challenges */}
        <section className="pt-4">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-[#55B77A]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold">Community Healthy Challenges</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {COMMUNITY_CHALLENGES.map((ch) => {
              const joined = joinedChallenges.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl bg-white/6 border border-white/12 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="font-mono text-xs text-[#79D49A]">{ch.duration}</div>
                    <h3 className="font-display text-base font-bold">{ch.title}</h3>
                    <p className="text-xs text-[#C6DFCF] leading-relaxed">{ch.focus}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleChallenge(ch.id)}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-colors ${
                      joined
                        ? 'bg-[#55B77A] text-[#0B1D14]'
                        : 'bg-white/12 hover:bg-white/20 text-white'
                    }`}
                  >
                    {joined ? 'Joined ✓' : 'Join Challenge'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
