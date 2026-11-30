import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  Check,
  CloudUpload,
  Droplets,
  Flame,
  Footprints,
  Minus,
  Moon,
  Plus,
  Salad,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { submitWellnessLog } from '../services/api';
import { useApp } from '../context/AppContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend
);

interface DailyWellnessState {
  waterGlasses: number;
  exerciseMinutes: number;
  sleepHours: number;
  yogaMinutes: number;
  fruitVegServings: number;
  habits: Record<string, boolean>;
  goals: {
    waterGlasses: number;
    exerciseMinutes: number;
    sleepHours: number;
    yogaMinutes: number;
    fruitVegServings: number;
  };
  streakDays: number;
}

const DAILY_HABITS = [
  { id: 'h-breakfast', label: 'Ate a wholesome home-cooked breakfast' },
  { id: 'h-handwash', label: 'Practiced 20-second soap handwashing before meals' },
  { id: 'h-nosoda', label: 'Avoided sugary sodas and ultra-processed snacks' },
  { id: 'h-screen', label: 'Stopped bright screens 30+ minutes before sleep' },
  { id: 'h-posture', label: 'Took hourly movement breaks during sitting' },
  { id: 'h-mindful', label: 'Practiced 5 minutes of calm breathing or gratitude' },
];

const DEFAULT_STATE: DailyWellnessState = {
  waterGlasses: 6,
  exerciseMinutes: 25,
  sleepHours: 7.5,
  yogaMinutes: 15,
  fruitVegServings: 4,
  habits: {
    'h-breakfast': true,
    'h-handwash': true,
    'h-nosoda': true,
    'h-screen': false,
    'h-posture': true,
    'h-mindful': false,
  },
  goals: {
    waterGlasses: 8,
    exerciseMinutes: 30,
    sleepHours: 8,
    yogaMinutes: 20,
    fruitVegServings: 5,
  },
  streakDays: 5,
};

function CircularMetricRing({
  label,
  value,
  goal,
  unit,
  color,
  onIncrement,
  onDecrement,
}: {
  label: string;
  value: number;
  goal: number;
  unit: string;
  color: string;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  const pct = Math.min(100, Math.round((value / Math.max(1, goal)) * 100));
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);

  return (
    <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5 flex flex-col items-center justify-between gap-3">
      <div className="w-full flex items-center justify-between text-xs">
        <span className="font-semibold text-[#202B25] dark:text-[#EDF4F0]">{label}</span>
        <span className="font-mono text-neutral-500">Goal: {goal} {unit}</span>
      </div>

      <div className="relative w-28 h-28 flex items-center justify-center my-1">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="8" className="text-[#EDF3EE] dark:text-neutral-800" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-xl font-bold tabular-nums">{value}</span>
          <span className="text-[11px] text-neutral-500">{unit}</span>
        </div>
      </div>

      <div className="w-full flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onDecrement}
          aria-label={`Decrease ${label}`}
          className="w-9 h-9 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] hover:bg-[#E5F5EA] flex items-center justify-center"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="font-mono text-xs font-bold" style={{ color }}>
          {pct}%
        </span>
        <button
          type="button"
          onClick={onIncrement}
          aria-label={`Increase ${label}`}
          className="w-9 h-9 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white flex items-center justify-center"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function WellnessTrackerPage() {
  const { dataset, reloadDataset, addNotification } = useApp();
  const [state, setState] = useState<DailyWellnessState>(() => {
    try {
      const raw = localStorage.getItem('hl_wellness_today');
      if (raw) return JSON.parse(raw) as DailyWellnessState;
    } catch {
      // ignore
    }
    return DEFAULT_STATE;
  });
  const [editGoals, setEditGoals] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const persist = (next: DailyWellnessState) => {
    setState(next);
    try {
      localStorage.setItem('hl_wellness_today', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const adjust = (
    key: 'waterGlasses' | 'exerciseMinutes' | 'sleepHours' | 'yogaMinutes' | 'fruitVegServings',
    delta: number
  ) => {
    const nextVal = Math.max(0, Math.round((state[key] + delta) * 10) / 10);
    persist({ ...state, [key]: nextVal });
  };

  const toggleHabit = (id: string) => {
    persist({
      ...state,
      habits: { ...state.habits, [id]: !state.habits[id] },
    });
  };

  const habitsCompleted = Object.values(state.habits).filter(Boolean).length;
  const overallCompletion = Math.round(
    (Math.min(1, state.waterGlasses / state.goals.waterGlasses) +
      Math.min(1, state.exerciseMinutes / state.goals.exerciseMinutes) +
      Math.min(1, state.sleepHours / state.goals.sleepHours) +
      Math.min(1, state.yogaMinutes / state.goals.yogaMinutes) +
      Math.min(1, state.fruitVegServings / state.goals.fruitVegServings) +
      habitsCompleted / DAILY_HABITS.length) /
      6 *
      100
  );

  const handleSaveToday = async () => {
    setSaving(true);
    setSaveMessage(null);
    const today = new Date().toISOString().slice(0, 10);
    const nextStreak = overallCompletion >= 70 ? state.streakDays + 1 : state.streakDays;
    persist({ ...state, streakDays: nextStreak });
    try {
      await submitWellnessLog({
        date: today,
        waterGlasses: state.waterGlasses,
        exerciseMinutes: state.exerciseMinutes,
        sleepHours: state.sleepHours,
        yogaMinutes: state.yogaMinutes,
        fruitVegServings: state.fruitVegServings,
        habitsCompleted,
        habitsTotal: DAILY_HABITS.length,
        streakDays: nextStreak,
      });
      await reloadDataset();
      setSaveMessage('Daily progress saved offline and synced to HealthyLife Wellness Tracker.');
      addNotification(
        'Wellness Progress Logged',
        `Today's score: ${overallCompletion}% (${state.waterGlasses} glasses water, ${state.exerciseMinutes} min exercise).`,
        'wellness'
      );
    } catch {
      setSaveMessage('Saved offline in browser storage.');
    } finally {
      setSaving(false);
    }
  };

  const weeklyChartData = useMemo(() => {
    const logs = dataset.wellnessLogs.slice(-6);
    const labels = [...logs.map((l) => l.date.slice(5)), 'Today'];
    return {
      labels,
      datasets: [
        {
          label: 'Exercise (mins)',
          data: [...logs.map((l) => l.exerciseMinutes), state.exerciseMinutes],
          borderColor: '#1B6B4A',
          backgroundColor: 'rgba(27, 107, 74, 0.14)',
          fill: true,
          tension: 0.35,
        },
        {
          label: 'Yoga (mins)',
          data: [...logs.map((l) => l.yogaMinutes), state.yogaMinutes],
          borderColor: '#55B77A',
          backgroundColor: 'rgba(85, 183, 122, 0.10)',
          fill: false,
          tension: 0.35,
        },
      ],
    };
  }, [dataset.wellnessLogs, state.exerciseMinutes, state.yogaMinutes]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F3F6F4] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 px-4 md:px-10 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Wellness Header & Streak Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
              09. Personal Daily Habit &amp; Fitness Dashboard
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">
              Personal Wellness Tracker
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
              Works instantly offline via local storage and synchronizes with HealthyLife records whenever you save.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-600" />
              <span className="font-mono">{state.streakDays}-Day Habit Streak</span>
            </div>
            <button
              type="button"
              onClick={() => setEditGoals((v) => !v)}
              className="px-4 py-2 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 bg-white dark:bg-[#131E1A] text-xs font-semibold flex items-center gap-1.5"
            >
              <Sliders className="w-3.5 h-3.5" /> {editGoals ? 'Close Goals' : 'Edit Daily Goals'}
            </button>
            <button
              type="button"
              onClick={() => void handleSaveToday()}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <CloudUpload className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Today’s Progress'}
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="rounded-xl bg-[#1B6B4A] text-white px-4 py-2.5 text-xs font-medium flex items-center gap-2">
            <Check className="w-4 h-4" /> {saveMessage}
          </div>
        )}

        {/* Editable Daily Goal Controls */}
        {editGoals && (
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(
              [
                ['waterGlasses', 'Water Goal (glasses)'],
                ['exerciseMinutes', 'Exercise Goal (mins)'],
                ['sleepHours', 'Sleep Goal (hours)'],
                ['yogaMinutes', 'Yoga Goal (mins)'],
                ['fruitVegServings', 'Produce Goal (servings)'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block space-y-1">
                <span className="text-xs font-medium text-neutral-500">{label}</span>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={state.goals[key]}
                  onChange={(e) =>
                    persist({
                      ...state,
                      goals: { ...state.goals, [key]: Math.max(1, Number(e.target.value) || 1) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 font-mono text-sm"
                />
              </label>
            ))}
          </div>
        )}

        {/* 5 Circular Progress Trackers + Daily Completion Banner */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <CircularMetricRing
            label="Water Intake"
            value={state.waterGlasses}
            goal={state.goals.waterGlasses}
            unit="glasses"
            color="#0284C7"
            onIncrement={() => adjust('waterGlasses', 1)}
            onDecrement={() => adjust('waterGlasses', -1)}
          />
          <CircularMetricRing
            label="Exercise Activity"
            value={state.exerciseMinutes}
            goal={state.goals.exerciseMinutes}
            unit="min"
            color="#1B6B4A"
            onIncrement={() => adjust('exerciseMinutes', 5)}
            onDecrement={() => adjust('exerciseMinutes', -5)}
          />
          <CircularMetricRing
            label="Sleep Duration"
            value={state.sleepHours}
            goal={state.goals.sleepHours}
            unit="hrs"
            color="#6366F1"
            onIncrement={() => adjust('sleepHours', 0.5)}
            onDecrement={() => adjust('sleepHours', -0.5)}
          />
          <CircularMetricRing
            label="Yoga Practice"
            value={state.yogaMinutes}
            goal={state.goals.yogaMinutes}
            unit="min"
            color="#55B77A"
            onIncrement={() => adjust('yogaMinutes', 5)}
            onDecrement={() => adjust('yogaMinutes', -5)}
          />
          <CircularMetricRing
            label="Fruits & Veggies"
            value={state.fruitVegServings}
            goal={state.goals.fruitVegServings}
            unit="serv"
            color="#D97706"
            onIncrement={() => adjust('fruitVegServings', 1)}
            onDecrement={() => adjust('fruitVegServings', -1)}
          />
        </div>

        {/* Lower Split: Weekly Activity Chart + Daily Healthy Habits Checklist */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold">Weekly Activity Trend</h2>
                <p className="text-xs text-neutral-500">Exercise &amp; yoga minutes logged across recent days</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                  {overallCompletion}%
                </div>
                <div className="text-[11px] text-neutral-500">Today&apos;s Goal Score</div>
              </div>
            </div>
            <div className="h-64">
              <Line
                data={weeklyChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom' } },
                  scales: { y: { beginAtZero: true } },
                }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-xs">
              <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <Droplets className="w-3.5 h-3.5 text-[#0284C7]" /> {state.waterGlasses} gl
              </div>
              <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <Footprints className="w-3.5 h-3.5 text-[#1B6B4A]" /> {state.exerciseMinutes}m
              </div>
              <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <Moon className="w-3.5 h-3.5 text-indigo-500" /> {state.sleepHours}h
              </div>
              <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <Salad className="w-3.5 h-3.5 text-amber-600" /> {state.fruitVegServings} serv
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#1B6B4A]" /> Daily Healthy Habits
              </h2>
              <span className="font-mono text-xs font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                {habitsCompleted}/{DAILY_HABITS.length}
              </span>
            </div>

            <div className="h-2 rounded-full bg-[#E5F5EA] dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-[#1B6B4A] transition-all duration-300"
                style={{ width: `${Math.round((habitsCompleted / DAILY_HABITS.length) * 100)}%` }}
              />
            </div>

            <div className="space-y-2">
              {DAILY_HABITS.map((habit) => {
                const done = Boolean(state.habits[habit.id]);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                      done
                        ? 'bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/25 border-[#55B77A]'
                        : 'bg-[#F8FAF8] dark:bg-[#182520] border-[#DCE7DF] dark:border-neutral-800'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                        done ? 'bg-[#1B6B4A] text-white' : 'border border-neutral-300 dark:border-neutral-600'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className={`text-sm ${done ? 'line-through opacity-75' : ''}`}>
                      {habit.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
